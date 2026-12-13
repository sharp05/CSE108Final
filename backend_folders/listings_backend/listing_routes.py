"""Lets any logged-in customer sell: manage their listings, upload photos, and see sales."""
import secrets
from decimal import Decimal
from pathlib import Path
from flask import Blueprint, current_app, g, jsonify, request
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError
from extensions import db
from models import Category, Order, OrderItem, Product
from auth_backend.permissions import require_roles
from products_backend.product_routes import product_details, validate_product_data

listings_bp = Blueprint("listings", __name__)
MAX_PHOTO_SIZE = (1200, 1500)


def find_category(name):
    # Sellers pick from the store's categories; only admins can create new ones.
    return Category.query.filter(func.lower(Category.name) == name.lower()).first()


def get_own_listing(product_id):
    return Product.query.filter_by(id=product_id, seller_id=g.current_user.id, is_active=True).first()


def read_listing_data(partial=False):
    data = request.get_json(silent=True)
    # is_active is admin-only, so a seller can't bring back a listing an admin removed.
    if isinstance(data, dict) and "is_active" in data:
        return None, "Unknown product fields provided."
    values, error = validate_product_data(data, partial=partial)
    if error:
        return None, error
    if not partial and not {"size", "condition"}.issubset(values):
        return None, "Size and condition are required."
    if "category" in values:
        category = find_category(values["category"])
        if category is None:
            return None, "Please choose one of the listed categories."
        values["category"] = category
    return values, None


@listings_bp.get("/api/listings")
@require_roles("customer")
def get_my_listings():
    products = Product.query.filter_by(seller_id=g.current_user.id, is_active=True).order_by(Product.id.desc()).all()
    return jsonify({"listings": [product_details(product) for product in products], "count": len(products)}), 200


@listings_bp.post("/api/listings")
@require_roles("customer")
def create_listing():
    values, error = read_listing_data()
    if error:
        return jsonify({"detail": error}), 400
    values.setdefault("description", "")
    values.setdefault("stock", 1)
    product = Product(**values, seller_id=g.current_user.id, is_active=True)
    try:
        db.session.add(product)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to save listing."}), 500
    return jsonify({"message": "Listing created.", "product": product_details(product)}), 201


@listings_bp.patch("/api/listings/<int:product_id>")
@require_roles("customer")
def update_listing(product_id):
    product = get_own_listing(product_id)
    if product is None:
        return jsonify({"detail": "Listing not found."}), 404
    values, error = read_listing_data(partial=True)
    if error:
        return jsonify({"detail": error}), 400
    if not values:
        return jsonify({"detail": "No listing information provided."}), 400
    try:
        for field, value in values.items():
            setattr(product, field, value)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to update listing."}), 500
    return jsonify({"message": "Listing updated.", "product": product_details(product)}), 200


@listings_bp.delete("/api/listings/<int:product_id>")
@require_roles("customer")
def delete_listing(product_id):
    product = get_own_listing(product_id)
    if product is None:
        return jsonify({"detail": "Listing not found."}), 404
    # Hidden rather than deleted, so past orders still point at it.
    product.is_active = False
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to remove listing."}), 500
    return jsonify({"message": "Listing removed."}), 200


@listings_bp.get("/api/sales")
@require_roles("customer")
def get_my_sales():
    sold_items = (
        OrderItem.query.join(Product, OrderItem.product_id == Product.id)
        .join(Order, OrderItem.order_id == Order.id)
        .filter(Product.seller_id == g.current_user.id)
        .order_by(OrderItem.id.desc())
        .all()
    )
    earned = Decimal("0.00")
    sales = []
    for item in sold_items:
        if item.order.status != "cancelled":
            earned += Decimal(str(item.line_total))
        sales.append({
            "id": item.id,
            "product_id": item.product_id,
            "product_name": item.product_name,
            "image_url": item.product.image_url,
            "quantity": item.quantity,
            "line_total": format(Decimal(str(item.line_total)), ".2f"),
            "buyer": item.order.user.username,
            "status": item.order.status,
            "created_at": item.order.created_at.isoformat(),
        })
    return jsonify({"sales": sales, "count": len(sales), "total_earned": format(earned, ".2f")}), 200


@listings_bp.post("/api/uploads")
@require_roles("customer", "admin")
def upload_photo():
    photo = request.files.get("photo")
    if photo is None:
        return jsonify({"detail": "Please choose a photo."}), 400
    try:
        image = Image.open(photo.stream, formats=["JPEG", "PNG", "WEBP"])
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail(MAX_PHOTO_SIZE)
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        return jsonify({"detail": "That file isn't a photo we can read. Use a JPG, PNG, or WebP."}), 400
    # Saving a fresh copy drops hidden data such as the GPS location phones add.
    filename = secrets.token_hex(16) + ".webp"
    folder = Path(current_app.static_folder) / "uploads"
    folder.mkdir(parents=True, exist_ok=True)
    image.save(folder / filename, "WEBP", quality=82)
    return jsonify({"image_url": f"/static/uploads/{filename}"}), 201
