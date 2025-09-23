#!/usr/bin/env python3
"""
Database seeding script for AI Sentinel
Populates the database with sample data for development and testing
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app import app, db
from backend.models.models import *
from datetime import datetime, timedelta
import json
import random
import numpy as np
from werkzeug.security import generate_password_hash

def seed_database():
    """Seed the database with sample data"""
    
    with app.app_context():
        # Create all tables
        db.create_all()
        
        print("🌱 Seeding AI Sentinel database...")
        
        # Create sample users
        users_data = [
            {
                'email': 'admin@aisentinel.com',
                'password_hash': generate_password_hash('admin123'),
                'name': 'AI Sentinel Admin',
                'is_active': True
            },
            {
                'email': 'data.scientist@company.com',
                'password_hash': generate_password_hash('password123'),
                'name': 'Dr. Sarah Chen',
                'is_active': True
            },
            {
                'email': 'ml.engineer@company.com',
                'password_hash': generate_password_hash('password123'),
                'name': 'Alex Rodriguez',
                'is_active': True
            }
        ]
        
        for user_data in users_data:
            existing_user = User.query.filter_by(email=user_data['email']).first()
            if not existing_user:
                user = User(**user_data)
                db.session.add(user)
        
        db.session.commit()
        print("✅ Created sample users")
        
        # Create sample models
        models_data = [
            {
                'name': 'Customer Churn Predictor',
                'model_type': 'classification',
                'version': '1.2.0',
                'user_id': 1,
                'metadata': json.dumps({
                    'algorithm': 'XGBoost',
                    'features': 25,
                    'training_data_size': 50000,
                    'accuracy': 0.94
                }),
                'is_active': True
            },
            {
                'name': 'Fraud Detection System',
                'model_type': 'classification',
                'version': '2.1.0',
                'user_id': 2,
                'metadata': json.dumps({
                    'algorithm': 'Random Forest',
                    'features': 18,
                    'training_data_size': 100000,
                    'accuracy': 0.97
                }),
                'is_active': True
            },
            {
                'name': 'Sales Forecasting Model',
                'model_type': 'regression',
                'version': '1.5.0',
                'user_id': 2,
                'metadata': json.dumps({
                    'algorithm': 'LSTM',
                    'features': 12,
                    'training_data_size': 25000,
                    'rmse': 0.15
                }),
                'is_active': True
            },
            {
                'name': 'Recommendation Engine',
                'model_type': 'collaborative_filtering',
                'version': '3.0.0',
                'user_id': 3,
                'metadata': json.dumps({
                    'algorithm': 'Matrix Factorization',
                    'features': 50,
                    'training_data_size': 1000000,
                    'ndcg': 0.85
                }),
                'is_active': True
            }
        ]
        
        for model_data in models_data:
            existing_model = Model.query.filter_by(
                name=model_data['name'], 
                version=model_data['version']
            ).first()
            if not existing_model:
                model = Model(**model_data)
                db.session.add(model)
        
        db.session.commit()
        print("✅ Created sample models")
        
        # Create sample datasets
        datasets_data = [
            {
                'filename': 'customer_data.csv',
                'filepath': '/data/customer_data.csv',
                'file_size': 5242880,  # 5MB
                'rows': 50000,
                'columns': 25,
                'data_types': json.dumps({
                    'customer_id': 'int64',
                    'age': 'int64',
                    'income': 'float64',
                    'churn': 'bool'
                }),
                'user_id': 1
            },
            {
                'filename': 'transaction_logs.json',
                'filepath': '/data/transaction_logs.json',
                'file_size': 10485760,  # 10MB
                'rows': 100000,
                'columns': 18,
                'data_types': json.dumps({
                    'transaction_id': 'str',
                    'amount': 'float64',
                    'is_fraud': 'bool'
                }),
                'user_id': 2
            }
        ]
        
        for dataset_data in datasets_data:
            existing_dataset = Dataset.query.filter_by(
                filename=dataset_data['filename']
            ).first()
            if not existing_dataset:
                dataset = Dataset(**dataset_data)
                db.session.add(dataset)
        
        db.session.commit()
        print("✅ Created sample datasets")
        
        # Create sample monitoring data
        models = Model.query.all()
        for model in models:
            for i in range(30):  # 30 days of data
                timestamp = datetime.utcnow() - timedelta(days=i)
                
                # Generate realistic monitoring data
                base_accuracy = 0.94 if model.model_type == 'classification' else None
                accuracy_noise = random.uniform(-0.05, 0.05)
                accuracy = base_accuracy + accuracy_noise if base_accuracy else None
                
                monitoring_record = ModelMonitoring(
                    model_id=model.id,
                    predictions=json.dumps([random.randint(0, 1) for _ in range(100)]),
                    inputs=json.dumps([[random.random() for _ in range(10)] for _ in range(100)]),
                    accuracy=max(0, min(1, accuracy)) if accuracy else None,
                    precision=max(0, min(1, accuracy + random.uniform(-0.02, 0.02))) if accuracy else None,
                    recall=max(0, min(1, accuracy + random.uniform(-0.02, 0.02))) if accuracy else None,
                    f1_score=max(0, min(1, accuracy + random.uniform(-0.01, 0.01))) if accuracy else None,
                    drift_score=max(0, random.uniform(0, 0.3)),
                    timestamp=timestamp
                )
                db.session.add(monitoring_record)
        
        db.session.commit()
        print("✅ Created sample monitoring data")
        
        # Create sample drift detection records
        for model in models:
            for i in range(10):  # 10 drift detection records
                timestamp = datetime.utcnow() - timedelta(days=i*3)
                
                drift_record = DataDrift(
                    model_id=model.id,
                    drift_score=random.uniform(0, 0.5),
                    feature_drift=json.dumps({
                        f'feature_{j}': random.uniform(0, 0.3) for j in range(5)
                    }),
                    drift_type=random.choice(['covariate', 'concept', 'prior']),
                    detection_method=random.choice(['psi', 'ks_test', 'chi_square']),
                    threshold=0.2,
                    timestamp=timestamp
                )
                db.session.add(drift_record)
        
        db.session.commit()
        print("✅ Created sample drift detection data")
        
        # Create sample trust scores
        for model in models:
            for i in range(20):  # 20 trust score records
                timestamp = datetime.utcnow() - timedelta(days=i)
                
                trust_record = TrustScore(
                    model_id=model.id,
                    trust_score=random.uniform(0.7, 0.95),
                    confidence_score=random.uniform(0.8, 0.98),
                    reliability_score=random.uniform(0.75, 0.92),
                    explainability_score=random.uniform(0.6, 0.9),
                    fairness_score=random.uniform(0.8, 0.95),
                    robustness_score=random.uniform(0.7, 0.88),
                    components=json.dumps({
                        'accuracy_weight': 0.3,
                        'explainability_weight': 0.2,
                        'fairness_weight': 0.25,
                        'robustness_weight': 0.25
                    }),
                    timestamp=timestamp
                )
                db.session.add(trust_record)
        
        db.session.commit()
        print("✅ Created sample trust scores")
        
        # Create sample AutoML pipelines
        automl_data = [
            {
                'pipeline_id': 'automl_001',
                'user_id': 1,
                'dataset_path': '/data/customer_data.csv',
                'target_column': 'churn',
                'problem_type': 'classification',
                'status': 'completed',
                'progress': 100,
                'best_model': 'XGBoost',
                'best_score': 0.94,
                'models_evaluated': json.dumps([
                    {'name': 'Random Forest', 'score': 0.91},
                    {'name': 'XGBoost', 'score': 0.94},
                    {'name': 'Neural Network', 'score': 0.92}
                ]),
                'completed_at': datetime.utcnow() - timedelta(hours=2)
            },
            {
                'pipeline_id': 'automl_002',
                'user_id': 2,
                'dataset_path': '/data/sales_data.csv',
                'target_column': 'revenue',
                'problem_type': 'regression',
                'status': 'running',
                'progress': 65,
                'current_step': 'Model Training'
            }
        ]
        
        for pipeline_data in automl_data:
            existing_pipeline = AutoMLPipeline.query.filter_by(
                pipeline_id=pipeline_data['pipeline_id']
            ).first()
            if not existing_pipeline:
                pipeline = AutoMLPipeline(**pipeline_data)
                db.session.add(pipeline)
        
        db.session.commit()
        print("✅ Created sample AutoML pipelines")
        
        # Create sample alerts
        alert_types = ['drift', 'performance', 'fairness', 'anomaly']
        severities = ['low', 'medium', 'high', 'critical']
        
        for model in models:
            for i in range(5):  # 5 alerts per model
                alert = Alert(
                    model_id=model.id,
                    alert_type=random.choice(alert_types),
                    severity=random.choice(severities),
                    message=f"Alert for {model.name}: {random.choice(['Performance degradation detected', 'Data drift identified', 'Fairness violation found', 'Anomaly in predictions'])}",
                    details=json.dumps({
                        'threshold': 0.8,
                        'current_value': random.uniform(0.5, 0.79),
                        'recommendation': 'Consider retraining the model'
                    }),
                    is_resolved=random.choice([True, False]),
                    timestamp=datetime.utcnow() - timedelta(days=random.randint(0, 30))
                )
                db.session.add(alert)
        
        db.session.commit()
        print("✅ Created sample alerts")
        
        print("🎉 Database seeding completed successfully!")
        print(f"📊 Created:")
        print(f"   - {User.query.count()} users")
        print(f"   - {Model.query.count()} models")
        print(f"   - {Dataset.query.count()} datasets")
        print(f"   - {ModelMonitoring.query.count()} monitoring records")
        print(f"   - {DataDrift.query.count()} drift detection records")
        print(f"   - {TrustScore.query.count()} trust scores")
        print(f"   - {AutoMLPipeline.query.count()} AutoML pipelines")
        print(f"   - {Alert.query.count()} alerts")

if __name__ == '__main__':
    seed_database()
