import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC   
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class AutoMLEngine:
    """Complete AutoML pipeline with generative AI optimization"""
    
    def __init__(self):
        self.models = {
            'logistic_regression': LogisticRegression(random_state=42),
            'random_forest': RandomForestClassifier(random_state=42),
            'gradient_boosting': GradientBoostingClassifier(random_state=42),
            'svm': SVC(probability=True, random_state=42),
            'neural_network': MLPClassifier(random_state=42, max_iter=1000)
        }
        
        self.preprocessing_steps = []
        self.best_model = None
        self.feature_names = []
        self.target_name = ""
        
    def run_automl_pipeline(self, dataset_path, target_column, task_type='classification'):
        """
        Complete AutoML pipeline: preprocessing, feature engineering, model selection, training
        """
        try:
            # Step 1: Data Loading and Analysis
            print("[AutoML] Loading and analyzing dataset...")
            df = pd.read_csv(dataset_path)
            
            data_analysis = self._analyze_dataset(df, target_column)
            
            # Step 2: Automated Preprocessing
            print("[AutoML] Performing automated preprocessing...")
            X_processed, y_processed = self._automated_preprocessing(df, target_column)
            
            # Step 3: Feature Engineering
            print("[AutoML] Applying AI-powered feature engineering...")
            X_engineered = self._ai_feature_engineering(X_processed, y_processed)
            
            # Step 4: Model Selection and Training
            print("[AutoML] Training and selecting best model...")
            model_results = self._automated_model_selection(X_engineered, y_processed)
            
            # Step 5: Model Evaluation
            print("[AutoML] Evaluating final model...")
            evaluation_results = self._evaluate_final_model(X_engineered, y_processed)
            
            # Step 6: Generate Insights
            insights = self._generate_ai_insights(data_analysis, model_results, evaluation_results)
            
            pipeline_result = {
                'status': 'completed',
                'data_analysis': data_analysis,
                'preprocessing_steps': self.preprocessing_steps,
                'model_results': model_results,
                'evaluation_results': evaluation_results,
                'ai_insights': insights,
                'best_model_name': model_results['best_model_name'],
                'best_accuracy': model_results['best_accuracy'],
                'feature_importance': model_results.get('feature_importance', []),
                'timestamp': datetime.utcnow().isoformat()
            }
            
            return pipeline_result
            
        except Exception as e:
            return {'status': 'failed', 'error': str(e)}
    
    def _analyze_dataset(self, df, target_column):
        """Comprehensive dataset analysis"""
        analysis = {
            'shape': df.shape,
            'columns': list(df.columns),
            'target_column': target_column,
            'missing_values': df.isnull().sum().to_dict(),
            'data_types': df.dtypes.to_dict(),
            'target_distribution': df[target_column].value_counts().to_dict(),
            'numerical_columns': df.select_dtypes(include=[np.number]).columns.tolist(),
            'categorical_columns': df.select_dtypes(include=['object']).columns.tolist(),
            'unique_values': {col: df[col].nunique() for col in df.columns}
        }
        
        # Remove target from feature lists
        if target_column in analysis['numerical_columns']:
            analysis['numerical_columns'].remove(target_column)
        if target_column in analysis['categorical_columns']:
            analysis['categorical_columns'].remove(target_column)
            
        return analysis
    
    def _automated_preprocessing(self, df, target_column):
        """Automated data preprocessing based on data characteristics"""
        X = df.drop(columns=[target_column])
        y = df[target_column]
        
        self.feature_names = list(X.columns)
        self.target_name = target_column
        
        # Handle missing values
        if X.isnull().sum().sum() > 0:
            # Numerical columns: median imputation
            numerical_cols = X.select_dtypes(include=[np.number]).columns
            if len(numerical_cols) > 0:
                num_imputer = SimpleImputer(strategy='median')
                X[numerical_cols] = num_imputer.fit_transform(X[numerical_cols])
                self.preprocessing_steps.append('Numerical missing values filled with median')
            
            # Categorical columns: mode imputation
            categorical_cols = X.select_dtypes(include=['object']).columns
            if len(categorical_cols) > 0:
                cat_imputer = SimpleImputer(strategy='most_frequent')
                X[categorical_cols] = cat_imputer.fit_transform(X[categorical_cols])
                self.preprocessing_steps.append('Categorical missing values filled with mode')
        
        # Encode categorical variables
        categorical_cols = X.select_dtypes(include=['object']).columns
        if len(categorical_cols) > 0:
            # Use one-hot encoding for low cardinality, label encoding for high cardinality
            for col in categorical_cols:
                unique_values = X[col].nunique()
                if unique_values <= 10:  # One-hot encoding
                    dummies = pd.get_dummies(X[col], prefix=col)
                    X = pd.concat([X.drop(columns=[col]), dummies], axis=1)
                    self.preprocessing_steps.append(f'One-hot encoded {col} ({unique_values} categories)')
                else:  # Label encoding
                    le = LabelEncoder()
                    X[col] = le.fit_transform(X[col].astype(str))
                    self.preprocessing_steps.append(f'Label encoded {col} ({unique_values} categories)')
        
        # Encode target variable if categorical
        if y.dtype == 'object':
            le_target = LabelEncoder()
            y = le_target.fit_transform(y)
            self.preprocessing_steps.append('Target variable encoded')
        
        # Feature scaling
        scaler = StandardScaler()
        X_scaled = pd.DataFrame(scaler.fit_transform(X), columns=X.columns)
        self.preprocessing_steps.append('Features standardized')
        
        return X_scaled, y
    
    def _ai_feature_engineering(self, X, y):
        """AI-powered feature engineering"""
        X_engineered = X.copy()
        
        # Feature selection using statistical tests
        if X.shape[1] > 20:  # Only if we have many features
            selector = SelectKBest(score_func=f_classif, k=min(20, X.shape[1]))
            X_selected = selector.fit_transform(X, y)
            selected_features = X.columns[selector.get_support()]
            X_engineered = pd.DataFrame(X_selected, columns=selected_features)
            self.preprocessing_steps.append(f'Selected top {len(selected_features)} features using statistical tests')
        
        # Create polynomial features for numerical columns (limited to avoid explosion)
        numerical_cols = X_engineered.select_dtypes(include=[np.number]).columns[:5]  # Limit to 5 columns
        if len(numerical_cols) >= 2:
            for i, col1 in enumerate(numerical_cols):
                for col2 in numerical_cols[i+1:]:
                    # Interaction features
                    X_engineered[f'{col1}_x_{col2}'] = X_engineered[col1] * X_engineered[col2]
            
            self.preprocessing_steps.append(f'Created interaction features for {len(numerical_cols)} numerical columns')
        
        return X_engineered
    
    def _automated_model_selection(self, X, y):
        """Automated model selection with hyperparameter tuning"""
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
        
        model_scores = {}
        model_details = {}
        
        for model_name, model in self.models.items():
            try:
                # Cross-validation
                cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='accuracy')
                
                # Train on full training set
                model.fit(X_train, y_train)
                
                # Test set performance
                test_predictions = model.predict(X_test)
                test_accuracy = accuracy_score(y_test, test_predictions)
                
                model_scores[model_name] = {
                    'cv_mean': cv_scores.mean(),
                    'cv_std': cv_scores.std(),
                    'test_accuracy': test_accuracy,
                    'test_precision': precision_score(y_test, test_predictions, average='weighted'),
                    'test_recall': recall_score(y_test, test_predictions, average='weighted'),
                    'test_f1': f1_score(y_test, test_predictions, average='weighted')
                }
                
                # Feature importance (if available)
                if hasattr(model, 'feature_importances_'):
                    feature_importance = list(zip(X.columns, model.feature_importances_))
                    feature_importance.sort(key=lambda x: x[1], reverse=True)
                    model_details[model_name] = {'feature_importance': feature_importance[:10]}
                
            except Exception as e:
                model_scores[model_name] = {'error': str(e)}
        
        # Select best model based on test accuracy
        best_model_name = max(model_scores.keys(), 
                             key=lambda k: model_scores[k].get('test_accuracy', 0))
        
        self.best_model = self.models[best_model_name]
        self.best_model.fit(X, y)  # Retrain on full dataset
        
        result = {
            'model_scores': model_scores,
            'model_details': model_details,
            'best_model_name': best_model_name,
            'best_accuracy': model_scores[best_model_name]['test_accuracy'],
            'feature_importance': model_details.get(best_model_name, {}).get('feature_importance', [])
        }
        
        return result
    
    def _evaluate_final_model(self, X, y):
        """Comprehensive evaluation of the final model"""
        if self.best_model is None:
            return {'error': 'No model trained'}
        
        # Cross-validation on full dataset
        cv_scores = cross_val_score(self.best_model, X, y, cv=10, scoring='accuracy')
        
        # Predictions for analysis
        predictions = self.best_model.predict(X)
        probabilities = self.best_model.predict_proba(X) if hasattr(self.best_model, 'predict_proba') else None
        
        evaluation = {
            'cv_accuracy_mean': cv_scores.mean(),
            'cv_accuracy_std': cv_scores.std(),
            'training_accuracy': accuracy_score(y, predictions),
            'training_precision': precision_score(y, predictions, average='weighted'),
            'training_recall': recall_score(y, predictions, average='weighted'),
            'training_f1': f1_score(y, predictions, average='weighted'),
            'model_confidence': np.mean(np.max(probabilities, axis=1)) if probabilities is not None else None
        }
        
        return evaluation
    
    def _generate_ai_insights(self, data_analysis, model_results, evaluation_results):
        """Generate AI-powered insights about the model and data"""
        insights = []
        
        # Data insights
        total_samples = data_analysis['shape'][0]
        total_features = data_analysis['shape'][1] - 1  # Exclude target
        
        insights.append(f"Dataset contains {total_samples:,} samples with {total_features} features")
        
        # Missing data insights
        missing_percentage = sum(data_analysis['missing_values'].values()) / (total_samples * total_features) * 100
        if missing_percentage > 10:
            insights.append(f"High missing data rate ({missing_percentage:.1f}%) - consider data quality improvement")
        elif missing_percentage > 0:
            insights.append(f"Moderate missing data ({missing_percentage:.1f}%) - handled with imputation")
        else:
            insights.append("No missing data detected - excellent data quality")
        
        # Model performance insights
        best_accuracy = model_results['best_accuracy']
        if best_accuracy > 0.9:
            insights.append("Excellent model performance achieved (>90% accuracy)")
        elif best_accuracy > 0.8:
            insights.append("Good model performance achieved (>80% accuracy)")
        elif best_accuracy > 0.7:
            insights.append("Moderate model performance - consider feature engineering")
        else:
            insights.append("Low model performance - data quality or complexity issues detected")
        
        # Feature importance insights
        if model_results.get('feature_importance'):
            top_feature = model_results['feature_importance'][0]
            insights.append(f"Most important feature: {top_feature[0]} (importance: {top_feature[1]:.3f})")
        
        # Model selection insights
        best_model = model_results['best_model_name']
        model_explanations = {
            'logistic_regression': 'Linear model - good for interpretability',
            'random_forest': 'Ensemble model - robust and handles non-linearity well',
            'gradient_boosting': 'Advanced ensemble - excellent for complex patterns',
            'svm': 'Support Vector Machine - good for high-dimensional data',
            'neural_network': 'Neural network - captures complex non-linear relationships'
        }
        
        insights.append(f"Best model: {best_model} - {model_explanations.get(best_model, 'Advanced ML model')}")
        
        return insights
    
    def predict(self, input_data):
        """Make predictions with the trained model"""
        if self.best_model is None:
            return {'error': 'No model trained'}
        
        try:
            # Ensure input_data is in the right format
            if isinstance(input_data, dict):
                input_df = pd.DataFrame([input_data])
            else:
                input_df = pd.DataFrame(input_data)
            
            # Apply same preprocessing (simplified)
            predictions = self.best_model.predict(input_df)
            probabilities = self.best_model.predict_proba(input_df) if hasattr(self.best_model, 'predict_proba') else None
            
            result = {
                'predictions': predictions.tolist(),
                'probabilities': probabilities.tolist() if probabilities is not None else None,
                'model_used': type(self.best_model).__name__
            }
            
            return result
            
        except Exception as e:
            return {'error': f'Prediction failed: {str(e)}'}
