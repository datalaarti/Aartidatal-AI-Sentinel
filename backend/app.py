from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os
import json
import numpy as np
from werkzeug.utils import secure_filename
import pandas as pd

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://localhost/ai_sentinel')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size

# Initialize database
db = SQLAlchemy(app)

# Import models and services
from models.models import *
from services.ml_engine import MLEngine
from services.drift_detector import DriftDetector
from services.explainer import ExplainerService
from services.trust_scorer import TrustScorer
from services.automl_engine import AutoMLEngine

# Initialize services
ml_engine = MLEngine()
drift_detector = DriftDetector()
explainer = ExplainerService()
trust_scorer = TrustScorer()
automl_engine = AutoMLEngine()

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    })

# Authentication endpoints
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    # Implement authentication logic
    # For now, return mock response
    return jsonify({
        'success': True,
        'token': 'mock_jwt_token',
        'user': {
            'id': 1,
            'email': email,
            'name': 'AI Sentinel User'
        }
    })

# Model monitoring endpoints
@app.route('/api/v1/models/monitor', methods=['POST'])
def monitor_model():
    """Submit model predictions for monitoring"""
    data = request.get_json()
    
    model_id = data.get('model_id')
    predictions = data.get('predictions')
    inputs = data.get('inputs')
    actual_values = data.get('actual_values', None)
    
    # Process monitoring data
    monitoring_result = ml_engine.process_monitoring_data(
        model_id=model_id,
        predictions=predictions,
        inputs=inputs,
        actual_values=actual_values
    )
    
    # Store in database
    monitoring_record = ModelMonitoring(
        model_id=model_id,
        predictions=json.dumps(predictions),
        inputs=json.dumps(inputs),
        accuracy=monitoring_result.get('accuracy'),
        drift_score=monitoring_result.get('drift_score'),
        timestamp=datetime.utcnow()
    )
    db.session.add(monitoring_record)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'monitoring_id': monitoring_record.id,
        'metrics': monitoring_result
    })

@app.route('/api/v1/models/<int:model_id>/metrics', methods=['GET'])
def get_model_metrics(model_id):
    """Get model performance metrics"""
    # Get recent monitoring data
    monitoring_data = ModelMonitoring.query.filter_by(model_id=model_id)\
        .order_by(ModelMonitoring.timestamp.desc()).limit(100).all()
    
    if not monitoring_data:
        return jsonify({'error': 'No monitoring data found'}), 404
    
    # Calculate metrics
    metrics = ml_engine.calculate_model_metrics(monitoring_data)
    
    return jsonify({
        'model_id': model_id,
        'metrics': metrics,
        'last_updated': monitoring_data[0].timestamp.isoformat()
    })

@app.route('/api/v1/models/<int:model_id>/drift', methods=['GET'])
def get_drift_analysis(model_id):
    """Get drift detection results"""
    # Get recent data for drift analysis
    recent_data = ModelMonitoring.query.filter_by(model_id=model_id)\
        .order_by(ModelMonitoring.timestamp.desc()).limit(1000).all()
    
    if len(recent_data) < 100:
        return jsonify({'error': 'Insufficient data for drift analysis'}), 400
    
    # Perform drift detection
    drift_results = drift_detector.detect_drift(recent_data)
    
    # Store drift results
    drift_record = DataDrift(
        model_id=model_id,
        drift_score=drift_results['overall_drift_score'],
        feature_drift=json.dumps(drift_results['feature_drift']),
        timestamp=datetime.utcnow()
    )
    db.session.add(drift_record)
    db.session.commit()
    
    return jsonify({
        'model_id': model_id,
        'drift_analysis': drift_results,
        'timestamp': drift_record.timestamp.isoformat()
    })

# Explainability endpoints
@app.route('/api/v1/explain/shap', methods=['POST'])
def generate_shap_explanation():
    """Generate SHAP explanations"""
    data = request.get_json()
    
    model_id = data.get('model_id')
    instance_data = data.get('instance_data')
    explanation_type = data.get('type', 'local')  # local or global
    
    # Generate SHAP explanation
    shap_explanation = explainer.generate_shap_explanation(
        model_id=model_id,
        instance_data=instance_data,
        explanation_type=explanation_type
    )
    
    # Store explanation
    explanation_record = ModelExplanation(
        model_id=model_id,
        explanation_type='shap',
        explanation_data=json.dumps(shap_explanation),
        instance_data=json.dumps(instance_data),
        timestamp=datetime.utcnow()
    )
    db.session.add(explanation_record)
    db.session.commit()
    
    return jsonify({
        'explanation_id': explanation_record.id,
        'shap_values': shap_explanation['shap_values'],
        'feature_names': shap_explanation['feature_names'],
        'base_value': shap_explanation['base_value'],
        'prediction': shap_explanation['prediction']
    })

@app.route('/api/v1/explain/lime', methods=['POST'])
def generate_lime_explanation():
    """Generate LIME explanations"""
    data = request.get_json()
    
    model_id = data.get('model_id')
    instance_data = data.get('instance_data')
    
    # Generate LIME explanation
    lime_explanation = explainer.generate_lime_explanation(
        model_id=model_id,
        instance_data=instance_data
    )
    
    # Store explanation
    explanation_record = ModelExplanation(
        model_id=model_id,
        explanation_type='lime',
        explanation_data=json.dumps(lime_explanation),
        instance_data=json.dumps(instance_data),
        timestamp=datetime.utcnow()
    )
    db.session.add(explanation_record)
    db.session.commit()
    
    return jsonify({
        'explanation_id': explanation_record.id,
        'lime_explanation': lime_explanation
    })

@app.route('/api/v1/models/<int:model_id>/explanations', methods=['GET'])
def get_model_explanations(model_id):
    """Get stored explanations for a model"""
    explanations = ModelExplanation.query.filter_by(model_id=model_id)\
        .order_by(ModelExplanation.timestamp.desc()).limit(50).all()
    
    explanation_list = []
    for exp in explanations:
        explanation_list.append({
            'id': exp.id,
            'type': exp.explanation_type,
            'timestamp': exp.timestamp.isoformat(),
            'explanation_data': json.loads(exp.explanation_data)
        })
    
    return jsonify({
        'model_id': model_id,
        'explanations': explanation_list
    })

# Trust scoring endpoints
@app.route('/api/v1/trust-score/compute', methods=['POST'])
def compute_trust_score():
    """Calculate trust scores"""
    data = request.get_json()
    
    model_id = data.get('model_id')
    prediction_data = data.get('prediction_data')
    
    # Compute trust score
    trust_result = trust_scorer.compute_trust_score(
        model_id=model_id,
        prediction_data=prediction_data
    )
    
    # Store trust score
    trust_record = TrustScore(
        model_id=model_id,
        trust_score=trust_result['trust_score'],
        confidence_score=trust_result['confidence_score'],
        reliability_score=trust_result['reliability_score'],
        components=json.dumps(trust_result['components']),
        timestamp=datetime.utcnow()
    )
    db.session.add(trust_record)
    db.session.commit()
    
    return jsonify({
        'trust_score_id': trust_record.id,
        'trust_score': trust_result['trust_score'],
        'confidence_score': trust_result['confidence_score'],
        'reliability_score': trust_result['reliability_score'],
        'components': trust_result['components']
    })

@app.route('/api/v1/models/<int:model_id>/trust-history', methods=['GET'])
def get_trust_history(model_id):
    """Get trust score history"""
    trust_scores = TrustScore.query.filter_by(model_id=model_id)\
        .order_by(TrustScore.timestamp.desc()).limit(100).all()
    
    history = []
    for score in trust_scores:
        history.append({
            'timestamp': score.timestamp.isoformat(),
            'trust_score': score.trust_score,
            'confidence_score': score.confidence_score,
            'reliability_score': score.reliability_score
        })
    
    return jsonify({
        'model_id': model_id,
        'trust_history': history
    })

# AutoML endpoints
@app.route('/api/v1/automl/pipeline/start', methods=['POST'])
def start_automl_pipeline():
    """Start AutoML pipeline"""
    data = request.get_json()
    
    dataset_path = data.get('dataset_path')
    target_column = data.get('target_column')
    problem_type = data.get('problem_type')
    user_id = data.get('user_id')
    
    # Start AutoML pipeline
    pipeline_result = automl_engine.start_pipeline(
        dataset_path=dataset_path,
        target_column=target_column,
        problem_type=problem_type,
        user_id=user_id
    )
    
    # Store pipeline record
    pipeline_record = AutoMLPipeline(
        user_id=user_id,
        dataset_path=dataset_path,
        target_column=target_column,
        problem_type=problem_type,
        status='running',
        pipeline_id=pipeline_result['pipeline_id'],
        timestamp=datetime.utcnow()
    )
    db.session.add(pipeline_record)
    db.session.commit()
    
    return jsonify({
        'pipeline_id': pipeline_result['pipeline_id'],
        'status': 'started',
        'estimated_duration': pipeline_result['estimated_duration']
    })

@app.route('/api/v1/automl/pipeline/<string:pipeline_id>/status', methods=['GET'])
def get_pipeline_status(pipeline_id):
    """Get AutoML pipeline status"""
    pipeline = AutoMLPipeline.query.filter_by(pipeline_id=pipeline_id).first()
    
    if not pipeline:
        return jsonify({'error': 'Pipeline not found'}), 404
    
    # Get current status from AutoML engine
    status_info = automl_engine.get_pipeline_status(pipeline_id)
    
    # Update database
    pipeline.status = status_info['status']
    pipeline.progress = status_info.get('progress', 0)
    pipeline.current_step = status_info.get('current_step')
    db.session.commit()
    
    return jsonify({
        'pipeline_id': pipeline_id,
        'status': status_info['status'],
        'progress': status_info.get('progress', 0),
        'current_step': status_info.get('current_step'),
        'steps': status_info.get('steps', []),
        'models': status_info.get('models', [])
    })

@app.route('/api/v1/automl/models/recommendations', methods=['POST'])
def get_model_recommendations():
    """Get AI-powered model recommendations"""
    data = request.get_json()
    
    dataset_info = data.get('dataset_info')
    problem_type = data.get('problem_type')
    
    # Get AI recommendations
    recommendations = automl_engine.get_model_recommendations(
        dataset_info=dataset_info,
        problem_type=problem_type
    )
    
    return jsonify({
        'recommendations': recommendations,
        'reasoning': recommendations.get('reasoning', ''),
        'confidence': recommendations.get('confidence', 0.0)
    })

# Dataset upload endpoint
@app.route('/api/v1/datasets/upload', methods=['POST'])
def upload_dataset():
    """Upload dataset for processing"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Analyze dataset
        dataset_info = ml_engine.analyze_dataset(filepath)
        
        # Store dataset record
        dataset_record = Dataset(
            filename=filename,
            filepath=filepath,
            file_size=os.path.getsize(filepath),
            rows=dataset_info.get('rows', 0),
            columns=dataset_info.get('columns', 0),
            data_types=json.dumps(dataset_info.get('data_types', {})),
            timestamp=datetime.utcnow()
        )
        db.session.add(dataset_record)
        db.session.commit()
        
        return jsonify({
            'dataset_id': dataset_record.id,
            'filename': filename,
            'analysis': dataset_info
        })

# Fairness analysis endpoints
@app.route('/api/v1/fairness/analyze', methods=['POST'])
def analyze_fairness():
    """Analyze model fairness"""
    data = request.get_json()
    
    model_id = data.get('model_id')
    protected_attributes = data.get('protected_attributes')
    predictions = data.get('predictions')
    ground_truth = data.get('ground_truth')
    
    # Perform fairness analysis
    fairness_results = ml_engine.analyze_fairness(
        model_id=model_id,
        protected_attributes=protected_attributes,
        predictions=predictions,
        ground_truth=ground_truth
    )
    
    # Store fairness results
    fairness_record = FairnessAnalysis(
        model_id=model_id,
        protected_attributes=json.dumps(protected_attributes),
        fairness_metrics=json.dumps(fairness_results),
        timestamp=datetime.utcnow()
    )
    db.session.add(fairness_record)
    db.session.commit()
    
    return jsonify({
        'fairness_id': fairness_record.id,
        'fairness_metrics': fairness_results
    })

# Create database tables
@app.before_first_request
def create_tables():
    db.create_all()

if __name__ == '__main__':
    # Ensure upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Run the app
    app.run(debug=True, host='0.0.0.0', port=5000)
