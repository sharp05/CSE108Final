from decimal import Decimal, InvalidOperation
from flask import Blueprint, jsonify, request
from sqlalchemy.exc import SQLAlchemyError
from extensions import db
from models import Product
from auth_backend.permissions import require_roles
products_bp = Blueprint("products", __name__)
def product_details(product):
    return {"id": product.id, "name": product.name, "description": product.description, "price": format(product.price, ".2f"), "category": product.category,  "image_url": product.image_url, "stock": product.stock, "is_active": product.is_active, "created_at": product.created_at.isoformat(), "updated_at": product.updated_at.isoformat()}
def validate_product_data(data, partial=False):
    if not isinstance(data, dict):
        return None, "Product information must be provided as JSON."
    allowed_fields = {"name", "description", "price", "category", "image_url", "stock", "is_active"}
    if set(data) - allowed_fields:
        return None, "Unknown product fields provided."
    values = {}
    if not partial:
        required = {"name", "price", "category"}
        if not required.issubset(data):
            return None, "Name, price, and category are required."
    if "name" in data:
        name = data["name"]
        if not isinstance(name, str) or not name.strip():
            return None, "Product name is required."
        if len(name.strip()) > 100:
            return None, "Product name is too long."
        values["name"] = name.strip()
    if "description" in data:
        description = data["description"]
        if not isinstance(description, str):
            return None, "Description must be text."
        if len(description) > 2000:
            return None, "Description is too long."
        values["description"] = description.strip()
    if "price" in data:
        try:
            price = Decimal(str(data["price"]))
        except (InvalidOperation, ValueError):
            return None, "Invalid product price."
        if not price.is_finite() or price < 0:
            return None, "Price must be a nonnegative number."
        if price > Decimal("99999999.99"):
            return None, "Price is too large."
        if price != price.quantize(Decimal("0.01")):
            return None, "Price can have (at most) two decimal places."
        values["price"] = price
    if "category" in data:
        category = data["category"]
        if not isinstance(category, str) or not category.strip():
            return None, "Category is required."
        if len(category.strip()) > 50:
            return None, "Category is too long."
        values["category"] = category.strip()
    if "image_url" in data:
        image_url = data["image_url"]
        if image_url is not None:
            if not isinstance(image_url, str):
                return None, "Image URL must be text."
            image_url = image_url.strip()
            if image_url and not (image_url.startswith("https://") or image_url.startswith("/static/")):
                return None, "Image must use HTTPS or a local static path."
            if len(image_url) > 500:
                return None, "Image URL is too long."
        values["image_url"] = image_url or None
    if "stock" in data:
        stock = data["stock"]
        if type(stock) is not int or stock < 0:
            return None, "Stock must be a nonnegative whole number."
        values["stock"] = stock
    if "is_active" in data:
        is_active = data["is_active"]
        if type(is_active) is not bool:
            return None, "is_active must be true or false."
        values["is_active"] = is_active
    return values, None
@products_bp.get("/api/products")
def get_products():
    products = Product.query.filter_by(is_active=True)
    category = request.args.get("category")
    if category:
        products = products.filter(Product.category.ilike(category.strip()))
    search = request.args.get("search")
    if search:
        products = products.filter(Product.name.ilike(f"%{search.strip()}%"))
    products = products.order_by(Product.id.desc()).all()
    return jsonify({"products": [ product_details(product) for product in products], "count": len(products)}), 200
@products_bp.get("/api/products/<int:product_id>")
def get_product(product_id):
    product = Product.query.filter_by(id=product_id, is_active=True).first()
    if product is None:
        return jsonify({"detail": "Product not found."}), 404
    return jsonify(product_details(product)), 200
@products_bp.get("/api/admin/products")
@require_roles("admin")
def admin_get_products():
    products = Product.query.order_by(Product.id.desc()).all()
    return jsonify({"products": [ product_details(product) for product in products], "count": len(products)}), 200
@products_bp.post("/api/admin/products")
@require_roles("admin")
def add_product():
    data = request.get_json(silent=True)
    values, error = validate_product_data(data)
    if error:
        return jsonify({"detail": error}), 400
    values.setdefault("description", "")
    values.setdefault("stock", 0)
    values["is_active"] = True
    product = Product(**values)
    try:
        db.session.add(product)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to save product."}), 500
    return jsonify({"message": "Product added successfully.", "product": product_details(product)}), 201
@products_bp.patch("/api/admin/products/<int:product_id>")
@require_roles("admin")
def update_product(product_id):
    product = db.session.get(Product, product_id)
    if product is None:
        return jsonify({"detail": "Product not found."}), 404
    data = request.get_json(silent=True)
    values, error = validate_product_data(data, partial=True)
    if error:
        return jsonify({"detail": error}), 400
    if not values:
        return jsonify({"detail": "No product information provided."}), 400
    for field, value in values.items():
        setattr(product, field, value)
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to update product."}), 500
    return jsonify({"message": "Product updated successfully.","product": product_details(product)}), 200
@products_bp.delete("/api/admin/products/<int:product_id>")
@require_roles("admin")
def delete_product(product_id):
    product = db.session.get(Product, product_id)
    if product is None:
        return jsonify({ "detail": "Product not found."}), 404
    product.is_active = False
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to remove product."}), 500
    return jsonify({"message": "Product removed successfully."}), 200
