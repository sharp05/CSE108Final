"""Fills an empty store with demo sellers and listings.

Run once:  py seed_store.py
It asks for one password that all the demo accounts share. This repo is public,
so the password is never written here. Photos are from Unsplash.
"""
import os
from getpass import getpass
from werkzeug.security import generate_password_hash
from flask_app import app
from extensions import db
from models import Category, Product, User

CATEGORIES = ["Tops", "Hoodies", "Jackets", "Pants", "Shoes", "Accessories"]
SELLERS = ["westside_vintage", "nina-k", "threadhead"]

# name, category, price, size, condition, stock, seller, photo, description
LISTINGS = [
    ("Plain white tee", "Tops", "14.00", "M", "New with tags", 5, "threadhead", "white-tee", "Heavy cotton, no print. Bought a pack and only needed two."),
    ("Hotel tee", "Tops", "18.00", "L", "Like new", 1, "nina-k", "hotel-tee", "White tee with small (HOTEL) print on the chest. Worn twice."),
    ("Cream crewneck", "Hoodies", "32.00", "M", "Like new", 1, "nina-k", "cream-crewneck", "Soft fleece inside, no logo. Fits a little oversized."),
    ("Denim shirt", "Tops", "26.00", "S", "Good", 1, "westside_vintage", "denim-shirt", "Dark blue with a tiny dot pattern and three-quarter sleeves."),
    ("Pink joggers", "Pants", "24.00", "S", "Good", 1, "nina-k", "pink-joggers", "Lightweight, cuffed at the ankle, with front pockets."),
    ("White trucker cap", "Accessories", "15.00", "One size", "New with tags", 4, "threadhead", "white-trucker", "Blank mesh-back cap with a snap closure."),
    ("Khaki joggers", "Pants", "28.00", "M", "Good", 2, "westside_vintage", "khaki-joggers", "Tapered leg with ribbed cuffs. Some fading at the knees."),
    ("Navy backpack", "Accessories", "40.00", "One size", "Like new", 1, "threadhead", "navy-backpack", "Fits a 15-inch laptop. One front pocket, padded straps."),
    ("Black jeans", "Pants", "34.00", "32x32", "Good", 1, "westside_vintage", "black-jeans", "Straight leg, washed black. No rips."),
    ("Orange crewneck", "Hoodies", "30.00", "S", "Like new", 1, "nina-k", "orange-crewneck", "Bright orange, relaxed fit. Never been in the dryer."),
    ("Skeleton peace tee", "Tops", "22.00", "L", "Good", 2, "threadhead", "skeleton-peace-tee", "Black tee with a big skeleton-hand print. No cracking."),
    ("Pinstripe wide-leg pants", "Pants", "38.00", "M", "Like new", 1, "nina-k", "pinstripe-pants", "High waist, very wide leg, black with white stripes."),
    ("Denim two-pack", "Pants", "55.00", "32x30", "Worn in", 1, "westside_vintage", "denim-pair", "Two pairs: one light wash, one dark. Selling together."),
    ("Rust bomber", "Jackets", "58.00", "M", "Like new", 1, "westside_vintage", "rust-bomber", "Lightweight zip bomber with a sleeve pocket."),
    ("Workwear sneakers", "Shoes", "95.00", "US 10", "Like new", 1, "threadhead", "workwear-sneakers", "Tan canvas and leather lows. Clean soles, worn indoors."),
    ("Leather jacket", "Jackets", "120.00", "L", "Good", 1, "westside_vintage", "leather-jacket", "Heavy black leather with silver zips. Already broken in."),
    ("Lucky cat tee", "Tops", "25.00", "M", "New with tags", 3, "threadhead", "lucky-cat-tee", "Sand tee with a blue lucky-cat block print."),
    ("Red runners", "Shoes", "60.00", "US 9", "Good", 1, "threadhead", "red-runners", "Light knit running shoes. Plenty of tread left."),
    ("Biker jacket", "Jackets", "110.00", "M", "Worn in", 1, "nina-k", "biker-jacket", "Cropped fit, zip cuffs, soft from years of wear."),
    ("Grey hoodie", "Hoodies", "36.00", "L", "Good", 2, "westside_vintage", "grey-hoodie", "Midweight heather grey with a deep hood."),
    ("Fleece-lined jacket", "Jackets", "72.00", "L", "Worn in", 1, "westside_vintage", "fleece-lined-jacket", "Black shell with white sleeve panels and a yellow fleece lining."),
]


def seed():
    with app.app_context():
        if Product.query.first() or User.query.filter(User.username.in_(SELLERS)).first():
            print("The store already has products or demo sellers, so nothing was changed.")
            return
        password = os.environ.get("DEMO_PASSWORD") or getpass("Password for the demo accounts (8+ characters): ")
        if len(password) < 8:
            print("Password must be at least 8 characters.")
            return
        existing = {category.name.lower() for category in Category.query.all()}
        db.session.add_all([Category(name=name) for name in CATEGORIES if name.lower() not in existing])
        for username in SELLERS:
            password_hash = generate_password_hash(password, method="pbkdf2:sha256:600000")
            db.session.add(User(username=username, email=f"{username}@example.com", password_hash=password_hash, role="customer"))
        db.session.flush()
        categories = {category.name.lower(): category for category in Category.query.all()}
        sellers = {user.username: user for user in User.query.all()}
        for name, category, price, size, condition, stock, seller, photo, description in LISTINGS:
            db.session.add(Product(
                name=name, category=categories[category.lower()], price=price, size=size, condition=condition,
                stock=stock, seller=sellers[seller], image_url=f"/static/seed/{photo}.webp", description=description))
            db.session.flush()
        db.session.commit()
        print(f"Added {len(LISTINGS)} listings from {len(SELLERS)} demo sellers: {', '.join(SELLERS)}")


if __name__ == "__main__":
    seed()
