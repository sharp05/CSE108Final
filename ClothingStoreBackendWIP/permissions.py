import hashlib
import time
from functools import wraps
from flask import g, jsonify, request
from extensions import db
from models import LoginSession
from sqlalchemy.exc import SQLAlchemyError
def require_roles(*allowed_roles):
    def decorator(view_function):
        @wraps(view_function)
        def wrapped_view(*args, **kwargs):
            authorization = request.headers.get( "Authorization", "")
            parts = authorization.split(None, 1)
            if len(parts) != 2 or parts[0].lower() != "bearer":
                return jsonify({"detail": "Login required."}), 401
            token = parts[1].strip()
            token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
            try:
                login_session = LoginSession.query.filter_by(token_hash=token_hash).first()
                if login_session is None:
                    return jsonify({"detail": "Invalid login session."}), 401
                if login_session.expires_at <= int(time.time()):
                    db.session.delete(login_session)
                    db.session.commit()
                    return jsonify({"detail": "Login session expired."}), 401
                user = login_session.user
                if user.role not in allowed_roles:
                    return jsonify({"detail": "You do not have permission." }), 403
                g.current_user = user
            except SQLAlchemyError:
                db.session.rollback()
                return jsonify({ "detail": "Database error."}), 503
            return view_function(*args, **kwargs)
        return wrapped_view
    return decorator
