-- AI Sentinel Database Schema
-- PostgreSQL Database Schema for ML Lifecycle Observability Platform

-- Create database (run this separately if needed)
-- CREATE DATABASE ai_sentinel;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(20) DEFAULT 'user',
    last_login TIMESTAMP,
    email_verified BOOLEAN DEFAULT FALSE
);

-- Models table
CREATE TABLE IF NOT EXISTS models (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    model_type VARCHAR(50) NOT NULL,
    version VARCHAR(20) NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    model_path VARCHAR(255),
    metadata TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    deployment_status VARCHAR(20) DEFAULT 'inactive',
    performance_baseline JSONB
);

-- Datasets table
CREATE TABLE IF NOT EXISTS datasets (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    filepath VARCHAR(500) NOT NULL,
    file_size BIGINT,
    rows INTEGER,
    columns INTEGER,
    data_types TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    checksum VARCHAR(64),
    status VARCHAR(20) DEFAULT 'uploaded'
);

-- Model monitoring table
CREATE TABLE IF NOT EXISTS model_monitoring (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    predictions TEXT,
    inputs TEXT,
    actual_values TEXT,
    accuracy FLOAT,
    precision_score FLOAT,
    recall FLOAT,
    f1_score FLOAT,
    drift_score FLOAT,
    confidence_scores TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    batch_id VARCHAR(100),
    environment VARCHAR(20) DEFAULT 'production'
);

-- Data drift table
CREATE TABLE IF NOT EXISTS data_drift (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    drift_score FLOAT NOT NULL,
    feature_drift TEXT,
    drift_type VARCHAR(50),
    detection_method VARCHAR(50),
    threshold_value FLOAT,
    is_drift_detected BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reference_period_start TIMESTAMP,
    reference_period_end TIMESTAMP
);

-- Model explanations table
CREATE TABLE IF NOT EXISTS model_explanations (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    explanation_type VARCHAR(50) NOT NULL,
    explanation_data TEXT NOT NULL,
    instance_data TEXT,
    global_explanation BOOLEAN DEFAULT FALSE,
    feature_importance TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    explanation_version VARCHAR(10) DEFAULT '1.0'
);

-- Trust scores table
CREATE TABLE IF NOT EXISTS trust_scores (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    trust_score FLOAT NOT NULL,
    confidence_score FLOAT,
    reliability_score FLOAT,
    explainability_score FLOAT,
    fairness_score FLOAT,
    robustness_score FLOAT,
    components TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    calculation_method VARCHAR(50) DEFAULT 'weighted_average'
);

-- AutoML pipelines table
CREATE TABLE IF NOT EXISTS automl_pipelines (
    id SERIAL PRIMARY KEY,
    pipeline_id VARCHAR(100) UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    dataset_path VARCHAR(500) NOT NULL,
    target_column VARCHAR(100) NOT NULL,
    problem_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    progress INTEGER DEFAULT 0,
    current_step VARCHAR(100),
    best_model VARCHAR(100),
    best_score FLOAT,
    models_evaluated TEXT,
    feature_engineering TEXT,
    preprocessing_steps TEXT,
    hyperparameters TEXT,
    cross_validation_scores TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT
);

-- Fairness analysis table
CREATE TABLE IF NOT EXISTS fairness_analysis (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    protected_attributes TEXT NOT NULL,
    fairness_metrics TEXT NOT NULL,
    demographic_parity FLOAT,
    equalized_odds FLOAT,
    calibration FLOAT,
    individual_fairness FLOAT,
    bias_detected BOOLEAN DEFAULT FALSE,
    mitigation_suggestions TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    details TEXT,
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP,
    resolved_by INTEGER REFERENCES users(id),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notification_sent BOOLEAN DEFAULT FALSE
);

-- Model deployments table
CREATE TABLE IF NOT EXISTS model_deployments (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    deployment_name VARCHAR(100) NOT NULL,
    endpoint_url VARCHAR(255),
    deployment_type VARCHAR(50) DEFAULT 'api',
    status VARCHAR(20) DEFAULT 'pending',
    environment VARCHAR(20) DEFAULT 'staging',
    resource_allocation JSONB,
    health_check_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deployed_at TIMESTAMP,
    last_health_check TIMESTAMP
);

-- Feature store table
CREATE TABLE IF NOT EXISTS feature_store (
    id SERIAL PRIMARY KEY,
    feature_name VARCHAR(100) NOT NULL,
    feature_type VARCHAR(50) NOT NULL,
    description TEXT,
    data_source VARCHAR(100),
    transformation_logic TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    feature_group VARCHAR(100)
);

-- Experiment tracking table
CREATE TABLE IF NOT EXISTS experiments (
    id SERIAL PRIMARY KEY,
    experiment_name VARCHAR(100) NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    parameters JSONB,
    metrics JSONB,
    artifacts TEXT,
    status VARCHAR(20) DEFAULT 'running',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    tags TEXT,
    notes TEXT
);

-- Model versions table
CREATE TABLE IF NOT EXISTS model_versions (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES models(id) ON DELETE CASCADE,
    version_number VARCHAR(20) NOT NULL,
    model_artifact_path VARCHAR(500),
    performance_metrics JSONB,
    training_data_hash VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_production BOOLEAN DEFAULT FALSE,
    changelog TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_model_monitoring_model_id ON model_monitoring(model_id);
CREATE INDEX IF NOT EXISTS idx_model_monitoring_timestamp ON model_monitoring(timestamp);
CREATE INDEX IF NOT EXISTS idx_data_drift_model_id ON data_drift(model_id);
CREATE INDEX IF NOT EXISTS idx_data_drift_timestamp ON data_drift(timestamp);
CREATE INDEX IF NOT EXISTS idx_trust_scores_model_id ON trust_scores(model_id);
CREATE INDEX IF NOT EXISTS idx_trust_scores_timestamp ON trust_scores(timestamp);
CREATE INDEX IF NOT EXISTS idx_automl_pipelines_user_id ON automl_pipelines(user_id);
CREATE INDEX IF NOT EXISTS idx_automl_pipelines_status ON automl_pipelines(status);
CREATE INDEX IF NOT EXISTS idx_alerts_model_id ON alerts(model_id);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON alerts(is_resolved);
CREATE INDEX IF NOT EXISTS idx_experiments_user_id ON experiments(user_id);
CREATE INDEX IF NOT EXISTS idx_model_versions_model_id ON model_versions(model_id);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_models_updated_at BEFORE UPDATE ON models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password should be hashed in production)
INSERT INTO users (email, password_hash, name, role, is_active, email_verified) 
VALUES ('admin@aisentinel.com', 'hashed_password_here', 'AI Sentinel Admin', 'admin', TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

-- Insert sample model types for reference
INSERT INTO models (name, model_type, version, user_id, metadata, deployment_status) 
VALUES 
    ('Customer Churn Predictor', 'classification', '1.0', 1, '{"algorithm": "xgboost", "features": 25}', 'active'),
    ('Fraud Detection Model', 'classification', '2.1', 1, '{"algorithm": "random_forest", "features": 18}', 'active'),
    ('Sales Forecasting Model', 'regression', '1.5', 1, '{"algorithm": "lstm", "features": 12}', 'inactive')
ON CONFLICT DO NOTHING;

-- Create views for common queries
CREATE OR REPLACE VIEW model_health_summary AS
SELECT 
    m.id,
    m.name,
    m.model_type,
    m.deployment_status,
    AVG(mm.accuracy) as avg_accuracy,
    AVG(mm.drift_score) as avg_drift_score,
    AVG(ts.trust_score) as avg_trust_score,
    COUNT(a.id) as active_alerts,
    MAX(mm.timestamp) as last_monitored
FROM models m
LEFT JOIN model_monitoring mm ON m.id = mm.model_id
LEFT JOIN trust_scores ts ON m.id = ts.model_id
LEFT JOIN alerts a ON m.id = a.model_id AND a.is_resolved = FALSE
WHERE m.is_active = TRUE
GROUP BY m.id, m.name, m.model_type, m.deployment_status;

CREATE OR REPLACE VIEW drift_alerts_summary AS
SELECT 
    m.name as model_name,
    dd.drift_score,
    dd.drift_type,
    dd.detection_method,
    dd.is_drift_detected,
    dd.timestamp
FROM data_drift dd
JOIN models m ON dd.model_id = m.id
WHERE dd.is_drift_detected = TRUE
ORDER BY dd.timestamp DESC;

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ai_sentinel_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ai_sentinel_user;
