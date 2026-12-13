from decimal import Decimal
from flask import Blueprint, jsonify, request, g
from sqlalchemy.exc import SQLAlchemyError
from extensions import db
from models import CartItem, Product
from auth_backend.permissions import require_roles
cart_bp = Blueprint("cart", __name__)
def cart_item_details(item):
    price = Decimal(str(item.product.price))
    subtotal = price * item.quantity
    return {
        "cart_item_id": item.id,"product": {"id": item.product.id, "name": item.product.name, "price": format(price, ".2f"), "category": (item.product.category.name if item.product.category else None), "image_url": item.product.image_url, "size": item.product.size, "is_active": item.product.is_active, "stock": item.product.stock}, "quantity": item.quantity, "subtotal": format(subtotal, ".2f")
    }
@cart_bp.get("/api/cart")
@require_roles("customer")
def get_cart():
    user_id = g.current_user.id
    items = CartItem.query.filter_by(user_id=user_id).all()
    cart_items = []
    total = Decimal("0.00")
    total_quantity = 0
    for item in items:
        details = cart_item_details(item)
        cart_items.append(details)
        total += Decimal(details["subtotal"])
        total_quantity += item.quantity
    return jsonify({"items": cart_items, "total_items": total_quantity,  "subtotal": format(total, ".2f")}), 200
@cart_bp.post("/api/cart/items")
@require_roles("customer")
def add_to_cart():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"detail": "Product info is required."}), 400
    product_id = data.get("product_id")
    quantity = data.get("quantity", 1)
    if type(product_id) is not int or product_id <= 0:
        return jsonify({ "detail": "A valid product ID is required."}), 400
    if type(quantity) is not int or quantity <= 0:
        return jsonify({"detail": "Quantity must be a positive whole number."}), 400
    user_id = g.current_user.id
    product = db.session.get(Product, product_id)
    if product is None or not product.is_active:
        return jsonify({"detail": "Product not found."}), 404
    if product.seller_id == user_id:
        return jsonify({"detail": "You can't buy your own listing."}), 400
    if product.stock < quantity:
        return jsonify({"detail": "Not enough stock available.", "available_stock": product.stock}), 400
    existing_item = CartItem.query.filter_by(user_id=user_id, product_id=product_id).first()
    if existing_item:
        new_quantity = existing_item.quantity + quantity
        if new_quantity > product.stock:
            return jsonify({"detail": "Requested quantity exceeds available stock.", "available_stock": product.stock }), 400
        existing_item.quantity = new_quantity
        item = existing_item
    else:
        item = CartItem(user_id=user_id, product_id=product_id, quantity=quantity)
        db.session.add(item)
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to add product to cart."}), 500
    return jsonify({"message": "Product added to cart.", "item": cart_item_details(item)}), 201
@cart_bp.patch("/api/cart/items/<int:item_id>")
@require_roles("customer")
def update_cart_item(item_id):
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"detail": "Quantity is required."}), 400
    quantity = data.get("quantity")
    if type(quantity) is not int or quantity <= 0:
        return jsonify({"detail": "Quantity must be a positive whole number."}), 400
    item = CartItem.query.filter_by(id=item_id, user_id=g.current_user.id).first()
    if item is None:
        return jsonify({"detail": "Cart item not found."}), 404
    if not item.product.is_active:
        return jsonify({"detail": "This product is no longer available."}), 400
    if quantity > item.product.stock:
        return jsonify({"detail": "Requested quantity exceeds available stock.", "available_stock": item.product.stock}), 400
    item.quantity = quantity
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to update cart."}), 500
    return jsonify({"message": "Cart updated successfully.", "item": cart_item_details(item)}), 200
@cart_bp.delete("/api/cart/items/<int:item_id>")
@require_roles("customer")
def remove_cart_item(item_id):
    item = CartItem.query.filter_by(id=item_id, user_id=g.current_user.id).first()
    if item is None:
        return jsonify({"detail": "Cart item not found."}), 404
    try:
        db.session.delete(item)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to remove cart item."}), 500
    return jsonify({"message": "Product removed from cart."}), 200
@cart_bp.delete("/api/cart")
@require_roles("customer")
def clear_cart():
    try:
        CartItem.query.filter_by(user_id=g.current_user.id).delete()
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to clear cart."}), 500
    return jsonify({"message": "Shopping cart cleared."}), 200
