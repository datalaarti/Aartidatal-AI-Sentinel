import numpy as np
import pandas as pd
import shap
import lime
import lime.lime_tabular
from sklearn.base import BaseEstimator
import json
import joblib
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class ExplainerService:
    """Advanced model explainability using SHAP, LIME, and custom methods"""
    
    def __init__(self):
        self.explainers = {}
        self.feature_names = {}
        self.model_cache = {}
        
    def generate_shap_explanation(self, model_id, instance_data, explanation_type='local'):
        """
        Generate SHAP explanations for model predictions
        """
        try:
            # Load model (mock implementation - replace with actual model loading)
            model = self._load_model(model_id)
            if model is None:
                return {'error': f'Model {model_id} not found'}
            
            # Convert instance data to numpy array
            if isinstance(instance_data, list):
                instance_data = np.array(instance_data)
            
            # Ensure 2D array
            if instance_data.ndim == 1:
                instance_data = instance_data.reshape(1, -1)
            
            # Initialize SHAP explainer if not exists
            if model_id not in self.explainers:
                self.explainers[model_id] = self._create_shap_explainer(model, instance_data)
            
            explainer = self.explainers[model_id]
            
            if explanation_type == 'local':
                # Local explanation for specific instance
                shap_values = explainer.shap_values(instance_data)
                
                # Handle multi-class case
                if isinstance(shap_values, list):
                    shap_values = shap_values[1]  # Use positive class for binary classification
                
                # Get prediction
                prediction = model.predict(instance_data)[0]
                prediction_proba = None
                if hasattr(model, 'predict_proba'):
                    prediction_proba = model.predict_proba(instance_data)[0].tolist()
                
                # Get feature names
                feature_names = self._get_feature_names(model_id, instance_data.shape[1])
                
                result = {
                    'shap_values': shap_values.tolist() if hasattr(shap_values, 'tolist') else shap_values,
                    'base_value': float(explainer.expected_value),
                    'feature_names': feature_names,
                    'feature_values': instance_data[0].tolist(),
                    'prediction': float(prediction),
                    'prediction_proba': prediction_proba,
                    'explanation_type': 'local',
                    'timestamp': datetime.utcnow().isoformat()
                }
                
                # Add feature importance ranking
                if hasattr(shap_values, 'shape') and len(shap_values.shape) > 0:
                    importance_scores = np.abs(shap_values[0] if shap_values.ndim > 1 else shap_values)
                    feature_importance = [
                        {
                            'feature': feature_names[i],
                            'importance': float(importance_scores[i]),
                            'value': float(instance_data[0][i]),
                            'shap_value': float(shap_values[0][i] if shap_values.ndim > 1 else shap_values[i])
                        }
                        for i in range(len(feature_names))
                    ]
                    feature_importance.sort(key=lambda x: abs(x['importance']), reverse=True)
                    result['feature_importance'] = feature_importance
                
                return result
                
            else:  # Global explanation
                # Generate global feature importance
                # Use a sample of training data for global explanation
                sample_data = self._get_sample_data(model_id, size=100)
                shap_values = explainer.shap_values(sample_data)
                
                if isinstance(shap_values, list):
                    shap_values = shap_values[1]  # Use positive class
                
                # Calculate mean absolute SHAP values
                mean_shap_values = np.mean(np.abs(shap_values), axis=0)
                feature_names = self._get_feature_names(model_id, len(mean_shap_values))
                
                global_importance = [
                    {
                        'feature': feature_names[i],
                        'importance': float(mean_shap_values[i])
                    }
                    for i in range(len(feature_names))
                ]
                global_importance.sort(key=lambda x: x['importance'], reverse=True)
                
                return {
                    'global_feature_importance': global_importance,
                    'base_value': float(explainer.expected_value),
                    'explanation_type': 'global',
                    'sample_size': len(sample_data),
                    'timestamp': datetime.utcnow().isoformat()
                }
                
        except Exception as e:
            return {'error': f'SHAP explanation failed: {str(e)}'}
    
    def generate_lime_explanation(self, model_id, instance_data, num_features=10):
        """
        Generate LIME explanations for model predictions
        """
        try:
            # Load model
            model = self._load_model(model_id)
            if model is None:
                return {'error': f'Model {model_id} not found'}
            
            # Convert instance data
            if isinstance(instance_data, list):
                instance_data = np.array(instance_data)
            
            if instance_data.ndim == 1:
                instance_data = instance_data.reshape(1, -1)
            
            # Get training data sample for LIME
            training_data = self._get_sample_data(model_id, size=1000)
            feature_names = self._get_feature_names(model_id, instance_data.shape[1])
            
            # Create LIME explainer
            explainer = lime.lime_tabular.LimeTabularExplainer(
                training_data,
                feature_names=feature_names,
                class_names=['Class 0', 'Class 1'],
                mode='classification' if hasattr(model, 'predict_proba') else 'regression',
                discretize_continuous=True
            )
            
            # Generate explanation
            explanation = explainer.explain_instance(
                instance_data[0],
                model.predict_proba if hasattr(model, 'predict_proba') else model.predict,
                num_features=num_features
            )
            
            # Extract explanation data
            lime_data = explanation.as_list()
            
            # Get prediction
            prediction = model.predict(instance_data)[0]
            prediction_proba = None
            if hasattr(model, 'predict_proba'):
                prediction_proba = model.predict_proba(instance_data)[0].tolist()
            
            result = {
                'lime_explanation': [
                    {
                        'feature': item[0],
                        'importance': float(item[1])
                    }
                    for item in lime_data
                ],
                'prediction': float(prediction),
                'prediction_proba': prediction_proba,
                'feature_values': instance_data[0].tolist(),
                'feature_names': feature_names,
                'explanation_type': 'local',
                'timestamp': datetime.utcnow().isoformat()
            }
            
            return result
            
        except Exception as e:
            return {'error': f'LIME explanation failed: {str(e)}'}
    
    def generate_integrated_gradients(self, model_id, instance_data, baseline=None, steps=50):
        """
        Generate Integrated Gradients explanations (for neural networks)
        """
        try:
            # This is a simplified implementation
            # In practice, you'd use TensorFlow/PyTorch specific implementations
            
            model = self._load_model(model_id)
            if model is None:
                return {'error': f'Model {model_id} not found'}
            
            if isinstance(instance_data, list):
                instance_data = np.array(instance_data)
            
            if instance_data.ndim == 1:
                instance_data = instance_data.reshape(1, -1)
            
            # Create baseline (zeros or mean of training data)
            if baseline is None:
                baseline = np.zeros_like(instance_data)
            
            # Generate path from baseline to instance
            alphas = np.linspace(0, 1, steps)
            path_inputs = []
            
            for alpha in alphas:
                path_input = baseline + alpha * (instance_data - baseline)
                path_inputs.append(path_input)
            
            path_inputs = np.vstack(path_inputs)
            
            # Calculate gradients (simplified - would need actual gradient computation)
            # For demonstration, we'll use finite differences
            gradients = []
            epsilon = 1e-5
            
            base_pred = model.predict(instance_data)[0]
            
            for i in range(instance_data.shape[1]):
                perturbed = instance_data.copy()
                perturbed[0, i] += epsilon
                perturbed_pred = model.predict(perturbed)[0]
                gradient = (perturbed_pred - base_pred) / epsilon
                gradients.append(gradient)
            
            # Integrated gradients = (x - baseline) * average_gradients
            integrated_grads = (instance_data[0] - baseline[0]) * np.array(gradients)
            
            feature_names = self._get_feature_names(model_id, len(integrated_grads))
            
            result = {
                'integrated_gradients': integrated_grads.tolist(),
                'feature_names': feature_names,
                'feature_values': instance_data[0].tolist(),
                'baseline': baseline[0].tolist(),
                'prediction': float(base_pred),
                'explanation_type': 'integrated_gradients',
                'timestamp': datetime.utcnow().isoformat()
            }
            
            return result
            
        except Exception as e:
            return {'error': f'Integrated Gradients explanation failed: {str(e)}'}
    
    def generate_surrogate_explanation(self, model_id, instance_data, model_type='decision_tree'):
        """
        Generate explanations using surrogate models
        """
        try:
            from sklearn.tree import DecisionTreeClassifier, export_text
            from sklearn.linear_model import LogisticRegression
            
            # Load original model
            original_model = self._load_model(model_id)
            if original_model is None:
                return {'error': f'Model {model_id} not found'}
            
            # Get training data sample
            training_data = self._get_sample_data(model_id, size=5000)
            
            # Generate predictions from original model
            if hasattr(original_model, 'predict_proba'):
                training_labels = original_model.predict_proba(training_data)[:, 1]  # Use probabilities
            else:
                training_labels = original_model.predict(training_data)
            
            # Train surrogate model
            if model_type == 'decision_tree':
                surrogate = DecisionTreeClassifier(max_depth=5, random_state=42)
            else:  # logistic_regression
                surrogate = LogisticRegression(random_state=42)
            
            surrogate.fit(training_data, training_labels > 0.5 if hasattr(original_model, 'predict_proba') else training_labels)
            
            # Generate explanation
            if isinstance(instance_data, list):
                instance_data = np.array(instance_data)
            
            if instance_data.ndim == 1:
                instance_data = instance_data.reshape(1, -1)
            
            # Get feature names
            feature_names = self._get_feature_names(model_id, instance_data.shape[1])
            
            result = {
                'surrogate_model_type': model_type,
                'original_prediction': float(original_model.predict(instance_data)[0]),
                'surrogate_prediction': float(surrogate.predict(instance_data)[0]),
                'feature_names': feature_names,
                'feature_values': instance_data[0].tolist(),
                'timestamp': datetime.utcnow().isoformat()
            }
            
            if model_type == 'decision_tree':
                # Extract decision path
                tree_rules = export_text(surrogate, feature_names=feature_names)
                result['decision_rules'] = tree_rules
                
                # Get feature importance
                feature_importance = [
                    {
                        'feature': feature_names[i],
                        'importance': float(surrogate.feature_importances_[i])
                    }
                    for i in range(len(feature_names))
                ]
                feature_importance.sort(key=lambda x: x['importance'], reverse=True)
                result['feature_importance'] = feature_importance
                
            else:  # logistic regression
                # Get coefficients
                coefficients = [
                    {
                        'feature': feature_names[i],
                        'coefficient': float(surrogate.coef_[0][i])
                    }
                    for i in range(len(feature_names))
                ]
                coefficients.sort(key=lambda x: abs(x['coefficient']), reverse=True)
                result['coefficients'] = coefficients
            
            return result
            
        except Exception as e:
            return {'error': f'Surrogate explanation failed: {str(e)}'}
    
    def _create_shap_explainer(self, model, sample_data):
        """Create appropriate SHAP explainer based on model type"""
        try:
            # Try different explainer types
            if hasattr(model, 'predict_proba'):
                # For tree-based models
                if hasattr(model, 'estimators_') or 'forest' in str(type(model)).lower():
                    return shap.TreeExplainer(model)
                else:
                    # For other models, use Kernel explainer
                    return shap.KernelExplainer(model.predict_proba, sample_data[:100])
            else:
                # For regression models
                return shap.KernelExplainer(model.predict, sample_data[:100])
                
        except Exception:
            # Fallback to Kernel explainer
            predict_fn = model.predict_proba if hasattr(model, 'predict_proba') else model.predict
            return shap.KernelExplainer(predict_fn, sample_data[:50])
    
    def _load_model(self, model_id):
        """Load model from storage (mock implementation)"""
        # In practice, this would load from file system or model registry
        # For now, return a mock model
        if model_id not in self.model_cache:
            # Create a mock model for demonstration
            from sklearn.ensemble import RandomForestClassifier
            from sklearn.datasets import make_classification
            
            X, y = make_classification(n_samples=1000, n_features=10, random_state=42)
            model = RandomForestClassifier(n_estimators=10, random_state=42)
            model.fit(X, y)
            
            self.model_cache[model_id] = {
                'model': model,
                'training_data': X,
                'feature_names': [f'feature_{i}' for i in range(X.shape[1])]
            }
        
        return self.model_cache[model_id]['model']
    
    def _get_sample_data(self, model_id, size=100):
        """Get sample training data for explanations"""
        if model_id in self.model_cache:
            training_data = self.model_cache[model_id]['training_data']
            return training_data[:size]
        else:
            # Generate mock data
            return np.random.randn(size, 10)
    
    def _get_feature_names(self, model_id, num_features):
        """Get feature names for the model"""
        if model_id in self.model_cache:
            return self.model_cache[model_id]['feature_names']
        else:
            return [f'feature_{i}' for i in range(num_features)]
