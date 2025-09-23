import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix, accuracy_score
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class FairnessAnalyzer:
    """Advanced fairness analysis for ML models"""
    
    def __init__(self):
        self.fairness_metrics = [
            'demographic_parity',
            'equalized_odds',
            'equal_opportunity',
            'calibration',
            'individual_fairness'
        ]
    
    def analyze_fairness(self, predictions, actual_values, protected_attributes, feature_data=None):
        """
        Comprehensive fairness analysis across protected groups
        """
        try:
            predictions = np.array(predictions)
            actual_values = np.array(actual_values)
            protected_attributes = np.array(protected_attributes)
            
            # Get unique groups
            unique_groups = np.unique(protected_attributes)
            
            if len(unique_groups) < 2:
                return {'error': 'Need at least 2 protected groups for fairness analysis'}
            
            # Calculate fairness metrics for each group
            group_metrics = {}
            overall_metrics = {}
            
            for group in unique_groups:
                group_mask = protected_attributes == group
                group_predictions = predictions[group_mask]
                group_actual = actual_values[group_mask]
                
                if len(group_predictions) == 0:
                    continue
                
                group_metrics[str(group)] = {
                    'size': int(len(group_predictions)),
                    'positive_rate': float(np.mean(group_predictions)),
                    'accuracy': float(accuracy_score(group_actual, group_predictions)),
                    'true_positive_rate': self._calculate_tpr(group_actual, group_predictions),
                    'false_positive_rate': self._calculate_fpr(group_actual, group_predictions),
                    'precision': self._calculate_precision(group_actual, group_predictions),
                    'recall': self._calculate_recall(group_actual, group_predictions)
                }
            
            # Calculate fairness disparities
            fairness_scores = self._calculate_fairness_disparities(group_metrics)
            
            # Generate fairness recommendations
            recommendations = self._generate_fairness_recommendations(fairness_scores, group_metrics)
            
            # Calculate overall fairness score
            overall_fairness_score = np.mean(list(fairness_scores.values()))
            
            result = {
                'overall_fairness_score': float(overall_fairness_score),
                'group_metrics': group_metrics,
                'fairness_scores': fairness_scores,
                'recommendations': recommendations,
                'protected_groups': [str(group) for group in unique_groups],
                'analysis_timestamp': datetime.utcnow().isoformat()
            }
            
            return result
            
        except Exception as e:
            return {'error': f'Fairness analysis failed: {str(e)}'}
    
    def _calculate_tpr(self, y_true, y_pred):
        """Calculate True Positive Rate"""
        try:
            tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
            return float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        except:
            return 0.0
    
    def _calculate_fpr(self, y_true, y_pred):
        """Calculate False Positive Rate"""
        try:
            tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
            return float(fp / (fp + tn)) if (fp + tn) > 0 else 0.0
        except:
            return 0.0
    
    def _calculate_precision(self, y_true, y_pred):
        """Calculate Precision"""
        try:
            tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
            return float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
        except:
            return 0.0
    
    def _calculate_recall(self, y_true, y_pred):
        """Calculate Recall"""
        try:
            tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
            return float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        except:
            return 0.0
    
    def _calculate_fairness_disparities(self, group_metrics):
        """Calculate fairness disparity scores"""
        fairness_scores = {}
        
        groups = list(group_metrics.keys())
        if len(groups) < 2:
            return fairness_scores
        
        # Demographic Parity (difference in positive rates)
        positive_rates = [group_metrics[group]['positive_rate'] for group in groups]
        demographic_parity = 1.0 - (max(positive_rates) - min(positive_rates))
        fairness_scores['demographic_parity'] = max(0.0, demographic_parity)
        
        # Equalized Odds (difference in TPR and FPR)
        tprs = [group_metrics[group]['true_positive_rate'] for group in groups]
        fprs = [group_metrics[group]['false_positive_rate'] for group in groups]
        
        tpr_disparity = 1.0 - (max(tprs) - min(tprs))
        fpr_disparity = 1.0 - (max(fprs) - min(fprs))
        equalized_odds = (tpr_disparity + fpr_disparity) / 2
        fairness_scores['equalized_odds'] = max(0.0, equalized_odds)
        
        # Equal Opportunity (difference in TPR only)
        equal_opportunity = max(0.0, tpr_disparity)
        fairness_scores['equal_opportunity'] = equal_opportunity
        
        # Accuracy Parity
        accuracies = [group_metrics[group]['accuracy'] for group in groups]
        accuracy_parity = 1.0 - (max(accuracies) - min(accuracies))
        fairness_scores['accuracy_parity'] = max(0.0, accuracy_parity)
        
        return fairness_scores
    
    def _generate_fairness_recommendations(self, fairness_scores, group_metrics):
        """Generate actionable fairness recommendations"""
        recommendations = []
        
        # Check demographic parity
        if fairness_scores.get('demographic_parity', 1.0) < 0.8:
            recommendations.append({
                'type': 'demographic_parity',
                'priority': 'high',
                'message': 'Significant disparity in positive prediction rates across groups',
                'action': 'Consider rebalancing training data or adjusting decision thresholds',
                'metric_value': fairness_scores.get('demographic_parity', 0)
            })
        
        # Check equalized odds
        if fairness_scores.get('equalized_odds', 1.0) < 0.8:
            recommendations.append({
                'type': 'equalized_odds',
                'priority': 'high',
                'message': 'Unequal true positive and false positive rates across groups',
                'action': 'Apply post-processing techniques or fairness-aware training',
                'metric_value': fairness_scores.get('equalized_odds', 0)
            })
        
        # Check for small group sizes
        for group, metrics in group_metrics.items():
            if metrics['size'] < 100:
                recommendations.append({
                    'type': 'sample_size',
                    'priority': 'medium',
                    'message': f'Group {group} has small sample size ({metrics["size"]})',
                    'action': 'Collect more data for underrepresented groups',
                    'affected_group': group
                })
        
        return recommendations
