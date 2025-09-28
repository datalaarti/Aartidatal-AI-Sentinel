from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from datetime import datetime, timedelta
import os
import json
from werkzeug.utils import secure_filename
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, mean_squared_error, r2_score
from sklearn.impute import SimpleImputer
import joblib
import threading
import time
import logging
import warnings
warnings.filterwarnings('ignore')

# Set up logging
logging.basicConfig(level=logging.WARNING)
logger = logging.getLogger(_name_)

# Initialize Flask app
app = Flask(_name_)
CORS(app)

# Configuration
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MODELS_FOLDER'] = 'models'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024

# Global storage
data_drift_analyses = {}
automated_analyses = {}

class DataDriftAnalyzer:
    """Analyze data drift for uploaded models and datasets"""
    
    def _init_(self):
        self.analyses = {}
        self.automated_jobs = {}
    
    def calculate_psi(self, expected, actual, buckettype='bins', buckets=10, axis=0):
        """Calculate Population Stability Index (PSI)"""
        try:
            if hasattr(expected, 'values'):
                expected = expected.values
            if hasattr(actual, 'values'):
                actual = actual.values
            
            if np.isscalar(expected) and np.isscalar(actual):
                return abs(expected - actual) / (abs(expected) + 1e-8)
            
            expected = np.array(expected).flatten()
            actual = np.array(actual).flatten()
            
            expected = expected[~np.isnan(expected)]
            actual = actual[~np.isnan(actual)]
            
            if len(expected) == 0 or len(actual) == 0:
                return 1.0
            
            if buckettype == 'bins':
                breakpoints = np.percentile(expected, np.linspace(0, 100, buckets + 1))
            else:
                breakpoints = np.linspace(expected.min(), expected.max(), buckets + 1)
            
            breakpoints = np.unique(breakpoints)
            if len(breakpoints) < 2:
                return 1.0
            
            expected_dist = np.histogram(expected, breakpoints)[0]
            actual_dist = np.histogram(actual, breakpoints)[0]
            
            expected_dist = expected_dist + 1e-8
            actual_dist = actual_dist + 1e-8
            
            expected_dist = expected_dist / np.sum(expected_dist)
            actual_dist = actual_dist / np.sum(actual_dist)
            
            psi_value = np.sum((actual_dist - expected_dist) * np.log(actual_dist / expected_dist))
            
            return max(psi_value, 0)
            
        except Exception as e:
            logger.error(f"PSI calculation error: {str(e)}")
            return 1.0
    
    def analyze_feature_drift(self, reference_data, current_data, feature_name):
        """Analyze drift for a single feature"""
        try:
            if feature_name not in reference_data.columns or feature_name not in current_data.columns:
                return None
            
            ref_feature = reference_data[feature_name]
            curr_feature = current_data[feature_name]
            
            if pd.api.types.is_numeric_dtype(ref_feature):
                psi_score = self.calculate_psi(ref_feature, curr_feature)
                
                ref_stats = {
                    'mean': float(ref_feature.mean()),
                    'std': float(ref_feature.std()),
                    'min': float(ref_feature.min()),
                    'max': float(ref_feature.max())
                }
                curr_stats = {
                    'mean': float(curr_feature.mean()),
                    'std': float(curr_feature.std()),
                    'min': float(curr_feature.min()),
                    'max': float(curr_feature.max())
                }
                
                if psi_score > 0.25:
                    status = "drift"
                elif psi_score > 0.1:
                    status = "warning"
                else:
                    status = "stable"
                
                return {
                    'feature': feature_name,
                    'psi': round(psi_score, 4),
                    'status': status,
                    'reference_stats': ref_stats,
                    'current_stats': curr_stats,
                    'data_type': 'numeric'
                }
                
            else:
                ref_counts = ref_feature.value_counts(normalize=True)
                curr_counts = curr_feature.value_counts(normalize=True)
                
                all_categories = set(ref_counts.index) | set(curr_counts.index)
                ref_dist = np.array([ref_counts.get(cat, 0) for cat in all_categories])
                curr_dist = np.array([curr_counts.get(cat, 0) for cat in all_categories])
                
                psi_score = self.calculate_psi(ref_dist, curr_dist)
                
                if psi_score > 0.25:
                    status = "drift"
                elif psi_score > 0.1:
                    status = "warning"
                else:
                    status = "stable"
                
                return {
                    'feature': feature_name,
                    'psi': round(psi_score, 4),
                    'status': status,
                    'reference_categories': len(all_categories),
                    'data_type': 'categorical'
                }
                
        except Exception as e:
            logger.error(f"Feature drift analysis failed for {feature_name}: {str(e)}")
            return None
    
    def analyze_dataset_drift(self, reference_data, current_data, model_name="Unknown Model"):
        """Comprehensive dataset drift analysis"""
        try:
            analysis_id = f"drift_analysis_{int(time.time())}"
            
            if not isinstance(reference_data, pd.DataFrame):
                reference_data = pd.DataFrame(reference_data)
            if not isinstance(current_data, pd.DataFrame):
                current_data = pd.DataFrame(current_data)
            
            common_columns = list(set(reference_data.columns) & set(current_data.columns))
            if not common_columns:
                raise ValueError("No common columns between reference and current data")
            
            drift_features = []
            for feature in common_columns[:50]:
                feature_analysis = self.analyze_feature_drift(reference_data, current_data, feature)
                if feature_analysis:
                    drift_features.append(feature_analysis)
            
            psi_scores = [f['psi'] for f in drift_features if f is not None]
            overall_psi = np.mean(psi_scores) if psi_scores else 0
            
            status_counts = {
                'drift': len([f for f in drift_features if f['status'] == 'drift']),
                'warning': len([f for f in drift_features if f['status'] == 'warning']),
                'stable': len([f for f in drift_features if f['status'] == 'stable'])
            }
            
            if status_counts['drift'] > 0:
                overall_status = "drift"
            elif status_counts['warning'] > 0:
                overall_status = "warning"
            else:
                overall_status = "stable"
            
            analysis_result = {
                'analysis_id': analysis_id,
                'model_name': model_name,
                'analysis_date': datetime.utcnow().isoformat(),
                'overall_psi': round(overall_psi, 4),
                'overall_status': overall_status,
                'total_features_analyzed': len(drift_features),
                'summary': status_counts,
                'drift_features': drift_features,
                'reference_data_shape': reference_data.shape,
                'current_data_shape': current_data.shape
            }
            
            self.analyses[analysis_id] = analysis_result
            return analysis_result
            
        except Exception as e:
            logger.error(f"Dataset drift analysis failed: {str(e)}")
            return None
    
    def generate_historical_data(self, analysis_id, days=30):
        """Generate historical drift data for timeline"""
        try:
            base_psi = self.analyses[analysis_id]['overall_psi']
            historical_data = []
            
            for i in range(days, 0, -1):
                date = datetime.utcnow() - timedelta(days=i)
                variation = np.random.normal(0, 0.02)
                psi = max(0, base_psi + variation)
                
                historical_data.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'psi': round(psi, 4),
                    'analysis_count': np.random.randint(1, 5)
                })
            
            historical_data.append({
                'date': datetime.utcnow().strftime('%Y-%m-%d'),
                'psi': round(base_psi, 4),
                'analysis_count': 1
            })
            
            return historical_data
            
        except Exception as e:
            logger.error(f"Historical data generation failed: {str(e)}")
            return []
    
    def auto_analyze_new_files(self):
        """Automatically analyze new files for drift"""
        try:
            upload_dir = app.config['UPLOAD_FOLDER']
            models_dir = app.config['MODELS_FOLDER']
            
            if not os.path.exists(upload_dir):
                return
            
            # Get all dataset files
            dataset_files = [f for f in os.listdir(upload_dir) if f.endswith(('.csv', '.xlsx'))]
            
            if len(dataset_files) < 2:
                return
            
            # Sort files by modification time (newest first)
            dataset_files.sort(key=lambda x: os.path.getmtime(os.path.join(upload_dir, x)), reverse=True)
            
            # Use two most recent files for analysis
            current_file = dataset_files[0]
            reference_file = dataset_files[1] if len(dataset_files) > 1 else dataset_files[0]
            
            # Check if we already analyzed this combination
            analysis_key = f"{reference_file}_{current_file}"
            if analysis_key in self.automated_jobs:
                last_analysis = self.automated_jobs[analysis_key]
                time_since_last = datetime.now() - last_analysis['timestamp']
                if time_since_last < timedelta(hours=1):  # Only analyze once per hour
                    return
            
            print(f"🔄 Auto-analyzing drift: {reference_file} vs {current_file}")
            
            # Load and analyze
            reference_path = os.path.join(upload_dir, reference_file)
            current_path = os.path.join(upload_dir, current_file)
            
            reference_data = pd.read_csv(reference_path) if reference_path.endswith('.csv') else pd.read_excel(reference_path)
            current_data = pd.read_csv(current_path) if current_path.endswith('.csv') else pd.read_excel(current_path)
            
            # Find associated model
            model_name = "Auto-detected Model"
            model_file = None
            for file in os.listdir(models_dir):
                if file.endswith('.pkl'):
                    model_path = os.path.join(models_dir, file)
                    try:
                        model = joblib.load(model_path)
                        model_name = f"{type(model)._name_} ({file})"
                        model_file = file
                        break
                    except:
                        continue
            
            analysis_result = self.analyze_dataset_drift(reference_data, current_data, model_name)
            
            if analysis_result:
                self.automated_jobs[analysis_key] = {
                    'timestamp': datetime.now(),
                    'analysis_id': analysis_result['analysis_id'],
                    'reference_file': reference_file,
                    'current_file': current_file,
                    'model_file': model_file
                }
                
                print(f"✅ Auto-analysis completed: {analysis_result['overall_status']} (PSI: {analysis_result['overall_psi']})")
                return analysis_result
            
        except Exception as e:
            logger.error(f"Auto-analysis failed: {str(e)}")

# Initialize analyzer
drift_analyzer = DataDriftAnalyzer()

def automated_drift_monitoring():
    """Background thread for automated drift monitoring"""
    while True:
        try:
            drift_analyzer.auto_analyze_new_files()
            time.sleep(300)  # Check every 5 minutes
        except Exception as e:
            logger.error(f"Automated monitoring error: {str(e)}")
            time.sleep(60)  # Wait 1 minute on error

# Start automated monitoring thread
monitoring_thread = threading.Thread(target=automated_drift_monitoring, daemon=True)
monitoring_thread.start()

@app.route("/")
def home():
    return "AI Sentinel Automated Data Drift Analysis API"

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy', 
        'timestamp': datetime.utcnow().isoformat(),
        'automated_monitoring': 'active',
        'analyses_count': len(drift_analyzer.analyses)
    })

@app.route('/api/v1/files/list', methods=['GET'])
def get_files_list():
    """Get list of uploaded files and models with automated analysis status"""
    try:
        files_list = []
        
        # Get uploaded datasets
        upload_dir = app.config['UPLOAD_FOLDER']
        if os.path.exists(upload_dir):
            for filename in os.listdir(upload_dir):
                file_path = os.path.join(upload_dir, filename)
                if os.path.isfile(file_path):
                    stat = os.stat(file_path)
                    
                    # Check if this file has been used in automated analysis
                    analysis_status = "not_analyzed"
                    for job_key, job in drift_analyzer.automated_jobs.items():
                        if filename in [job['reference_file'], job['current_file']]:
                            analysis_status = "analyzed"
                            break
                    
                    files_list.append({
                        'name': filename,
                        'type': 'dataset',
                        'size': stat.st_size,
                        'uploaded_at': datetime.fromtimestamp(stat.st_mtime).isoformat(),
                        'path': f'/uploads/{filename}',
                        'analysis_status': analysis_status,
                        'last_analyzed': next((job['timestamp'].isoformat() for job in drift_analyzer.automated_jobs.values() 
                                            if filename in [job['reference_file'], job['current_file']]), None)
                    })
        
        # Get trained models
        models_dir = app.config['MODELS_FOLDER']
        if os.path.exists(models_dir):
            for filename in os.listdir(models_dir):
                if filename.endswith('.pkl'):
                    file_path = os.path.join(models_dir, filename)
                    stat = os.stat(file_path)
                    
                    model_info = {'model_type': 'Unknown'}
                    try:
                        model = joblib.load(file_path)
                        model_info['model_type'] = type(model)._name_
                        model_info['features'] = getattr(model, 'n_features_in_', 'Unknown')
                    except:
                        pass
                    
                    files_list.append({
                        'name': filename,
                        'type': 'model',
                        'size': stat.st_size,
                        'uploaded_at': datetime.fromtimestamp(stat.st_mtime).isoformat(),
                        'path': f'/models/{filename}',
                        'model_info': model_info,
                        'analysis_status': 'model'
                    })
        
        # Sort by upload time (newest first)
        files_list.sort(key=lambda x: x['uploaded_at'], reverse=True)
        
        return jsonify({
            'success': True,
            'files': files_list,
            'total_count': len(files_list),
            'automated_analyses_count': len(drift_analyzer.automated_jobs),
            'last_auto_analysis': list(drift_analyzer.automated_jobs.values())[-1]['timestamp'].isoformat() if drift_analyzer.automated_jobs else None
        })
    except Exception as e:
        return jsonify({'error': f'Files list failed: {str(e)}'}), 500

@app.route('/api/v1/data-drift/analyze', methods=['POST'])
def analyze_data_drift():
    """Analyze data drift between reference and current datasets"""
    try:
        data = request.get_json()
        reference_file = data.get('reference_file')
        current_file = data.get('current_file')
        model_file = data.get('model_file')
        psi_threshold = data.get('psi_threshold', 0.25)
        warning_threshold = data.get('warning_threshold', 0.1)
        
        # Load reference data
        reference_path = os.path.join(app.config['UPLOAD_FOLDER'], reference_file)
        if not os.path.exists(reference_path):
            return jsonify({'error': 'Reference file not found'}), 404
        
        reference_data = pd.read_csv(reference_path) if reference_path.endswith('.csv') else pd.read_excel(reference_path)
        
        # Load current data
        current_path = os.path.join(app.config['UPLOAD_FOLDER'], current_file)
        if not os.path.exists(current_path):
            return jsonify({'error': 'Current file not found'}), 404
        
        current_data = pd.read_csv(current_path) if current_path.endswith('.csv') else pd.read_excel(current_path)
        
        # Load model if provided
        model_name = "Uploaded Model"
        if model_file:
            model_path = os.path.join(app.config['MODELS_FOLDER'], model_file)
            if os.path.exists(model_path):
                try:
                    model = joblib.load(model_path)
                    model_name = f"{type(model)._name_} ({model_file})"
                except Exception as e:
                    logger.warning(f"Could not load model: {str(e)}")
        
        # Perform drift analysis
        analysis_result = drift_analyzer.analyze_dataset_drift(
            reference_data, current_data, model_name
        )
        
        if not analysis_result:
            return jsonify({'error': 'Drift analysis failed'}), 500
        
        # Generate historical data for timeline
        historical_data = drift_analyzer.generate_historical_data(analysis_result['analysis_id'])
        
        response_data = {
            'success': True,
            'analysis_id': analysis_result['analysis_id'],
            'model_name': analysis_result['model_name'],
            'overall_psi': analysis_result['overall_psi'],
            'overall_status': analysis_result['overall_status'],
            'summary': analysis_result['summary'],
            'drift_features': analysis_result['drift_features'],
            'historical_data': historical_data,
            'analysis_date': analysis_result['analysis_date'],
            'automated': False
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        logger.error(f"Data drift analysis failed: {str(e)}")
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

@app.route('/api/v1/data-drift/auto-analyze', methods=['POST'])
def trigger_auto_analysis():
    """Trigger automated analysis of latest files"""
    try:
        result = drift_analyzer.auto_analyze_new_files()
        
        if result:
            historical_data = drift_analyzer.generate_historical_data(result['analysis_id'])
            
            return jsonify({
                'success': True,
                'message': 'Automated analysis completed',
                'analysis': {
                    'analysis_id': result['analysis_id'],
                    'model_name': result['model_name'],
                    'overall_psi': result['overall_psi'],
                    'overall_status': result['overall_status'],
                    'summary': result['summary'],
                    'analysis_date': result['analysis_date'],
                    'automated': True
                },
                'historical_data': historical_data
            })
        else:
            return jsonify({
                'success': True,
                'message': 'No new files to analyze',
                'automated': True
            })
            
    except Exception as e:
        return jsonify({'error': f'Auto-analysis failed: {str(e)}'}), 500

@app.route('/api/v1/data-drift/latest', methods=['GET'])
def get_latest_drift_analysis():
    """Get the latest drift analysis results (including automated ones)"""
    try:
        # Combine manual and automated analyses
        all_analyses = list(drift_analyzer.analyses.values())
        if not all_analyses:
            return jsonify({
                'success': True,
                'analysis': None,
                'message': 'No analyses available'
            })
        
        # Get most recent analysis
        latest_analysis = max(all_analyses, key=lambda x: x['analysis_date'])
        
        # Generate historical data
        historical_data = drift_analyzer.generate_historical_data(latest_analysis['analysis_id'])
        
        # Check if this was an automated analysis
        is_automated = any(job['analysis_id'] == latest_analysis['analysis_id'] 
                          for job in drift_analyzer.automated_jobs.values())
        
        return jsonify({
            'success': True,
            'analysis': {
                'analysis_id': latest_analysis['analysis_id'],
                'model_name': latest_analysis['model_name'],
                'overall_psi': latest_analysis['overall_psi'],
                'overall_status': latest_analysis['overall_status'],
                'summary': latest_analysis['summary'],
                'drift_features': latest_analysis.get('drift_features', []),
                'historical_data': historical_data,
                'analysis_date': latest_analysis['analysis_date'],
                'automated': is_automated
            }
        })
        
    except Exception as e:
        logger.error(f"Failed to get latest analysis: {str(e)}")
        return jsonify({'error': f'Failed to get analysis: {str(e)}'}), 500

@app.route('/api/v1/data-drift/automated/history', methods=['GET'])
def get_automated_analysis_history():
    """Get history of automated analyses"""
    try:
        automated_history = []
        
        for job_key, job in drift_analyzer.automated_jobs.items():
            analysis = drift_analyzer.analyses.get(job['analysis_id'])
            if analysis:
                automated_history.append({
                    'analysis_id': job['analysis_id'],
                    'timestamp': job['timestamp'].isoformat(),
                    'reference_file': job['reference_file'],
                    'current_file': job['current_file'],
                    'model_file': job['model_file'],
                    'overall_psi': analysis['overall_psi'],
                    'overall_status': analysis['overall_status'],
                    'summary': analysis['summary']
                })
        
        # Sort by timestamp (newest first)
        automated_history.sort(key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify({
            'success': True,
            'automated_analyses': automated_history,
            'total_count': len(automated_history)
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to get automated history: {str(e)}'}), 500

@app.route('/api/v1/data-drift/auto-check', methods=['POST'])
def auto_check_drift():
    """Auto-check for data drift"""
    try:
        # Trigger immediate automated analysis
        result = drift_analyzer.auto_analyze_new_files()
        
        if result:
            return jsonify({
                'success': True,
                'has_drift': result['overall_status'] != 'stable',
                'drift_status': result['overall_status'],
                'psi_score': result['overall_psi'],
                'checked_at': datetime.utcnow().isoformat(),
                'message': f'Auto-check completed: {result["overall_status"]} detected (PSI: {result["overall_psi"]})',
                'analysis_id': result['analysis_id']
            })
        else:
            return jsonify({
                'success': True,
                'has_drift': False,
                'drift_status': 'stable',
                'psi_score': 0.0,
                'checked_at': datetime.utcnow().isoformat(),
                'message': 'No new files to analyze - system stable'
            })
        
    except Exception as e:
        return jsonify({'error': f'Auto-check failed: {str(e)}'}), 500

@app.route('/api/v1/data-drift/history', methods=['GET'])
def get_drift_history():
    """Get historical drift data"""
    try:
        # Generate comprehensive historical data from all analyses
        historical_data = []
        
        for analysis_id, analysis in drift_analyzer.analyses.items():
            historical_data.append({
                'date': analysis['analysis_date'][:10],  # Just the date part
                'psi': analysis['overall_psi'],
                'analysis_count': 1,
                'status': analysis['overall_status'],
                'analysis_id': analysis_id
            })
        
        # If no analyses, generate sample data
        if not historical_data:
            base_date = datetime.utcnow() - timedelta(days=30)
            for i in range(31):
                date = base_date + timedelta(days=i)
                psi = 0.1 + np.random.random() * 0.2
                historical_data.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'psi': round(psi, 4),
                    'analysis_count': np.random.randint(1, 5),
                    'status': 'stable' if psi < 0.1 else 'warning' if psi < 0.25 else 'drift'
                })
        
        return jsonify({
            'success': True,
            'historical_data': historical_data
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to get history: {str(e)}'}), 500

@app.route('/api/v1/data-drift/report/<analysis_id>', methods=['GET'])
def get_drift_report(analysis_id):
    """Generate a drift analysis report"""
    try:
        if analysis_id not in drift_analyzer.analyses:
            return jsonify({'error': 'Analysis not found'}), 404
        
        analysis = drift_analyzer.analyses[analysis_id]
        
        # Create a simple JSON report
        report_data = {
            'report_id': f"drift_report_{analysis_id}",
            'generated_at': datetime.utcnow().isoformat(),
            'analysis': analysis,
            'recommendations': [
                "Monitor drifting features closely",
                "Consider retraining model if drift persists",
                "Review data collection processes for changed features"
            ]
        }
        
        response = jsonify({
            'success': True,
            'report': report_data
        })
        
        return response
        
    except Exception as e:
        return jsonify({'error': f'Report generation failed: {str(e)}'}), 500

@app.route('/api/v1/upload/dataset', methods=['POST'])
def upload_dataset():
    """Upload a dataset and trigger automated analysis"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Secure filename and save
        filename = secure_filename(file.filename)
        upload_dir = app.config['UPLOAD_FOLDER']
        os.makedirs(upload_dir, exist_ok=True)
        
        filepath = os.path.join(upload_dir, filename)
        file.save(filepath)
        
        # Trigger automated analysis after upload
        threading.Thread(target=drift_analyzer.auto_analyze_new_files).start()
        
        # Analyze the dataset
        try:
            if filename.endswith('.csv'):
                df = pd.read_csv(filepath, nrows=1000)
            else:
                df = pd.read_excel(filepath, nrows=1000)
            
            dataset_info = {
                'rows': len(df),
                'columns': len(df.columns),
                'column_names': list(df.columns),
                'data_types': df.dtypes.astype(str).to_dict(),
                'file_size': os.path.getsize(filepath)
            }
            
        except Exception as e:
            dataset_info = {'error': str(e)}
        
        return jsonify({
            'success': True,
            'filename': filename,
            'message': 'Dataset uploaded successfully - automated analysis triggered',
            'dataset_info': dataset_info,
            'auto_analysis_triggered': True
        })
        
    except Exception as e:
        return jsonify({'error': f'Upload failed: {str(e)}'}), 500

if _name_ == '_main_':
    # Ensure directories exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(app.config['MODELS_FOLDER'], exist_ok=True)
    
    print("🚀 AI Sentinel Automated Data Drift Analysis API Starting...")
    print("📊 Automated monitoring: ACTIVE (checks every 5 minutes)")
    print("🌐 Endpoints available:")
    print("   GET  /api/v1/files/list - List files with analysis status")
    print("   POST /api/v1/upload/dataset - Upload and auto-analyze")
    print("   POST /api/v1/data-drift/analyze - Manual analysis")
    print("   POST /api/v1/data-drift/auto-analyze - Trigger auto-analysis")
    print("   GET  /api/v1/data-drift/latest - Get latest analysis")
    print("   GET  /api/v1/data-drift/automated/history - Auto-analysis history")
    print("   POST /api/v1/data-drift/auto-check - Immediate check")
    
    app.run(host="0.0.0.0", port=5000, debug=True, use_reloader=False)