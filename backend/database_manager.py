#!/usr/bin/env python3
"""
Database management utilities for AI Sentinel
Handles database initialization, migrations, and maintenance
"""

import os
import sys
import subprocess
from datetime import datetime
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

class DatabaseManager:
    def __init__(self, database_url=None):
        self.database_url = database_url or os.getenv('DATABASE_URL', 'postgresql://localhost/ai_sentinel')
        self.engine = None
        
    def create_database(self, db_name='ai_sentinel'):
        """Create the database if it doesn't exist"""
        try:
            # Parse the database URL to get connection parameters
            from urllib.parse import urlparse
            parsed = urlparse(self.database_url)
            
            # Connect to PostgreSQL server (not specific database)
            conn = psycopg2.connect(
                host=parsed.hostname,
                port=parsed.port or 5432,
                user=parsed.username,
                password=parsed.password,
                database='postgres'  # Connect to default postgres database
            )
            conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
            
            cursor = conn.cursor()
            
            # Check if database exists
            cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (db_name,))
            exists = cursor.fetchone()
            
            if not exists:
                cursor.execute(f'CREATE DATABASE "{db_name}"')
                print(f"✅ Created database: {db_name}")
            else:
                print(f"📋 Database {db_name} already exists")
                
            cursor.close()
            conn.close()
            
        except Exception as e:
            print(f"❌ Error creating database: {e}")
            return False
            
        return True
    
    def initialize_schema(self):
        """Initialize database schema from SQL file"""
        try:
            self.engine = create_engine(self.database_url)
            
            # Read and execute schema file
            schema_file = os.path.join(os.path.dirname(__file__), 'scripts', 'create_database_schema.sql')
            
            if not os.path.exists(schema_file):
                print(f"❌ Schema file not found: {schema_file}")
                return False
                
            with open(schema_file, 'r') as f:
                schema_sql = f.read()
            
            # Split by semicolon and execute each statement
            statements = [stmt.strip() for stmt in schema_sql.split(';') if stmt.strip()]
            
            with self.engine.connect() as conn:
                for statement in statements:
                    if statement:
                        try:
                            conn.execute(text(statement))
                            conn.commit()
                        except Exception as e:
                            print(f"⚠️  Warning executing statement: {e}")
                            continue
            
            print("✅ Database schema initialized successfully")
            return True
            
        except Exception as e:
            print(f"❌ Error initializing schema: {e}")
            return False
    
    def seed_data(self):
        """Seed database with sample data"""
        try:
            # Run the seeding script
            seed_script = os.path.join(os.path.dirname(__file__), 'scripts', 'seed_database.py')
            
            if not os.path.exists(seed_script):
                print(f"❌ Seed script not found: {seed_script}")
                return False
            
            result = subprocess.run([sys.executable, seed_script], 
                                  capture_output=True, text=True)
            
            if result.returncode == 0:
                print("✅ Database seeded successfully")
                print(result.stdout)
                return True
            else:
                print(f"❌ Error seeding database: {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ Error running seed script: {e}")
            return False
    
    def backup_database(self, backup_path=None):
        """Create database backup"""
        try:
            if not backup_path:
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                backup_path = f"backup_ai_sentinel_{timestamp}.sql"
            
            # Parse database URL
            from urllib.parse import urlparse
            parsed = urlparse(self.database_url)
            
            # Use pg_dump to create backup
            cmd = [
                'pg_dump',
                '-h', parsed.hostname or 'localhost',
                '-p', str(parsed.port or 5432),
                '-U', parsed.username or 'postgres',
                '-d', parsed.path.lstrip('/'),
                '-f', backup_path,
                '--verbose'
            ]
            
            # Set password environment variable
            env = os.environ.copy()
            if parsed.password:
                env['PGPASSWORD'] = parsed.password
            
            result = subprocess.run(cmd, env=env, capture_output=True, text=True)
            
            if result.returncode == 0:
                print(f"✅ Database backup created: {backup_path}")
                return backup_path
            else:
                print(f"❌ Error creating backup: {result.stderr}")
                return None
                
        except Exception as e:
            print(f"❌ Error creating backup: {e}")
            return None
    
    def restore_database(self, backup_path):
        """Restore database from backup"""
        try:
            if not os.path.exists(backup_path):
                print(f"❌ Backup file not found: {backup_path}")
                return False
            
            # Parse database URL
            from urllib.parse import urlparse
            parsed = urlparse(self.database_url)
            
            # Use psql to restore backup
            cmd = [
                'psql',
                '-h', parsed.hostname or 'localhost',
                '-p', str(parsed.port or 5432),
                '-U', parsed.username or 'postgres',
                '-d', parsed.path.lstrip('/'),
                '-f', backup_path,
                '--verbose'
            ]
            
            # Set password environment variable
            env = os.environ.copy()
            if parsed.password:
                env['PGPASSWORD'] = parsed.password
            
            result = subprocess.run(cmd, env=env, capture_output=True, text=True)
            
            if result.returncode == 0:
                print(f"✅ Database restored from: {backup_path}")
                return True
            else:
                print(f"❌ Error restoring database: {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ Error restoring database: {e}")
            return False
    
    def check_connection(self):
        """Check database connection"""
        try:
            self.engine = create_engine(self.database_url)
            with self.engine.connect() as conn:
                result = conn.execute(text("SELECT 1"))
                result.fetchone()
            print("✅ Database connection successful")
            return True
        except Exception as e:
            print(f"❌ Database connection failed: {e}")
            return False
    
    def get_database_info(self):
        """Get database information"""
        try:
            self.engine = create_engine(self.database_url)
            with self.engine.connect() as conn:
                # Get database size
                size_result = conn.execute(text("""
                    SELECT pg_size_pretty(pg_database_size(current_database())) as size
                """))
                db_size = size_result.fetchone()[0]
                
                # Get table count
                table_result = conn.execute(text("""
                    SELECT COUNT(*) FROM information_schema.tables 
                    WHERE table_schema = 'public'
                """))
                table_count = table_result.fetchone()[0]
                
                # Get total records across all tables
                record_result = conn.execute(text("""
                    SELECT 
                        schemaname,
                        tablename,
                        n_tup_ins - n_tup_del as row_count
                    FROM pg_stat_user_tables
                    ORDER BY row_count DESC
                """))
                table_stats = record_result.fetchall()
                
                print(f"📊 Database Information:")
                print(f"   Size: {db_size}")
                print(f"   Tables: {table_count}")
                print(f"   Table Statistics:")
                for stat in table_stats:
                    print(f"     {stat[1]}: {stat[2]:,} rows")
                
                return {
                    'size': db_size,
                    'table_count': table_count,
                    'table_stats': table_stats
                }
                
        except Exception as e:
            print(f"❌ Error getting database info: {e}")
            return None

def main():
    """Main CLI interface for database management"""
    import argparse
    
    parser = argparse.ArgumentParser(description='AI Sentinel Database Manager')
    parser.add_argument('command', choices=[
        'create', 'init', 'seed', 'backup', 'restore', 'check', 'info', 'setup'
    ], help='Database management command')
    parser.add_argument('--backup-path', help='Path for backup file')
    parser.add_argument('--database-url', help='Database URL override')
    
    args = parser.parse_args()
    
    db_manager = DatabaseManager(args.database_url)
    
    if args.command == 'create':
        db_manager.create_database()
    elif args.command == 'init':
        db_manager.initialize_schema()
    elif args.command == 'seed':
        db_manager.seed_data()
    elif args.command == 'backup':
        db_manager.backup_database(args.backup_path)
    elif args.command == 'restore':
        if not args.backup_path:
            print("❌ --backup-path required for restore command")
            sys.exit(1)
        db_manager.restore_database(args.backup_path)
    elif args.command == 'check':
        db_manager.check_connection()
    elif args.command == 'info':
        db_manager.get_database_info()
    elif args.command == 'setup':
        print("🚀 Setting up AI Sentinel database...")
        if (db_manager.create_database() and 
            db_manager.initialize_schema() and 
            db_manager.seed_data()):
            print("🎉 Database setup completed successfully!")
        else:
            print("❌ Database setup failed")
            sys.exit(1)

if __name__ == '__main__':
    main()
