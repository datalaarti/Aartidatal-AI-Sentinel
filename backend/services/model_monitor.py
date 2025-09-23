import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import json
import warnings
warnings.filterwarnings('ignore')

class ModelMonitor:
    """Real-time model performance monitoring"""
    
    def __init__(self):
        self.performance_history = []
        self.alert_thresholds = {
            'accuracy_drop': 0.05,  # 5% drop triggers alert
            'prediction_volume_change': 0.3,  # 30% change in volume
            'response_time_increase': 2.0,  # 2x increase in response time
            'error_rate_increase': 0.02  # 2% error rate increase
        }
    
    def monitor_model_performance(self, model_id, predictions, actual_values=None, 
                                response_times=None, error_count=0):
        """
        Monitor model performance in real-time
        """
        try:
            timestamp = datetime.utcnow()
            
            # Calculate current metrics
            current_metrics = self._calculate_current_metrics(
                predictions, actual_values, response_times, error_count
            )
            
            # Store metrics
            performance_record = {
                'model_id': model_id,
                'timestamp': timestamp.isoformat(),
                'metrics': current_metrics,
                'prediction_count': len(predictions),
                'error_count': error_count
            }
            
            self.performance_history.append(performance_record)
            
            # Check for alerts
            alerts = self._check_performance_alerts(model_id, current_metrics)
            
            # Calculate trends
            trends = self._calculate_performance_trends(model_id)
            
            # Generate monitoring report
            monitoring_report = {
                'model_id': model_id,
                'current_metrics': current_metrics,
                'alerts': alerts,
                'trends': trends,
                'health_status': self._determine_health_status(current_metrics, alerts),
                'recommendations': self._generate_monitoring_recommendations(alerts, trends),
                'timestamp': timestamp.isoformat()
            }
            
            return monitoring_report
            
        except Exception as e:
            return {'error': f'Model monitoring failed: {str(e)}'}
    
    def _calculate_current_metrics(self, predictions, actual_values, response_times, error_count):
        """Calculate current performance metrics"""
        metrics = {}
        
        # Prediction metrics
        if predictions:
            metrics['prediction_count'] = len(predictions)
            metrics['prediction_rate'] = len(predictions)  # per monitoring interval
            
            # Confidence metrics
            if hasattr(predictions[0], '__len__'):  # Probability predictions
                confidences = [max(pred) if isinstance(pred, list) else pred for pred in predictions]
                metrics['avg_confidence'] = np.mean(confidences)
                metrics['confidence_std'] = np.std(confidences)
            
            # Accuracy metrics (if ground truth available)
            if actual_values and len(actual_values) == len(predictions):
                if hasattr(predictions[0], '__len__'):  # Multi-class probabilities
                    pred_classes = [np.argmax(pred) for pred in predictions]
                else:
                    pred_classes = predictions
                
                accuracy = np.mean(np.array(pred_classes) == np.array(actual_values))
                metrics['accuracy'] = accuracy
        
        # Response time metrics
        if response_times:
            metrics['avg_response_time'] = np.mean(response_times)
            metrics['p95_response_time'] = np.percentile(response_times, 95)
            metrics['p99_response_time'] = np.percentile(response_times, 99)
        
        # Error metrics
        total_requests = len(predictions) + error_count
        metrics['error_rate'] = error_count / total_requests if total_requests > 0 else 0
        metrics['success_rate'] = 1 - metrics['error_rate']
        
        return metrics
    
    def _check_performance_alerts(self, model_id, current_metrics):
        """Check for performance alerts"""
        alerts = []
        
        # Get historical baseline (last 24 hours)
        baseline_metrics = self._get_baseline_metrics(model_id, hours=24)
        
        if not baseline_metrics:
            return alerts  # No baseline to compare against
        
        # Accuracy drop alert
        if 'accuracy' in current_metrics and 'accuracy' in baseline_metrics:
            accuracy_drop = baseline_metrics['accuracy'] - current_metrics['accuracy']
            if accuracy_drop > self.alert_thresholds['accuracy_drop']:
                alerts.append({
                    'type': 'accuracy_drop',
                    'severity': 'high',
                    'message': f'Accuracy dropped by {accuracy_drop:.3f} ({accuracy_drop*100:.1f}%)',
                    'current_value': current_metrics['accuracy'],
                    'baseline_value': baseline_metrics['accuracy']
                })
        
        # Response time increase alert
        if 'avg_response_time' in current_metrics and 'avg_response_time' in baseline_metrics:
            response_time_ratio = current_metrics['avg_response_time'] / baseline_metrics['avg_response_time']
            if response_time_ratio > self.alert_thresholds['response_time_increase']:
                alerts.append({
                    'type': 'response_time_increase',
                    'severity': 'medium',
                    'message': f'Response time increased by {(response_time_ratio-1)*100:.1f}%',
                    'current_value': current_metrics['avg_response_time'],
                    'baseline_value': baseline_metrics['avg_response_time']
                })
        
        # Error rate increase alert
        if 'error_rate' in current_metrics and 'error_rate' in baseline_metrics:
            error_rate_increase = current_metrics['error_rate'] - baseline_metrics['error_rate']
            if error_rate_increase > self.alert_thresholds['error_rate_increase']:
                alerts.append({
                    'type': 'error_rate_increase',
                    'severity': 'high',
                    'message': f'Error rate increased by {error_rate_increase*100:.1f}%',
                    'current_value': current_metrics['error_rate'],
                    'baseline_value': baseline_metrics['error_rate']
                })
        
        # Low confidence alert
        if 'avg_confidence' in current_metrics:
            if current_metrics['avg_confidence'] < 0.6:
                alerts.append({
                    'type': 'low_confidence',
                    'severity': 'medium',
                    'message': f'Low average prediction confidence: {current_metrics["avg_confidence"]:.3f}',
                    'current_value': current_metrics['avg_confidence']
                })
        
        return alerts
    
    def _get_baseline_metrics(self, model_id, hours=24):
        """Get baseline metrics for comparison"""
        cutoff_time = datetime.utcnow() - timedelta(hours=hours)
        
        # Filter historical data
        relevant_records = [
            record for record in self.performance_history
            if (record['model_id'] == model_id and 
                datetime.fromisoformat(record['timestamp']) > cutoff_time)
        ]
        
        if not relevant_records:
            return {}
        
        # Calculate baseline averages
        baseline = {}
        metrics_to_average = ['accuracy', 'avg_response_time', 'error_rate', 'avg_confidence']
        
        for metric in metrics_to_average:
            values = [record['metrics'].get(metric) for record in relevant_records 
                     if record['metrics'].get(metric) is not None]
            if values:
                baseline[metric] = np.mean(values)
        
        return baseline
    
    def _calculate_performance_trends(self, model_id, days=7):
        """Calculate performance trends over time"""
        cutoff_time = datetime.utcnow() - timedelta(days=days)
        
        # Filter historical data
        relevant_records = [
            record for record in self.performance_history
            if (record['model_id'] == model_id and 
                datetime.fromisoformat(record['timestamp']) > cutoff_time)
        ]
        
        if len(relevant_records) < 2:
            return {}
        
        # Sort by timestamp
        relevant_records.sort(key=lambda x: x['timestamp'])
        
        trends = {}
        metrics_to_trend = ['accuracy', 'avg_response_time', 'error_rate', 'prediction_count']
        
        for metric in metrics_to_trend:
            values = [record['metrics'].get(metric) for record in relevant_records 
                     if record['metrics'].get(metric) is not None]
            
            if len(values) >= 2:
                # Simple linear trend calculation
                x = np.arange(len(values))
                trend_slope = np.polyfit(x, values, 1)[0]
                
                if abs(trend_slope) < 0.001:  # Very small change
                    trend_direction = 'stable'
                elif trend_slope > 0:
                    trend_direction = 'increasing'
                else:
                    trend_direction = 'decreasing'
                
                trends[metric] = {
                    'direction': trend_direction,
                    'slope': float(trend_slope),
                    'current_value': values[-1],
                    'change_from_start': values[-1] - values[0]
                }
        
        return trends
    
    def _determine_health_status(self, current_metrics, alerts):
        """Determine overall model health status"""
        high_severity_alerts = [alert for alert in alerts if alert['severity'] == 'high']
        medium_severity_alerts = [alert for alert in alerts if alert['severity'] == 'medium']
        
        if high_severity_alerts:
            return 'critical'
        elif medium_severity_alerts:
            return 'warning'
        elif current_metrics.get('error_rate', 0) > 0.01:  # 1% error rate
            return 'warning'
        elif current_metrics.get('accuracy', 1) < 0.8:  # Below 80% accuracy
            return 'warning'
        else:
            return 'healthy'
    
    def _generate_monitoring_recommendations(self, alerts, trends):
        """Generate actionable monitoring recommendations"""
        recommendations = []
        
        # Alert-based recommendations
        for alert in alerts:
            if alert['type'] == 'accuracy_drop':
                recommendations.append({
                    'priority': 'high',
                    'action': 'investigate_data_drift',
                    'message': 'Check for data drift or model degradation',
                    'details': 'Accuracy drop may indicate changing data patterns'
                })
            
            elif alert['type'] == 'response_time_increase':
                recommendations.append({
                    'priority': 'medium',
                    'action': 'optimize_inference',
                    'message': 'Optimize model inference or scale infrastructure',
                    'details': 'Response time increase affects user experience'
                })
            
            elif alert['type'] == 'error_rate_increase':
                recommendations.append({
                    'priority': 'high',
                    'action': 'check_system_health',
                    'message': 'Investigate system errors and fix issues',
                    'details': 'High error rate indicates system problems'
                })
        
        # Trend-based recommendations
        if trends.get('accuracy', {}).get('direction') == 'decreasing':
            recommendations.append({
                'priority': 'medium',
                'action': 'retrain_model',
                'message': 'Consider retraining model with recent data',
                'details': 'Declining accuracy trend detected'
            })
        
        if trends.get('prediction_count', {}).get('direction') == 'increasing':
            recommendations.append({
                'priority': 'low',
                'action': 'scale_infrastructure',
                'message': 'Consider scaling infrastructure for increased load',
                'details': 'Prediction volume is increasing'
            })
        
        return recommendations
