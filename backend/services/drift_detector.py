import numpy as np
import pandas as pd
from scipy import stats
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class DriftDetector:
    """Advanced drift detection using multiple statistical methods"""
    
    def __init__(self):
        self.reference_data = {}
        self.scalers = {}
        self.pca_models = {}
        
    def detect_drift(self, monitoring_data, reference_window_days=30):
        """
        Comprehensive drift detection using multiple methods
        """
        try:
            if len(monitoring_data) < 100:
                return {'error': 'Insufficient data for drift analysis'}
            
            # Extract data from monitoring records
            current_data = []
            reference_data = []
            
            # Split data into reference and current windows
            cutoff_date = datetime.utcnow() - pd.Timedelta(days=reference_window_days)
            
            for record in monitoring_data:
                inputs = json.loads(record.inputs) if isinstance(record.inputs, str) else record.inputs
                
                if record.timestamp > cutoff_date:
                    current_data.extend(inputs)
                else:
                    reference_data.extend(inputs)
            
            if len(reference_data) < 50 or len(current_data) < 50:
                return {'error': 'Insufficient data in reference or current window'}
            
            # Convert to numpy arrays
            reference_array = np.array(reference_data)
            current_array = np.array(current_data)
            
            # Ensure 2D arrays
            if reference_array.ndim == 1:
                reference_array = reference_array.reshape(-1, 1)
            if current_array.ndim == 1:
                current_array = current_array.reshape(-1, 1)
            
            # Perform multiple drift detection methods
            drift_results = {
                'overall_drift_score': 0.0,
                'feature_drift': {},
                'methods': {},
                'timestamp': datetime.utcnow().isoformat(),
                'is_drift_detected': False
            }
            
            # 1. Population Stability Index (PSI)
            psi_results = self._calculate_psi(reference_array, current_array)
            drift_results['methods']['psi'] = psi_results
            
            # 2. Kolmogorov-Smirnov Test
            ks_results = self._calculate_ks_test(reference_array, current_array)
            drift_results['methods']['ks_test'] = ks_results
            
            # 3. Chi-Square Test (for categorical features)
            chi2_results = self._calculate_chi_square(reference_array, current_array)
            drift_results['methods']['chi_square'] = chi2_results
            
            # 4. Jensen-Shannon Divergence
            js_results = self._calculate_js_divergence(reference_array, current_array)
            drift_results['methods']['js_divergence'] = js_results
            
            # 5. Wasserstein Distance
            wasserstein_results = self._calculate_wasserstein_distance(reference_array, current_array)
            drift_results['methods']['wasserstein'] = wasserstein_results
            
            # Calculate overall drift score (weighted average)
            weights = {
                'psi': 0.25,
                'ks_test': 0.25,
                'chi_square': 0.15,
                'js_divergence': 0.20,
                'wasserstein': 0.15
            }
            
            overall_score = 0.0
            for method, weight in weights.items():
                if method in drift_results['methods']:
                    overall_score += drift_results['methods'][method]['score'] * weight
            
            drift_results['overall_drift_score'] = overall_score
            drift_results['is_drift_detected'] = overall_score > 0.2  # Threshold
            
            # Feature-level drift analysis
            drift_results['feature_drift'] = self._analyze_feature_drift(
                reference_array, current_array
            )
            
            return drift_results
            
        except Exception as e:
            return {'error': f'Drift detection failed: {str(e)}'}
    
    def _calculate_psi(self, reference, current, bins=10):
        """Calculate Population Stability Index"""
        try:
            psi_scores = []
            
            for i in range(reference.shape[1]):
                ref_col = reference[:, i]
                cur_col = current[:, i]
                
                # Create bins based on reference data
                _, bin_edges = np.histogram(ref_col, bins=bins)
                
                # Calculate distributions
                ref_hist, _ = np.histogram(ref_col, bins=bin_edges)
                cur_hist, _ = np.histogram(cur_col, bins=bin_edges)
                
                # Normalize to get percentages
                ref_pct = ref_hist / len(ref_col)
                cur_pct = cur_hist / len(cur_col)
                
                # Avoid division by zero
                ref_pct = np.where(ref_pct == 0, 0.0001, ref_pct)
                cur_pct = np.where(cur_pct == 0, 0.0001, cur_pct)
                
                # Calculate PSI
                psi = np.sum((cur_pct - ref_pct) * np.log(cur_pct / ref_pct))
                psi_scores.append(psi)
            
            avg_psi = np.mean(psi_scores)
            
            return {
                'score': float(avg_psi),
                'feature_scores': [float(score) for score in psi_scores],
                'interpretation': self._interpret_psi(avg_psi)
            }
            
        except Exception as e:
            return {'score': 0.0, 'error': str(e)}
    
    def _calculate_ks_test(self, reference, current):
        """Calculate Kolmogorov-Smirnov test statistics"""
        try:
            ks_scores = []
            p_values = []
            
            for i in range(reference.shape[1]):
                statistic, p_value = stats.ks_2samp(reference[:, i], current[:, i])
                ks_scores.append(statistic)
                p_values.append(p_value)
            
            avg_ks = np.mean(ks_scores)
            avg_p = np.mean(p_values)
            
            return {
                'score': float(avg_ks),
                'p_value': float(avg_p),
                'feature_scores': [float(score) for score in ks_scores],
                'significant_drift': avg_p < 0.05
            }
            
        except Exception as e:
            return {'score': 0.0, 'error': str(e)}
    
    def _calculate_chi_square(self, reference, current, bins=10):
        """Calculate Chi-Square test for categorical drift"""
        try:
            chi2_scores = []
            
            for i in range(reference.shape[1]):
                ref_col = reference[:, i]
                cur_col = current[:, i]
                
                # Create bins
                combined = np.concatenate([ref_col, cur_col])
                _, bin_edges = np.histogram(combined, bins=bins)
                
                # Get observed frequencies
                ref_obs, _ = np.histogram(ref_col, bins=bin_edges)
                cur_obs, _ = np.histogram(cur_col, bins=bin_edges)
                
                # Expected frequencies (proportional to sample sizes)
                total_ref = len(ref_col)
                total_cur = len(cur_col)
                total_combined = total_ref + total_cur
                
                expected_ref = (ref_obs + cur_obs) * (total_ref / total_combined)
                expected_cur = (ref_obs + cur_obs) * (total_cur / total_combined)
                
                # Avoid division by zero
                expected_ref = np.where(expected_ref == 0, 0.0001, expected_ref)
                expected_cur = np.where(expected_cur == 0, 0.0001, expected_cur)
                
                # Calculate chi-square
                chi2_ref = np.sum((ref_obs - expected_ref) ** 2 / expected_ref)
                chi2_cur = np.sum((cur_obs - expected_cur) ** 2 / expected_cur)
                chi2 = (chi2_ref + chi2_cur) / 2
                
                chi2_scores.append(chi2)
            
            avg_chi2 = np.mean(chi2_scores)
            
            return {
                'score': float(min(avg_chi2 / 10, 1.0)),  # Normalize to 0-1
                'raw_chi2': float(avg_chi2),
                'feature_scores': [float(score) for score in chi2_scores]
            }
            
        except Exception as e:
            return {'score': 0.0, 'error': str(e)}
    
    def _calculate_js_divergence(self, reference, current, bins=50):
        """Calculate Jensen-Shannon Divergence"""
        try:
            js_scores = []
            
            for i in range(reference.shape[1]):
                ref_col = reference[:, i]
                cur_col = current[:, i]
                
                # Create common bins
                combined = np.concatenate([ref_col, cur_col])
                _, bin_edges = np.histogram(combined, bins=bins)
                
                # Calculate probability distributions
                ref_hist, _ = np.histogram(ref_col, bins=bin_edges)
                cur_hist, _ = np.histogram(cur_col, bins=bin_edges)
                
                # Normalize
                ref_prob = ref_hist / np.sum(ref_hist)
                cur_prob = cur_hist / np.sum(cur_hist)
                
                # Avoid log(0)
                ref_prob = np.where(ref_prob == 0, 1e-10, ref_prob)
                cur_prob = np.where(cur_prob == 0, 1e-10, cur_prob)
                
                # Calculate JS divergence
                m = 0.5 * (ref_prob + cur_prob)
                js_div = 0.5 * stats.entropy(ref_prob, m) + 0.5 * stats.entropy(cur_prob, m)
                js_scores.append(js_div)
            
            avg_js = np.mean(js_scores)
            
            return {
                'score': float(avg_js),
                'feature_scores': [float(score) for score in js_scores]
            }
            
        except Exception as e:
            return {'score': 0.0, 'error': str(e)}
    
    def _calculate_wasserstein_distance(self, reference, current):
        """Calculate Wasserstein (Earth Mover's) Distance"""
        try:
            wasserstein_scores = []
            
            for i in range(reference.shape[1]):
                distance = stats.wasserstein_distance(reference[:, i], current[:, i])
                wasserstein_scores.append(distance)
            
            avg_wasserstein = np.mean(wasserstein_scores)
            
            # Normalize by standard deviation for interpretability
            ref_std = np.std(reference, axis=0)
            normalized_scores = [score / (std + 1e-10) for score, std in zip(wasserstein_scores, ref_std)]
            
            return {
                'score': float(np.mean(normalized_scores)),
                'raw_distance': float(avg_wasserstein),
                'feature_scores': [float(score) for score in normalized_scores]
            }
            
        except Exception as e:
            return {'score': 0.0, 'error': str(e)}
    
    def _analyze_feature_drift(self, reference, current):
        """Analyze drift at feature level"""
        try:
            feature_analysis = {}
            
            for i in range(reference.shape[1]):
                ref_feature = reference[:, i]
                cur_feature = current[:, i]
                
                # Statistical comparison
                ref_mean, ref_std = np.mean(ref_feature), np.std(ref_feature)
                cur_mean, cur_std = np.mean(cur_feature), np.std(cur_feature)
                
                # Calculate drift metrics
                mean_shift = abs(cur_mean - ref_mean) / (ref_std + 1e-10)
                std_ratio = cur_std / (ref_std + 1e-10)
                
                # KS test for this feature
                ks_stat, ks_p = stats.ks_2samp(ref_feature, cur_feature)
                
                feature_analysis[f'feature_{i}'] = {
                    'mean_shift': float(mean_shift),
                    'std_ratio': float(std_ratio),
                    'ks_statistic': float(ks_stat),
                    'ks_p_value': float(ks_p),
                    'drift_detected': ks_p < 0.05 or mean_shift > 2.0,
                    'reference_stats': {
                        'mean': float(ref_mean),
                        'std': float(ref_std),
                        'min': float(np.min(ref_feature)),
                        'max': float(np.max(ref_feature))
                    },
                    'current_stats': {
                        'mean': float(cur_mean),
                        'std': float(cur_std),
                        'min': float(np.min(cur_feature)),
                        'max': float(np.max(cur_feature))
                    }
                }
            
            return feature_analysis
            
        except Exception as e:
            return {'error': str(e)}
    
    def _interpret_psi(self, psi_value):
        """Interpret PSI score"""
        if psi_value < 0.1:
            return "No significant change"
        elif psi_value < 0.2:
            return "Minor change"
        elif psi_value < 0.5:
            return "Major change"
        else:
            return "Severe change - investigate immediately"
    
    def detect_concept_drift(self, predictions, actuals, window_size=100):
        """Detect concept drift using prediction accuracy over time"""
        try:
            if len(predictions) != len(actuals) or len(predictions) < window_size * 2:
                return {'error': 'Insufficient data for concept drift detection'}
            
            # Calculate accuracy in sliding windows
            accuracies = []
            for i in range(len(predictions) - window_size + 1):
                window_preds = predictions[i:i + window_size]
                window_actuals = actuals[i:i + window_size]
                accuracy = np.mean(np.array(window_preds) == np.array(window_actuals))
                accuracies.append(accuracy)
            
            # Detect significant drops in accuracy
            baseline_accuracy = np.mean(accuracies[:len(accuracies)//2])
            recent_accuracy = np.mean(accuracies[len(accuracies)//2:])
            
            accuracy_drop = baseline_accuracy - recent_accuracy
            drift_detected = accuracy_drop > 0.05  # 5% drop threshold
            
            return {
                'concept_drift_detected': drift_detected,
                'accuracy_drop': float(accuracy_drop),
                'baseline_accuracy': float(baseline_accuracy),
                'recent_accuracy': float(recent_accuracy),
                'accuracy_trend': accuracies
            }
            
        except Exception as e:
            return {'error': f'Concept drift detection failed: {str(e)}'}
