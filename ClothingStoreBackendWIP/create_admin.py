from getpass import getpass
from flask_app import app
from extensions import db
from models import User
from werkzeug.security import generate_password_hash
def create_admin():
    print("Create Clothing Store Administrator")
    username = input("Username: ").strip().lower()
    email = input("Email: ").strip().lower()
    password = getpass("Password: ")
    confirm_password = getpass("Confirm password: ")
    if len(username) < 3:
        print("Username must be at least 3 characters.")
        return
    if "@" not in email or len(email) > 255:
        print("Please enter valid email address.")
        return
    if len(password) < 8 or len(password) > 128:
        print("Password must be between 8 and 128 characters.")
        return
    if password != confirm_password:
        print("Passwords do not match.")
        return
    with app.app_context():
        existing_user = User.query.filter(
            db.or_(User.username == username, User.email == email)).first()
        if existing_user:
            print("Username or email already exists.")
            return
        admin = User(username=username, email=email, password_hash=generate_password_hash(password, method="pbkdf2:sha256:600000"), role="admin")
        db.session.add(admin)
        db.session.commit()
        print("Administrator account created successfully!")
if __name__ == "__main__":
    create_admin()
