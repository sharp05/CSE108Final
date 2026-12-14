# Then & Now

A marketplace for buying and selling secondhand streetwear. CSE 108 final project.

Anyone can browse. With an account you can list clothes, buy from other people, save favorites, follow your orders, and see what you've sold. Admins manage orders and remove listings.

## Layout

| Folder | What's in it |
| --- | --- |
| `backend_folders/` | Flask API, database models, and product photos. Each feature has its own folder (`auth_backend`, `products_backend`, `listings_backend`, `favorites_backend`, `cart_backend`, `orders_backend`). |
| `backend_folders/frontend_build/` | The finished website that Flask serves. Made by `npm run build`; don't edit it by hand. |
| `frontend/` | React site (Vite and Tailwind). Pages are in `src/components`. |

`ClothingStoreBackendWIP/` and `clothing_store.zip` are the earlier version of the backend. The app doesn't use them.

## Run it on your computer

You need Python 3.12 or newer and Node 22 or newer. On Mac, type `python3` instead of `py`.

**First time only**

```
cd backend_folders
py -m pip install -r requirements.txt
py seed_store.py
py create_admin.py

cd ../frontend
npm install
```

`seed_store.py` adds demo listings and asks you to choose a password for the demo sellers. `create_admin.py` makes an admin account.

**Every time**, in two terminals:

```
cd backend_folders
py -m flask --app flask_app run
```

```
cd frontend
npm run dev
```

Open the address that `npm run dev` prints, usually http://localhost:5173.

If you have a `store.db` from the old backend, delete it and seed again. The products table has new columns.

## Put it online (PythonAnywhere)

1. Build the site, then commit and push, including `backend_folders/frontend_build`:

   ```
   cd frontend
   npm run build
   ```

2. In a PythonAnywhere Bash console:

   ```
   git clone https://github.com/sharp05/CSE108Final.git
   python3.13 -m venv ~/then-and-now-venv
   source ~/then-and-now-venv/bin/activate
   cd ~/CSE108Final/backend_folders
   pip install -r requirements.txt
   python seed_store.py
   python create_admin.py
   ```

3. On the **Web** tab, add a new web app, choose **Manual configuration**, and pick the same Python version. Set the virtualenv to `/home/YOUR_USERNAME/then-and-now-venv`.

4. Open the WSGI configuration file linked on that tab and replace everything in it with:

   ```python
   import sys

   sys.path.insert(0, "/home/YOUR_USERNAME/CSE108Final/backend_folders")
   from flask_app import app as application
   ```

5. Press **Reload**.

To update the live site later, build and push, then run `git pull` in the PythonAnywhere console and press **Reload**. Accounts, orders, and uploaded photos are kept.

## How accounts are protected

- Passwords are salted and hashed with PBKDF2-SHA256 (600,000 rounds). The password itself is never stored.
- Logging in creates a random token that lasts 8 hours. The database only keeps a hash of it.
- Uploaded photos are re-saved, which removes hidden data such as GPS location.
- Checkout is simulated, so no card details are ever collected.

## Credits

Animated components from [Animate UI](https://animate-ui.com) and [React Bits](https://reactbits.dev). Home page photo by [Creative KG on Pexels](https://www.pexels.com/photo/fashionable-young-man-in-bold-striped-shirt-35844065/). Product and closet photos from [Unsplash](https://unsplash.com).
