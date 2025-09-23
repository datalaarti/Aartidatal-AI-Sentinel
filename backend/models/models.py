from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

class Model(db.Model):
    __tablename__ = 'models'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    model_type = db.Column(db.String(50), nullable=False)
    version = db.Column(db.String(20), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    model_path = db.Column(db.String(255))
    metadata = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

class Dataset(db.Model):
    __tablename__ = 'datasets'
    
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    filepath = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.BigInteger)
    rows = db.Column(db.Integer)
    columns = db.Column(db.Integer)
    data_types = db.Column(db.Text)  # JSON string
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class ModelMonitoring(db.Model):
    __tablename__ = 'model_monitoring'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    predictions = db.Column(db.Text)  # JSON string
    inputs = db.Column(db.Text)  # JSON string
    actual_values = db.Column(db.Text)  # JSON string
    accuracy = db.Column(db.Float)
    precision = db.Column(db.Float)
    recall = db.Column(db.Float)
    f1_score = db.Column(db.Float)
    drift_score = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class DataDrift(db.Model):
    __tablename__ = 'data_drift'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    drift_score = db.Column(db.Float, nullable=False)
    feature_drift = db.Column(db.Text)  # JSON string
    drift_type = db.Column(db.String(50))  # 'concept', 'covariate', 'prior'
    detection_method = db.Column(db.String(50))  # 'psi', 'ks_test', 'chi_square'
    threshold = db.Column(db.Float)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class ModelExplanation(db.Model):
    __tablename__ = 'model_explanations'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    explanation_type = db.Column(db.String(50), nullable=False)  # 'shap', 'lime', 'integrated_gradients'
    explanation_data = db.Column(db.Text, nullable=False)  # JSON string
    instance_data = db.Column(db.Text)  # JSON string
    global_explanation = db.Column(db.Boolean, default=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class TrustScore(db.Model):
    __tablename__ = 'trust_scores'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    trust_score = db.Column(db.Float, nullable=False)
    confidence_score = db.Column(db.Float)
    reliability_score = db.Column(db.Float)
    explainability_score = db.Column(db.Float)
    fairness_score = db.Column(db.Float)
    robustness_score = db.Column(db.Float)
    components = db.Column(db.Text)  # JSON string with detailed breakdown
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class AutoMLPipeline(db.Model):
    __tablename__ = 'automl_pipelines'
    
    id = db.Column(db.Integer, primary_key=True)
    pipeline_id = db.Column(db.String(100), unique=True, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    dataset_path = db.Column(db.String(500), nullable=False)
    target_column = db.Column(db.String(100), nullable=False)
    problem_type = db.Column(db.String(50), nullable=False)  # 'classification', 'regression', 'clustering'
    status = db.Column(db.String(50), default='pending')  # 'pending', 'running', 'completed', 'failed'
    progress = db.Column(db.Integer, default=0)
    current_step = db.Column(db.String(100))
    best_model = db.Column(db.String(100))
    best_score = db.Column(db.Float)
    models_evaluated = db.Column(db.Text)  # JSON string
    feature_engineering = db.Column(db.Text)  # JSON string
    preprocessing_steps = db.Column(db.Text)  # JSON string
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)

class FairnessAnalysis(db.Model):
    __tablename__ = 'fairness_analysis'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    protected_attributes = db.Column(db.Text, nullable=False)  # JSON string
    fairness_metrics = db.Column(db.Text, nullable=False)  # JSON string
    demographic_parity = db.Column(db.Float)
    equalized_odds = db.Column(db.Float)
    calibration = db.Column(db.Float)
    individual_fairness = db.Column(db.Float)
    bias_detected = db.Column(db.Boolean, default=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class Alert(db.Model):
    __tablename__ = 'alerts'
    
    id = db.Column(db.Integer, primary_key=True)
    model_id = db.Column(db.Integer, db.ForeignKey('models.id'), nullable=False)
    alert_type = db.Column(db.String(50), nullable=False)  # 'drift', 'performance', 'fairness', 'anomaly'
    severity = db.Column(db.String(20), nullable=False)  # 'low', 'medium', 'high', 'critical'
    message = db.Column(db.Text, nullable=False)
    details = db.Column(db.Text)  # JSON string
    is_resolved = db.Column(db.Boolean, default=False)
    resolved_at = db.Column(db.DateTime)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
