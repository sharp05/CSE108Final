from decimal import Decimal
import secrets
from flask import Blueprint, jsonify, g, request
from sqlalchemy import update
from sqlalchemy.exc import SQLAlchemyError
from extensions import db
from models import Order, OrderItem, CartItem, Product, Payment
from auth_backend.permissions import require_roles
orders_bp = Blueprint("orders", __name__)
def order_details(order):
    return {"order_id": order.id, "total_amount": format(Decimal(str(order.total_amount)), ".2f"), "status": order.status, "created_at": order.created_at.isoformat(), "items": [{ "product_id": item.product_id, "product_name": item.product_name, "image_url": item.product.image_url if item.product else None, "unit_price": format(Decimal(str(item.unit_price)), ".2f"), "quantity": item.quantity, "line_total": format(Decimal(str(item.line_total)), ".2f")} for item in order.items]}
def payment_details(payment):
    return {"payment_id": payment.id, "order_id": payment.order_id, "payment_method": payment.payment_method, "amount": format(Decimal(str(payment.amount)), ".2f"), "status": payment.status, "transaction_reference": payment.transaction_reference, "created_at": payment.created_at.isoformat()}
@orders_bp.post("/api/orders/checkout")
@require_roles("customer")
def checkout():
    user_id = g.current_user.id
    data = request.get_json(silent=True)
    if data is None:
        data = {}
    if not isinstance(data, dict):
        return jsonify({"detail": "Invalid checkout information."}), 400
    payment_method = data.get("payment_method", "demo_card")
    simulate_result = data.get("simulate_result", "approved")
    if not isinstance(payment_method, str) or payment_method not in {"demo_card", "demo_wallet"}:
        return jsonify({"detail": "Invalid payment method.", "valid_methods": ["demo_card", "demo_wallet"]}), 400
    if not isinstance(simulate_result, str) or simulate_result not in {"approved", "declined"}:
        return jsonify({"detail": "Invalid simulated payment result.", "valid_results": ["approved", "declined"]}), 400
    try:
        cart_items = CartItem.query.filter_by(user_id=user_id).all()
        if not cart_items:
            return jsonify({"detail": "Your cart is empty."}), 400
        order_lines = []
        total = Decimal("0.00")
        for cart_item in cart_items:
            product = cart_item.product
            if product is None or not product.is_active:
                db.session.rollback()
                return jsonify({"detail": "A product in your cart isn't available anymore."}), 409
            if cart_item.quantity > product.stock:
                db.session.rollback()
                return jsonify({"detail": "Not enough stock for " + product.name, "available_stock": product.stock}), 409
            price = Decimal(str(product.price))
            line_total = price * cart_item.quantity
            order_lines.append({"product_id": product.id, "product_name": product.name, "unit_price": price, "quantity": cart_item.quantity, "line_total": line_total})
            total += line_total
        transaction_reference = "DEMO-" + secrets.token_hex(12)
        if simulate_result == "declined":
            payment = Payment(user_id=user_id, order_id=None, payment_method=payment_method, amount=total, status="declined", transaction_reference=transaction_reference)
            db.session.add(payment)
            db.session.commit()
            return jsonify({"message": "Demo payment declined. Your cart has not been changed.", "payment": payment_details(payment)}), 402
        for line in order_lines:
            result = db.session.execute(
                update(Product).where(Product.id == line["product_id"], Product.is_active.is_(True), Product.stock >= line["quantity"]).values(stock=Product.stock - line["quantity"]).execution_options(synchronize_session=False))
            if result.rowcount != 1:
                db.session.rollback()
                return jsonify({"detail": "Stock changed while checking out. Please review your cart."}), 409
        order = Order(user_id=user_id, total_amount=total, status="placed")
        db.session.add(order)
        db.session.flush()
        for line in order_lines:
            order_item = OrderItem(order_id=order.id, product_id=line["product_id"], product_name=line["product_name"], unit_price=line["unit_price"], quantity=line["quantity"], line_total=line["line_total"])
            db.session.add(order_item)
        payment = Payment(user_id=user_id, order_id=order.id, payment_method=payment_method, amount=total, status="approved", transaction_reference=transaction_reference)
        db.session.add(payment)
        for cart_item in cart_items:
            db.session.delete(cart_item)
        db.session.commit()
        return jsonify({"message": "Demo payment approved. Order placed successfully.",  "order": order_details(order), "payment": payment_details(payment)}), 201
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to complete checkout. Please try again."}), 500
@orders_bp.get("/api/orders")
@require_roles("customer")
def get_orders():
    orders = Order.query.filter_by(user_id=g.current_user.id).order_by(Order.created_at.desc(), Order.id.desc()).all()
    return jsonify({"orders": [order_details(order) for order in orders], "count": len(orders)}), 200
@orders_bp.get("/api/orders/<int:order_id>")
@require_roles("customer")
def get_order(order_id):
    order = Order.query.filter_by(id=order_id, user_id=g.current_user.id).first()
    if order is None:
        return jsonify({"detail": "Order not found."}), 404
    return jsonify(order_details(order)), 200
def admin_order_details(order):
    details = order_details(order)
    customer = order.user
    details["customer"] = {"user_id": order.user_id, "username": customer.username if customer else None, "email": customer.email if customer else None}
    return details
@orders_bp.get("/api/admin/orders")
@require_roles("admin")
def admin_get_orders():
    orders = Order.query.order_by(Order.created_at.desc(), Order.id.desc()).all()
    return jsonify({"orders": [admin_order_details(order) for order in orders], "count": len(orders)}), 200
@orders_bp.get("/api/admin/orders/<int:order_id>")
@require_roles("admin")
def admin_get_order(order_id):
    order = db.session.get(Order, order_id)
    if order is None:
        return jsonify({"detail": "Order not found."}), 404
    return jsonify(admin_order_details(order)), 200
@orders_bp.patch("/api/admin/orders/<int:order_id>/status")
@require_roles("admin")
def update_order_status(order_id):
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"detail": "Order status is required."}), 400
    new_status = data.get("status")
    if not isinstance(new_status, str):
        return jsonify({"detail": "Status must be text."}), 400
    new_status = new_status.strip().lower()
    valid_statuses = {"placed", "processing", "shipped", "delivered", "cancelled"}
    if new_status not in valid_statuses:
        return jsonify({"detail": "Invalid order status.", "valid_statuses": sorted(valid_statuses)}), 400
    order = db.session.get(Order, order_id)
    if order is None:
        return jsonify({"detail": "Order not found."}), 404
    if new_status == order.status:
        return jsonify({"message": "Order already has this status.", "order": admin_order_details(order)}), 200
    allowed_transitions = {"placed": {"processing", "cancelled"}, "processing": {"shipped", "cancelled"}, "shipped": {"delivered"},  "delivered": set(), "cancelled": set()}
    if new_status not in allowed_transitions.get(order.status, set()):
        return jsonify({"detail": "This order status change is not allowed.", "current_status": order.status, "requested_status": new_status}), 409
    try:
        if new_status == "cancelled":
            for item in order.items:
                if item.product_id is not None:
                    db.session.execute(update(Product).where(Product.id == item.product_id).values(stock=Product.stock + item.quantity).execution_options(synchronize_session=False))
        order.status = new_status
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"detail": "Unable to update order status."}), 500
    return jsonify({"message": "Order status updated successfully.",  "order": admin_order_details(order)}), 200
@orders_bp.get("/api/payments")
@require_roles("customer")
def get_payments():
    payments = Payment.query.filter_by(user_id=g.current_user.id).order_by(Payment.created_at.desc(), Payment.id.desc()).all()
    return jsonify({"payments": [payment_details(payment) for payment in payments], "count": len(payments)}), 200
@orders_bp.get("/api/payments/<int:payment_id>")
@require_roles("customer")
def get_payment(payment_id):
    payment = Payment.query.filter_by(id=payment_id, user_id=g.current_user.id).first()
    if payment is None:
        return jsonify({"detail": "Payment not found."}), 404
    return jsonify(payment_details(payment)), 200
def admin_payment_details(payment):
    details = payment_details(payment)
    customer = payment.user
    details["customer"] = {"user_id": payment.user_id, "username": customer.username if customer else None, "email": customer.email if customer else None}
    return details
@orders_bp.get("/api/admin/payments")
@require_roles("admin")
def admin_get_payments():
    payments = Payment.query.order_by(Payment.created_at.desc(), Payment.id.desc()).all()
    return jsonify({"payments": [admin_payment_details(payment) for payment in payments], "count": len(payments)}), 200
@orders_bp.get("/api/admin/payments/<int:payment_id>")
@require_roles("admin")
def admin_get_payment(payment_id):
    payment = db.session.get(Payment, payment_id)
    if payment is None:
        return jsonify({"detail": "Payment not found."}), 404
    return jsonify(admin_payment_details(payment)), 200

