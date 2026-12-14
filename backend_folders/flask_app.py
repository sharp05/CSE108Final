import mimetypes
from pathlib import Path
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from extensions import db
from models import User, LoginSession, Product, CartItem
from auth_backend.auth_routes import auth_bp
from products_backend.product_routes import products_bp
from cart_backend.cart_routes import cart_bp
from orders_backend.order_routes import orders_bp
from listings_backend.listing_routes import listings_bp
from favorites_backend.favorite_routes import favorites_bp

# `npm run build` in the frontend folder puts the finished React site here.
FRONTEND_BUILD = Path(__file__).resolve().parent / "frontend_build"
# The front end is hosted on Render, so browsers need permission to call this API from there.
FRONTEND_ORIGINS = ["https://thenandnow-ijq3.onrender.com"]
# Some Windows computers report .js files as plain text, which browsers refuse to run.
mimetypes.add_type("text/javascript", ".js")


def create_app():
    app = Flask(__name__)
    CORS(
        app,
        resources={r"/api/*": {"origins": FRONTEND_ORIGINS}},
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    database_path = Path(app.instance_path) / "store.db"
    app.config["SQLALCHEMY_DATABASE_URI"] = (f"sqlite:///{database_path}")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10 MB photo limit
    db.init_app(app)
    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(cart_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(listings_bp)
    app.register_blueprint(favorites_bp)

    @app.errorhandler(413)
    def photo_too_large(error):
        return jsonify({"detail": "That photo is too large. The limit is 10 MB."}), 413

    @app.route("/api/health")
    def health():
        return jsonify({"message": "Clothing Store API is running!"})

    @app.route("/api/<path:path>")
    def unknown_api_route(path):
        return jsonify({"detail": "Not found."}), 404

    # Everything else is the React site. React Router handles pages like /shop,
    # so any path that isn't a real file gets index.html.
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def frontend(path):
        if not (FRONTEND_BUILD / "index.html").is_file():
            return jsonify({"message": "API is running. Run `npm run build` in the frontend folder to add the website."})
        if path and (FRONTEND_BUILD / path).is_file():
            return send_from_directory(FRONTEND_BUILD, path)
        return send_from_directory(FRONTEND_BUILD, "index.html")

    with app.app_context():
        db.create_all()
    return app


app = create_app()
