from flask import Blueprint, g, jsonify
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from extensions import db
from models import Favorite, Product
from auth_backend.permissions import require_roles
from products_backend.product_routes import product_details

favorites_bp = Blueprint("favorites", __name__)


@favorites_bp.get("/api/favorites")
@require_roles("customer")
def get_favorites():
    products = (
        Product.query.join(Favorite, Favorite.product_id == Product.id)
        .filter(Favorite.user_id == g.current_user.id, Product.is_active.is_(True))
        .order_by(Favorite.id.desc())
        .all()
    )
    return jsonify({"products": [product_details(product) for product in products], "count": len(products)}), 200


@favorites_bp.put("/api/favorites/<int:product_id>")
@require_roles("customer")
def add_favorite(product_id):
    if Product.query.filter_by(id=product_id, is_active=True).first() is None:
        return jsonify({"detail": "Product not found."}), 404
    try:
        db.session.add(Favorite(user_id=g.current_user.id, product_id=product_id))
        db.session.commit()
    except IntegrityError:
        db.session.rollback()  # Already a favorite, so there's nothing to do.
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to save favorite."}), 500
    return jsonify({"message": "Added to favorites."}), 200


@favorites_bp.delete("/api/favorites/<int:product_id>")
@require_roles("customer")
def remove_favorite(product_id):
    try:
        Favorite.query.filter_by(user_id=g.current_user.id, product_id=product_id).delete()
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to remove favorite."}), 500
    return jsonify({"message": "Removed from favorites."}), 200
