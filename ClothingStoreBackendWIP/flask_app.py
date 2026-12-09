from pathlib import Path
from flask import Flask, jsonify
from extensions import db
from models import User, LoginSession, Product
from auth_backend.auth_routes import auth_bp
from products_backend.product_routes import products_bp
def create_app():
    app = Flask(__name__)
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    database_path = Path(app.instance_path) / "store.db"
    app.config["SQLALCHEMY_DATABASE_URI"] = (f"sqlite:///{database_path}")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)
    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    @app.route("/")
    def home():
        return jsonify({"message": "Clothing Store API is running!"})
    with app.app_context():
        db.create_all()
    return app
app = create_app()
