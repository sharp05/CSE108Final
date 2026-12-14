// The store's name shows up in the navbar, footer, and headings.
export const STORE_NAME = 'Then & Now';
export const STORE_INITIALS = 'T&N';

// Keep CATEGORIES in step with seed_store.py, and CONDITIONS with product_routes.py.
export const CATEGORIES = ['Tops', 'Hoodies', 'Jackets', 'Pants', 'Shoes', 'Accessories'];
export const CONDITIONS = ['New with tags', 'Like new', 'Good', 'Worn in'];
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size'];

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
});
export const formatPrice = (price) => money.format(Number(price));

// The database stores UTC times without saying so. Adding "Z" tells the browser to convert to local time.
export const formatDate = (iso) =>
  new Date(/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
