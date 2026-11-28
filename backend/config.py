import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "default_secret_key_studenthub_2026")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "default_jwt_secret_key_studenthub_2026")

    db_type = os.getenv("DB_TYPE", "mysql").lower()

    if db_type == "sqlite":
        basedir = os.path.abspath(os.path.dirname(__file__))
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(basedir, 'studenthub.db')}"
    else:
        from urllib.parse import quote_plus
        db_user = os.getenv("DB_USER", "root")
        db_pass = quote_plus(os.getenv("DB_PASSWORD", "binil@2003"))
        db_host = os.getenv("DB_HOST", "127.0.0.1")
        db_port = os.getenv("DB_PORT", "3306")
        db_name = os.getenv("DB_NAME", "student_management")
        SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{db_user}:{db_pass}@{db_host}:{db_port}/{db_name}"

    SQLALCHEMY_TRACK_MODIFICATIONS = False
