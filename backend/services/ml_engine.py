import pandas as pd
import numpy as np
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
import json
from datetime import datetime
import joblib
import os

class MLEngine:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.encoders = {}
    
    def analyze_dataset(self, filepath):
        """Analyze uploaded dataset"""
        try:
            # Read dataset based on file extension
            if filepath.endswith('.csv'):
                df = pd.read_csv(filepath)
            elif filepath.endswith('.json'):
                df = pd.read_json(filepath)
            elif filepath.endswith('.xlsx'):
                df = pd.read_excel(filepath)
            elif filepath.endswith('.parquet'):
                df = pd.read_parquet(filepath)
            else:
                raise ValueError("Unsupported file format")
            
            # Basic analysis
            analysis = {
                'rows': len(df),
                'columns': len(df.columns),
                'data_types': df.dtypes.astype(str).to_dict(),
                'missing_values': df.isnull().sum().to_dict(),
                'memory_usage': df.memory_usage(deep=True).sum(),
                'numerical_columns': df.select_dtypes(include=[np.number]).columns.tolist(),
                'categorical_columns': df.select_dtypes(include=['object']).columns.tolist(),
                'datetime_columns': df.select_dtypes(include=['datetime64']).columns.tolist(),
                'summary_stats': df.describe().to_dict(),
                'duplicate_rows': df.duplicated().sum(),
                'unique_values': {col: df[col].nunique() for col in df.columns}
            }
            
            return analysis
            
        except Exception as e:
            return {'error': str(e)}
    
    def process_monitoring_data(self, model_id, predictions, inputs, actual_values=None):
        """Process model monitoring data"""
        try:
            predictions = np.array(predictions)
            inputs = np.array(inputs)
            
            result = {
                'model_id': model_id,
                'prediction_count': len(predictions),
                'timestamp': datetime.utcnow().isoformat()
            }
            
            # Calculate metrics if actual values are provided
            if actual_values is not None:
                actual_values = np.array(actual_values)
                
                # Determine if classification or regression
                if len(np.unique(actual_values)) <= 10:  # Classification
                    result['accuracy'] = float(accuracy_score(actual_values, predictions))
                    result['precision'] = float(precision_score(actual_values, predictions, average='weighted'))
                    result['recall'] = float(recall_score(actual_values, predictions, average='weighted'))
                    result['f1_score'] = float(f1_score(actual_values, predictions, average='weighted'))
                else:  # Regression
                    from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
                    result['mse'] = float(mean_squared_error(actual_values, predictions))
                    result['mae'] = float(mean_absolute_error(actual_values, predictions))
                    result['r2_score'] = float(r2_score(actual_values, predictions))
            
            # Calculate basic drift score (simplified)
            if hasattr(self, f'reference_data_{model_id}'):
                reference_data = getattr(self, f'reference_data_{model_id}')
                drift_score = self._calculate_simple_drift(inputs, reference_data)
                result['drift_score'] = drift_score
            else:
                # Store as reference data for future comparisons
                setattr(self, f'reference_data_{model_id}', inputs)
                result['drift_score'] = 0.0
            
            return result
            
        except Exception as e:
            return {'error': str(e)}
    
    def calculate_model_metrics(self, monitoring_data):
        """Calculate aggregated model metrics"""
        try:
            if not monitoring_data:
                return {'error': 'No monitoring data available'}
            
            # Extract metrics from monitoring records
            accuracies = [record.accuracy for record in monitoring_data if record.accuracy is not None]
            drift_scores = [record.drift_score for record in monitoring_data if record.drift_score is not None]
            
            metrics = {
                'avg_accuracy': np.mean(accuracies) if accuracies else None,
                'accuracy_trend': self._calculate_trend(accuracies) if len(accuracies) > 1 else 0,
                'avg_drift_score': np.mean(drift_scores) if drift_scores else None,
                'drift_trend': self._calculate_trend(drift_scores) if len(drift_scores) > 1 else 0,
                'total_predictions': len(monitoring_data),
                'data_points': len(monitoring_data)
            }
            
            return metrics
            
        except Exception as e:
            return {'error': str(e)}
    
    def analyze_fairness(self, model_id, protected_attributes, predictions, ground_truth):
        """Analyze model fairness"""
        try:
            predictions = np.array(predictions)
            ground_truth = np.array(ground_truth)
            
            fairness_results = {}
            
            for attr_name, attr_values in protected_attributes.items():
                attr_values = np.array(attr_values)
                unique_groups = np.unique(attr_values)
                
                group_metrics = {}
                for group in unique_groups:
                    group_mask = attr_values == group
                    group_predictions = predictions[group_mask]
                    group_truth = ground_truth[group_mask]
                    
                    if len(group_predictions) > 0:
                        group_metrics[str(group)] = {
                            'accuracy': float(accuracy_score(group_truth, group_predictions)),
                            'precision': float(precision_score(group_truth, group_predictions, average='weighted')),
                            'recall': float(recall_score(group_truth, group_predictions, average='weighted')),
                            'positive_rate': float(np.mean(group_predictions)),
                            'sample_size': int(len(group_predictions))
                        }
                
                # Calculate fairness metrics
                fairness_results[attr_name] = {
                    'group_metrics': group_metrics,
                    'demographic_parity': self._calculate_demographic_parity(group_metrics),
                    'equalized_odds': self._calculate_equalized_odds(group_metrics),
                    'calibration': self._calculate_calibration(group_metrics)
                }
            
            return fairness_results
            
        except Exception as e:
            return {'error': str(e)}
    
    def _calculate_simple_drift(self, current_data, reference_data):
        """Calculate simple drift score using statistical distance"""
        try:
            # Use Kolmogorov-Smirnov test for numerical features
            from scipy.stats import ks_2samp
            
            if current_data.ndim == 1:
                current_data = current_data.reshape(-1, 1)
            if reference_data.ndim == 1:
                reference_data = reference_data.reshape(-1, 1)
            
            drift_scores = []
            for i in range(current_data.shape[1]):
                statistic, p_value = ks_2samp(reference_data[:, i], current_data[:, i])
                drift_scores.append(statistic)
            
            return float(np.mean(drift_scores))
            
        except Exception as e:
            return 0.0
    
    def _calculate_trend(self, values):
        """Calculate trend direction (-1: decreasing, 0: stable, 1: increasing)"""
        if len(values) < 2:
            return 0
        
        # Simple linear trend
        x = np.arange(len(values))
        slope = np.polyfit(x, values, 1)[0]
        
        if slope > 0.01:
            return 1
        elif slope < -0.01:
            return -1
        else:
            return 0
    
    def _calculate_demographic_parity(self, group_metrics):
        """Calculate demographic parity score"""
        positive_rates = [metrics['positive_rate'] for metrics in group_metrics.values()]
        if len(positive_rates) < 2:
            return 1.0
        
        max_rate = max(positive_rates)
        min_rate = min(positive_rates)
        
        if max_rate == 0:
            return 1.0
        
        return min_rate / max_rate
    
    def _calculate_equalized_odds(self, group_metrics):
        """Calculate equalized odds score"""
        recalls = [metrics['recall'] for metrics in group_metrics.values()]
        if len(recalls) < 2:
            return 1.0
        
        max_recall = max(recalls)
        min_recall = min(recalls)
        
        if max_recall == 0:
            return 1.0
        
        return min_recall / max_recall
    
    def _calculate_calibration(self, group_metrics):
        """Calculate calibration score"""
        accuracies = [metrics['accuracy'] for metrics in group_metrics.values()]
        if len(accuracies) < 2:
            return 1.0
        
        max_acc = max(accuracies)
        min_acc = min(accuracies)
        
        if max_acc == 0:
            return 1.0
        
        return min_acc / max_acc
