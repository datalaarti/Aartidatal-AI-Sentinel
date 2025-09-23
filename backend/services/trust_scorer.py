import numpy as np
import pandas as pd
from sklearn.calibration import calibration_curve
from sklearn.metrics import brier_score_loss, log_loss
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class TrustScorer:
    """Advanced trust scoring system for ML models"""
    
    def __init__(self):
        self.trust_components = {
            'accuracy': 0.25,
            'calibration': 0.20,
            'explainability': 0.20,
            'fairness': 0.15,
            'robustness': 0.10,
            'consistency': 0.10
        }
    
    def compute_trust_score(self, model_id, prediction_data):
        """
        Compute comprehensive trust score for model predictions
        """
        try:
            # Extract prediction data
            predictions = prediction_data.get('predictions', [])
            probabilities = prediction_data.get('probabilities', [])
            actual_values = prediction_data.get('actual_values', [])
            feature_values = prediction_data.get('feature_values', [])
            
            if not predictions:
                return {'error': 'No predictions provided'}
            
            # Initialize trust components
            trust_components = {}
            
            # 1. Accuracy Component
            accuracy_score = self._calculate_accuracy_trust(predictions, actual_values)
            trust_components['accuracy'] = accuracy_score
            
            # 2. Calibration Component
            calibration_score = self._calculate_calibration_trust(probabilities, actual_values)
            trust_components['calibration'] = calibration_score
            
            # 3. Confidence Component
            confidence_score = self._calculate_confidence_trust(probabilities)
            trust_components['confidence'] = confidence_score
            
            # 4. Consistency Component
            consistency_score = self._calculate_consistency_trust(predictions, probabilities)
            trust_components['consistency'] = consistency_score
            
            # 5. Robustness Component (simplified)
            robustness_score = self._calculate_robustness_trust(feature_values, predictions)
            trust_components['robustness'] = robustness_score
            
            # 6. Explainability Component (based on model complexity)
            explainability_score = self._calculate_explainability_trust(model_id)
            trust_components['explainability'] = explainability_score
            
            # Calculate weighted trust score
            overall_trust_score = 0.0
            for component, score in trust_components.items():
                weight = self.trust_components.get(component, 0.1)
                overall_trust_score += score * weight
            
            # Calculate reliability score (combination of accuracy and calibration)
            reliability_score = (trust_components['accuracy'] * 0.6 + 
                               trust_components['calibration'] * 0.4)
            
            # Calculate confidence score (average prediction confidence)
            avg_confidence = np.mean([max(prob) if isinstance(prob, list) else prob 
                                    for prob in probabilities]) if probabilities else 0.5
            
            result = {
                'trust_score': float(overall_trust_score),
                'confidence_score': float(avg_confidence),
                'reliability_score': float(reliability_score),
                'components': trust_components,
                'interpretation': self._interpret_trust_score(overall_trust_score),
                'recommendations': self._generate_recommendations(trust_components),
                'timestamp': datetime.utcnow().isoformat()
            }
            
            return result
            
        except Exception as e:
            return {'error': f'Trust score computation failed: {str(e)}'}
    
    def _calculate_accuracy_trust(self, predictions, actual_values):
        """Calculate trust score based on prediction accuracy"""
        try:
            if not actual_values or len(predictions) != len(actual_values):
                return 0.5  # Neutral score when no ground truth
            
            predictions = np.array(predictions)
            actual_values = np.array(actual_values)
            
            # Calculate accuracy
            accuracy = np.mean(predictions == actual_values)
            
            # Convert to trust score (sigmoid-like transformation)
            trust_score = 1 / (1 + np.exp(-10 * (accuracy - 0.5)))
            
            return float(trust_score)
            
        except Exception:
            return 0.5
    
    def _calculate_calibration_trust(self, probabilities, actual_values):
        """Calculate trust score based on probability calibration"""
        try:
            if not probabilities or not actual_values:
                return 0.5
            
            # Handle different probability formats
            if isinstance(probabilities[0], list):
                # Multi-class probabilities - use max probability
                probs = np.array([max(prob) for prob in probabilities])
            else:
                probs = np.array(probabilities)
            
            actual_values = np.array(actual_values)
            
            # Calculate calibration using reliability diagram
            n_bins = min(10, len(probs) // 10)
            if n_bins < 2:
                return 0.5
            
            bin_boundaries = np.linspace(0, 1, n_bins + 1)
            bin_lowers = bin_boundaries[:-1]
            bin_uppers = bin_boundaries[1:]
            
            calibration_error = 0
            total_samples = 0
            
            for bin_lower, bin_upper in zip(bin_lowers, bin_uppers):
                in_bin = (probs > bin_lower) & (probs <= bin_upper)
                prop_in_bin = in_bin.mean()
                
                if prop_in_bin > 0:
                    accuracy_in_bin = actual_values[in_bin].mean()
                    avg_confidence_in_bin = probs[in_bin].mean()
                    
                    calibration_error += np.abs(avg_confidence_in_bin - accuracy_in_bin) * prop_in_bin
                    total_samples += np.sum(in_bin)
            
            # Convert calibration error to trust score
            trust_score = max(0, 1 - calibration_error * 2)
            
            return float(trust_score)
            
        except Exception:
            return 0.5
    
    def _calculate_confidence_trust(self, probabilities):
        """Calculate trust score based on prediction confidence"""
        try:
            if not probabilities:
                return 0.5
            
            # Extract confidence values
            if isinstance(probabilities[0], list):
                confidences = [max(prob) for prob in probabilities]
            else:
                confidences = probabilities
            
            confidences = np.array(confidences)
            
            # Calculate confidence metrics
            avg_confidence = np.mean(confidences)
            confidence_std = np.std(confidences)
            
            # High average confidence with low variance is good
            # But overconfidence (avg > 0.95) might be suspicious
            if avg_confidence > 0.95:
                trust_score = 0.8  # Slightly penalize overconfidence
            else:
                trust_score = avg_confidence * (1 - confidence_std)
            
            return float(max(0, min(1, trust_score)))
            
        except Exception:
            return 0.5
    
    def _calculate_consistency_trust(self, predictions, probabilities):
        """Calculate trust score based on prediction consistency"""
        try:
            if not predictions or not probabilities:
                return 0.5
            
            predictions = np.array(predictions)
            
            # Check consistency between hard predictions and probabilities
            if isinstance(probabilities[0], list):
                # Multi-class case
                prob_predictions = [np.argmax(prob) for prob in probabilities]
            else:
                # Binary case
                prob_predictions = (np.array(probabilities) > 0.5).astype(int)
            
            prob_predictions = np.array(prob_predictions)
            
            # Calculate consistency
            consistency = np.mean(predictions == prob_predictions)
            
            return float(consistency)
            
        except Exception:
            return 0.5
    
    def _calculate_robustness_trust(self, feature_values, predictions):
        """Calculate trust score based on input robustness"""
        try:
            if not feature_values or len(feature_values) < 10:
                return 0.5
            
            feature_values = np.array(feature_values)
            predictions = np.array(predictions)
            
            # Simple robustness check: prediction stability for similar inputs
            # Find pairs of similar inputs and check prediction consistency
            
            if feature_values.ndim == 1:
                feature_values = feature_values.reshape(-1, 1)
            
            # Calculate pairwise distances (sample for efficiency)
            sample_size = min(100, len(feature_values))
            indices = np.random.choice(len(feature_values), sample_size, replace=False)
            
            sample_features = feature_values[indices]
            sample_predictions = predictions[indices]
            
            # Find similar pairs (within 1 standard deviation)
            feature_std = np.std(sample_features, axis=0)
            similar_pairs = 0
            consistent_pairs = 0
            
            for i in range(len(sample_features)):
                for j in range(i + 1, len(sample_features)):
                    # Check if inputs are similar
                    diff = np.abs(sample_features[i] - sample_features[j])
                    if np.all(diff <= feature_std):
                        similar_pairs += 1
                        if sample_predictions[i] == sample_predictions[j]:
                            consistent_pairs += 1
            
            if similar_pairs == 0:
                return 0.5
            
            robustness_score = consistent_pairs / similar_pairs
            
            return float(robustness_score)
            
        except Exception:
            return 0.5
    
    def _calculate_explainability_trust(self, model_id):
        """Calculate trust score based on model explainability"""
        try:
            # This would typically analyze model complexity, feature importance, etc.
            # For now, return a mock score based on model type
            
            # In practice, you'd load model metadata and analyze:
            # - Model complexity (number of parameters, depth, etc.)
            # - Feature importance availability
            # - Interpretability of model type
            
            # Mock implementation
            model_types = {
                'linear': 0.9,
                'tree': 0.8,
                'forest': 0.7,
                'svm': 0.6,
                'neural_network': 0.4,
                'deep_learning': 0.3
            }
            
            # Default to medium explainability
            return 0.6
            
        except Exception:
            return 0.5
    
    def _interpret_trust_score(self, trust_score):
        """Interpret trust score with human-readable description"""
        if trust_score >= 0.8:
            return {
                'level': 'High',
                'description': 'Model predictions are highly trustworthy with strong accuracy, calibration, and consistency.',
                'color': 'green'
            }
        elif trust_score >= 0.6:
            return {
                'level': 'Medium',
                'description': 'Model predictions are moderately trustworthy but may require additional validation.',
                'color': 'yellow'
            }
        elif trust_score >= 0.4:
            return {
                'level': 'Low',
                'description': 'Model predictions have limited trustworthiness and should be used with caution.',
                'color': 'orange'
            }
        else:
            return {
                'level': 'Very Low',
                'description': 'Model predictions are not trustworthy and require immediate attention.',
                'color': 'red'
            }
    
    def _generate_recommendations(self, trust_components):
        """Generate actionable recommendations based on trust components"""
        recommendations = []
        
        if trust_components.get('accuracy', 0.5) < 0.6:
            recommendations.append({
                'type': 'accuracy',
                'priority': 'high',
                'message': 'Consider retraining the model with more data or different features',
                'action': 'retrain_model'
            })
        
        if trust_components.get('calibration', 0.5) < 0.6:
            recommendations.append({
                'type': 'calibration',
                'priority': 'medium',
                'message': 'Apply probability calibration techniques (Platt scaling or isotonic regression)',
                'action': 'calibrate_probabilities'
            })
        
        if trust_components.get('consistency', 0.5) < 0.7:
            recommendations.append({
                'type': 'consistency',
                'priority': 'medium',
                'message': 'Review prediction logic and ensure consistent probability thresholds',
                'action': 'review_thresholds'
            })
        
        if trust_components.get('robustness', 0.5) < 0.6:
            recommendations.append({
                'type': 'robustness',
                'priority': 'high',
                'message': 'Implement adversarial training or data augmentation to improve robustness',
                'action': 'improve_robustness'
            })
        
        if trust_components.get('explainability', 0.5) < 0.5:
            recommendations.append({
                'type': 'explainability',
                'priority': 'low',
                'message': 'Consider using more interpretable models or adding explanation tools',
                'action': 'add_explanations'
            })
        
        return recommendations
    
    def calculate_trust_trend(self, model_id, time_window_days=30):
        """Calculate trust score trend over time"""
        try:
            # This would query historical trust scores from database
            # Mock implementation for now
            
            import random
            from datetime import datetime, timedelta
            
            # Generate mock historical data
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=time_window_days)
            
            dates = []
            trust_scores = []
            
            current_date = start_date
            base_score = 0.7 + random.random() * 0.2  # Random base between 0.7-0.9
            
            while current_date <= end_date:
                dates.append(current_date.isoformat())
                # Add some random variation
                variation = (random.random() - 0.5) * 0.1
                score = max(0.1, min(0.95, base_score + variation))
                trust_scores.append(score)
                base_score = score  # Slight persistence
                current_date += timedelta(days=1)
            
            # Calculate trend
            if len(trust_scores) > 1:
                trend = (trust_scores[-1] - trust_scores[0]) / len(trust_scores)
                if trend > 0.01:
                    trend_direction = 'improving'
                elif trend < -0.01:
                    trend_direction = 'declining'
                else:
                    trend_direction = 'stable'
            else:
                trend_direction = 'stable'
                trend = 0
            
            return {
                'dates': dates,
                'trust_scores': trust_scores,
                'trend_direction': trend_direction,
                'trend_value': float(trend),
                'average_score': float(np.mean(trust_scores)),
                'min_score': float(min(trust_scores)),
                'max_score': float(max(trust_scores))
            }
            
        except Exception as e:
            return {'error': f'Trust trend calculation failed: {str(e)}'}
