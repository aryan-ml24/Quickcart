import { useEffect, useMemo, useRef, useState } from "react";
import AdminDashboard, { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from "./AdminDashboard.jsx";
import ShoppingAssistant from "./ShoppingAssistant.jsx";

const STORAGE_KEYS = {
  cart: "qc_cart",
  wishlist: "qc_wishlist",
  user: "qc_user",
  profile: "qc_profile",
  orders: "qc_demo_orders",
  products: "qc_products",
  customers: "qc_customers",
  adminSession: "qc_admin_session"
};

const productArt = {
  laptop: `<rect x="108" y="80" width="184" height="110" rx="12" fill="#0f172a" opacity=".6" stroke="#fff" stroke-opacity=".45"/><rect x="122" y="94" width="156" height="82" rx="6" fill="#fff" opacity=".92"/><rect x="82" y="194" width="236" height="12" rx="6" fill="#fff" opacity=".85"/>`,
  mouse: `<rect x="160" y="72" width="80" height="134" rx="40" fill="#fff" opacity=".94"/><line x1="200" y1="74" x2="200" y2="122" stroke="#1e1b4b" stroke-width="4"/><rect x="194" y="92" width="12" height="22" rx="6" fill="#c084fc"/>`,
  headset: `<path d="M130 156v-22a70 70 0 0 1 140 0v22" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><rect x="115" y="142" width="28" height="52" rx="13" fill="#fff"/><rect x="257" y="142" width="28" height="52" rx="13" fill="#fff"/>`,
  console: `<rect x="92" y="100" width="216" height="88" rx="20" fill="#fff" opacity=".94"/><circle cx="142" cy="144" r="15" fill="#18181b"/><circle cx="258" cy="133" r="7" fill="#ef4444"/><circle cx="275" cy="148" r="7" fill="#3b82f6"/><circle cx="258" cy="163" r="7" fill="#22c55e"/><circle cx="241" cy="148" r="7" fill="#eab308"/>`,
  phone: `<rect x="152" y="66" width="96" height="148" rx="18" fill="#fff" opacity=".94"/><rect x="162" y="80" width="76" height="114" rx="7" fill="#0c4a6e" opacity=".78"/><circle cx="200" cy="203" r="5" fill="#0c4a6e"/>`,
  case: `<rect x="148" y="66" width="104" height="150" rx="20" fill="none" stroke="#fff" stroke-width="10"/><rect x="160" y="78" width="40" height="40" rx="11" fill="#fff" opacity=".88"/><circle cx="174" cy="92" r="6" fill="#27272a"/><circle cx="174" cy="106" r="6" fill="#27272a"/>`,
  desktop: `<rect x="114" y="72" width="172" height="106" rx="10" fill="#fff" opacity=".94"/><rect x="126" y="84" width="148" height="82" rx="5" fill="#172554" opacity=".78"/><rect x="185" y="178" width="30" height="19" fill="#fff" opacity=".85"/><rect x="160" y="197" width="80" height="9" rx="4.5" fill="#fff"/>`,
  camera: `<rect x="99" y="96" width="202" height="112" rx="20" fill="#f8fafc" opacity=".95"/><rect x="119" y="82" width="70" height="18" rx="7" fill="#e2e8f0"/><circle cx="163" cy="151" r="39" fill="#1e293b"/><circle cx="163" cy="151" r="26" fill="#334155"/><circle cx="163" cy="151" r="15" fill="#60a5fa"/><circle cx="254" cy="127" r="8" fill="#f59e0b"/>`
};

function makeThumb(label, shapeKey, bg1, bg2, accent) {
  const art = productArt[shapeKey] || productArt.laptop;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="260" viewBox="0 0 400 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="400" height="240" fill="url(#g)"/><circle cx="345" cy="40" r="64" fill="${accent}" opacity=".2"/><circle cx="55" cy="210" r="74" fill="${accent}" opacity=".16"/><rect x="24" y="24" width="128" height="26" rx="13" fill="#0f172a" opacity=".48"/><text x="88" y="41" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="11" font-weight="700">${label}</text>${art}</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const FALLBACK_IMAGE = makeThumb("QUICKCART", "laptop", "#243047", "#5146e5", "#b7f4d0");

const DEMO_PRODUCTS = [
  { id: 1, name: "Quick Laptop Pro (AI/ML Edition)", category: "electronics", price: 55000, mrp: 68999, rating: 4.9, reviews: 342, badge: "Bestseller", specs: "16GB RAM · 1TB NVMe SSD · Neural NPU · 14h battery", stock: 12, createdAt: "2026-10-15", image: makeThumb("AI LAPTOP", "laptop", "#0f172a", "#1d4ed8", "#60a5fa") },
  { id: 2, name: "Smart Gaming Mouse RGB", category: "accessories", price: 1500, mrp: 2499, rating: 4.7, reviews: 518, badge: "Trending", specs: "26,000 DPI sensor · Ultra-light 58g · Tri-mode wireless", stock: 24, createdAt: "2026-09-11", image: makeThumb("RGB MOUSE", "mouse", "#1e1b4b", "#6d28d9", "#c084fc") },
  { id: 3, name: "AI Headset Max ANC", category: "accessories", price: 4500, mrp: 6999, rating: 4.8, reviews: 289, badge: "New", specs: "-45dB hybrid ANC · Spatial audio · 40h playback", stock: 8, createdAt: "2026-11-18", image: makeThumb("ANC AUDIO", "headset", "#042f2e", "#0f766e", "#2dd4bf") },
  { id: 4, name: "Pro Gaming Console 1TB", category: "electronics", price: 35000, mrp: 42990, rating: 4.9, reviews: 614, badge: "Hot", specs: "4K 120Hz ray tracing · 1TB custom SSD · Dual haptic pad", stock: 5, createdAt: "2026-08-29", image: makeThumb("CONSOLE 1TB", "console", "#18181b", "#b91c1c", "#f87171") },
  { id: 5, name: "AI Smartphone X 5G", category: "mobile", price: 25000, mrp: 31999, rating: 4.6, reviews: 472, badge: "Popular", specs: "120Hz AMOLED · 50MP OIS camera · 80W fast charge", stock: 15, createdAt: "2026-10-02", image: makeThumb("5G PHONE", "phone", "#0c4a6e", "#0284c7", "#38bdf8") },
  { id: 6, name: "MagSafe Armor Phone Cover", category: "accessories", price: 299, mrp: 799, rating: 4.5, reviews: 910, badge: "Value", specs: "Military drop protection · Anti-yellowing matte finish", stock: 0, createdAt: "2026-07-14", image: makeThumb("ARMOR CASE", "case", "#27272a", "#52525b", "#a1a1aa") },
  { id: 7, name: "Creator Workstation Desktop", category: "electronics", price: 48000, mrp: 59999, rating: 4.8, reviews: 165, badge: "Pro", specs: "32GB DDR5 · Liquid cooled · Studio-quiet chassis", stock: 3, createdAt: "2026-09-25", image: makeThumb("WORKSTATION", "desktop", "#172554", "#2563eb", "#93c5fd") },
  { id: 8, name: "Galaxy S26 Ultra", category: "mobile", price: 129999, mrp: 144999, rating: 4.9, reviews: 780, badge: "Flagship", specs: "200MP pro camera · Built-in S-Pen · Titanium frame", stock: 7, createdAt: "2026-11-02", image: makeThumb("GALAXY S26", "phone", "#1e293b", "#4338ca", "#818cf8") },
  { id: 9, name: "Creator Mirrorless Camera", category: "electronics", price: 72990, mrp: 84990, rating: 4.7, reviews: 126, badge: "Creator pick", specs: "33MP full-frame · 4K 60fps · 5-axis image stabilisation", stock: 4, createdAt: "2026-11-21", image: makeThumb("CREATOR CAM", "camera", "#172554", "#0f766e", "#5eead4") },
  { id: 10, name: "Studio Wireless Earbuds", category: "accessories", price: 5990, mrp: 7990, rating: 4.4, reviews: 204, badge: "Just in", specs: "Adaptive ANC · Multipoint pairing · 32h total battery", stock: 19, createdAt: "2026-11-24", image: makeThumb("STUDIO BUDS", "headset", "#312e81", "#7c3aed", "#c4b5fd") }
];

const CATEGORY_LABELS = {
  electronics: "Electronics",
  mobile: "Smartphones",
  accessories: "Accessories"
};
const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const COUPONS = {
  WELCOME10: { type: "percentage", value: 10 },
  SAVE200: { type: "fixed", value: 200, minimum: 2000 }
};

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch (error) {
    console.warn(`Could not read ${key} from localStorage.`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to localStorage.`, error);
    return false;
  }
}

function categoryLabel(category) {
  return CATEGORY_LABELS[category] || String(category || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function safeProductImage(value) {
  if (typeof value !== "string" || !value.trim()) return FALLBACK_IMAGE;
  const image = value.trim();
  return /^https?:\/\/\S+$/i.test(image) || /^data:image\/svg\+xml;charset=UTF-8,/i.test(image)
    ? image
    : FALLBACK_IMAGE;
}

function normalizeProducts(value) {
  const source = Array.isArray(value) ? value : DEMO_PRODUCTS;
  const ids = new Set();
  const products = source
    .filter((product) => product && typeof product === "object")
    .map((product) => {
      const id = Number(product.id);
      const price = Number(product.price);
      const stock = Number(product.stock);
      const name = typeof product.name === "string" ? product.name.trim() : "";
      const category = typeof product.category === "string"
        ? product.category.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
        : "";
      const description = typeof product.description === "string"
        ? product.description.trim()
        : typeof product.specs === "string" ? product.specs.trim() : "";
      if (!Number.isSafeInteger(id) || id < 1 || ids.has(id) || !name || !category
        || !Number.isFinite(price) || price <= 0 || price > 1000000000
        || !Number.isInteger(stock) || stock < 0 || stock > 1000000 || !description) return null;
      ids.add(id);
      const mrp = Number(product.mrp);
      const rating = Number(product.rating);
      const reviews = Number(product.reviews);
      return {
        ...product,
        id,
        name,
        category,
        price,
        mrp: Number.isFinite(mrp) && mrp >= price ? mrp : price,
        rating: Number.isFinite(rating) && rating >= 0 && rating <= 5 ? rating : 4.5,
        reviews: Number.isInteger(reviews) && reviews >= 0 ? reviews : 0,
        badge: typeof product.badge === "string" ? product.badge : "New",
        description,
        specs: description,
        stock,
        createdAt: typeof product.createdAt === "string" && !Number.isNaN(Date.parse(product.createdAt))
          ? product.createdAt
          : new Date().toISOString().slice(0, 10),
        image: safeProductImage(product.image)
      };
    })
    .filter(Boolean);
  if (products.length || (Array.isArray(value) && value.length === 0)) return products;
  return normalizeProducts(DEMO_PRODUCTS);
}

function normalizeCart(value, products = DEMO_PRODUCTS) {
  if (!Array.isArray(value)) return [];
  const productById = new Map(products.map((product) => [product.id, product]));
  const quantities = new Map();
  value.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const id = Number(item.id);
    const quantity = Number(item.qty);
    const product = productById.get(id);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || product.stock < 1) return;
    quantities.set(id, Math.min(product.stock, (quantities.get(id) || 0) + quantity));
  });
  return Array.from(quantities, ([id, qty]) => ({ id, qty }));
}

function normalizeWishlist(value, products = DEMO_PRODUCTS) {
  if (!Array.isArray(value)) return [];
  const ids = new Set(products.map((product) => product.id));
  return [...new Set(value.map(Number).filter((id) => ids.has(id)))];
}

function normalizeUser(value) {
  if (!value || typeof value !== "object" || typeof value.email !== "string") return null;
  const email = value.email.trim().toLowerCase();
  if (!isValidEmail(email)) return null;
  return {
    name: typeof value.name === "string" && value.name.trim() ? value.name.trim() : email.split("@")[0],
    email,
    phone: typeof value.phone === "string" ? normalizeIndianMobile(value.phone) || "" : "",
    address: normalizeAddress(value.address)
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function normalizeIndianMobile(value) {
  if (typeof value !== "string") return "";
  let digits = value.replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

function normalizeAddress(value) {
  const source = value && typeof value === "object" ? value : {};
  return {
    house: typeof source.house === "string" ? source.house : "",
    street: typeof source.street === "string" ? source.street : "",
    landmark: typeof source.landmark === "string" ? source.landmark : "",
    city: typeof source.city === "string" ? source.city : "",
    state: typeof source.state === "string" ? source.state : "",
    pincode: typeof source.pincode === "string" ? source.pincode : ""
  };
}

function getDeliveryDefaults(profile) {
  const address = normalizeAddress(profile?.address);
  return {
    fullName: profile?.name || "",
    mobile: profile?.phone || "",
    email: profile?.email || "",
    ...address
  };
}

function getAddressLines(address) {
  if (!address) return [];
  const lineOne = [address.house, address.street].filter(Boolean).join(", ");
  const locality = [address.landmark, address.city, address.state, address.pincode].filter(Boolean).join(", ");
  return [lineOne, locality].filter(Boolean);
}

function validateDeliveryDetails(delivery) {
  const errors = {};
  if (!delivery.fullName.trim()) errors.fullName = "Enter the recipient's full name.";
  if (!normalizeIndianMobile(delivery.mobile)) errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  if (!isValidEmail(delivery.email.trim())) errors.email = "Enter a valid email address.";
  if (!delivery.house.trim()) errors.house = "Enter a house or flat number.";
  if (!delivery.street.trim()) errors.street = "Enter a street or area.";
  if (!delivery.city.trim()) errors.city = "Enter a city.";
  if (!delivery.state.trim()) errors.state = "Enter a state.";
  if (!/^\d{6}$/.test(delivery.pincode.trim())) errors.pincode = "Enter a valid 6-digit PIN code.";
  return errors;
}

function normalizeOrders(value, products = DEMO_PRODUCTS) {
  if (!Array.isArray(value)) return [];
  const productById = new Map(products.map((product) => [product.id, product]));
  return value
    .filter((order) => order && typeof order === "object" && typeof order.id === "string" && Array.isArray(order.items))
    .map((order) => {
      const items = order.items
        .filter((item) => item && Number.isInteger(Number(item.id)) && Number.isInteger(Number(item.qty)) && Number(item.qty) > 0)
        .map((item) => {
          const product = productById.get(Number(item.id));
          return {
            id: Number(item.id),
            name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : product?.name || "Demo product",
            image: safeProductImage(item.image || product?.image),
            category: typeof item.category === "string" ? item.category : product?.category || "",
            price: Number.isFinite(Number(item.price)) && Number(item.price) >= 0 ? Number(item.price) : product?.price || 0,
            qty: Math.min(Number(item.qty), 999)
          };
        });
      const total = Number(order.total);
      if (!items.length || !Number.isFinite(total) || total < 0) return null;
      const paymentMethod = order.paymentMethod === "demo-online" || order.paymentMethod === "Demo Online Payment"
        ? "Demo Online Payment"
        : "Cash on Delivery";
      return {
        id: order.id,
        createdAt: typeof order.createdAt === "string" && !Number.isNaN(Date.parse(order.createdAt))
          ? order.createdAt
          : new Date(0).toISOString(),
        items,
        subtotal: Number.isFinite(Number(order.subtotal)) ? Number(order.subtotal) : total,
        couponCode: typeof order.couponCode === "string" ? order.couponCode : "",
        couponDiscount: Number.isFinite(Number(order.couponDiscount)) ? Number(order.couponDiscount) : 0,
        deliveryFee: Number.isFinite(Number(order.deliveryFee)) ? Number(order.deliveryFee) : 0,
        total,
        paymentMethod,
        status: ORDER_STATUSES.includes(order.status) ? order.status : "Pending",
        address: {
          ...normalizeAddress(order.address),
          fullName: typeof order.address?.fullName === "string" ? order.address.fullName : "",
          mobile: typeof order.address?.mobile === "string" ? order.address.mobile : "",
          email: typeof order.address?.email === "string" ? order.address.email : ""
        }
      };
    })
    .filter(Boolean)
    .slice(0, 100);
}

function normalizeCustomers(value, profiles = []) {
  const source = [...(Array.isArray(value) ? value : []), ...profiles];
  const customers = new Map();
  source.forEach((record) => {
    const normalized = normalizeUser(record);
    if (!normalized) return;
    customers.set(normalized.email, {
      name: normalized.name,
      email: normalized.email,
      phone: normalized.phone
    });
  });
  return [...customers.values()];
}

function getCustomerRecords(customers, orders) {
  const records = new Map(customers.map((customer) => [customer.email, customer]));
  orders.forEach((order) => {
    const email = order.address.email.trim().toLowerCase();
    if (!email || !isValidEmail(email)) return;
    const existing = records.get(email);
    records.set(email, {
      name: order.address.fullName || existing?.name || email.split("@")[0],
      email,
      phone: order.address.mobile || existing?.phone || ""
    });
  });
  return [...records.values()];
}

function formatPrice(value) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function discountPercent(product) {
  return product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
}

function ProductImage({ product, className = "product-thumb" }) {
  return (
    <img
      className={className}
      src={product.image || FALLBACK_IMAGE}
      alt={product.name}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = FALLBACK_IMAGE;
      }}
    />
  );
}

function ProductCard({ product, isSaved, onToggleWishlist, onAddToCart, onQuickView }) {
  const available = product.stock > 0;
  const discount = discountPercent(product);

  return (
    <article className="product-card">
      <div className="product-thumb-wrap">
        <button
          type="button"
          className="product-preview"
          onClick={() => onQuickView(product)}
          aria-label={`View details for ${product.name}`}
        >
          <ProductImage product={product} />
        </button>
        {product.badge && <span className="floating-badge">{product.badge}</span>}
        <button
          type="button"
          className={`wish-btn ${isSaved ? "saved" : ""}`}
          onClick={() => onToggleWishlist(product)}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isSaved}
        >
          {isSaved ? "♥" : "♡"}
        </button>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span className="cat-label">{categoryLabel(product.category)}</span>
          <span className="rating-pill" aria-label={`${product.rating} out of 5 stars`}>
            {product.rating.toFixed(1)} ★ <span>({product.reviews})</span>
          </span>
        </div>
        <button type="button" className="product-name" onClick={() => onQuickView(product)}>
          {product.name}
        </button>
        <p className="specs-line">{product.specs}</p>
        <div className={`stock-status ${available ? "in-stock" : "out-of-stock"}`}>
          <span className="stock-dot" aria-hidden="true" />
          {available ? `${product.stock} in stock` : "Out of stock"}
        </div>
        <div className="price-row">
          <span className="price">{formatPrice(product.price)}</span>
          {discount > 0 && (
            <>
              <span className="mrp">{formatPrice(product.mrp)}</span>
              <span className="discount-tag">{discount}% OFF</span>
            </>
          )}
        </div>
        <div className="card-actions">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={() => onAddToCart(product)}
            disabled={!available}
          >
            {available ? "Add to Cart" : "Unavailable"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => onQuickView(product)}>
            Details
          </button>
        </div>
      </div>
    </article>
  );
}

function QuickView({ product, relatedProducts, isSaved, onClose, onToggleWishlist, onAddToCart, onSelectRelated }) {
  const discount = discountPercent(product);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card quick-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
        <button type="button" className="icon-close modal-close" onClick={onClose} aria-label="Close product details">×</button>
        <ProductImage product={product} className="quick-img" />
        <div className="card-meta">
          <span className="cat-label">{categoryLabel(product.category)}</span>
          <span className="rating-pill">{product.rating.toFixed(1)} ★ ({product.reviews} reviews)</span>
        </div>
        <h2 id="quick-view-title">{product.name}</h2>
        <p className="quick-specs">{product.specs}</p>
        <div className={`stock-status ${product.stock > 0 ? "in-stock" : "out-of-stock"}`}>
          <span className="stock-dot" aria-hidden="true" />
          {product.stock > 0 ? `${product.stock} available` : "Currently out of stock"}
        </div>
        <div className="price-row quick-price-row">
          <span className="price">{formatPrice(product.price)}</span>
          {discount > 0 && (
            <>
              <span className="mrp">{formatPrice(product.mrp)}</span>
              <span className="discount-tag">{discount}% OFF</span>
            </>
          )}
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="btn-primary flex-1"
            onClick={() => onAddToCart(product)}
            disabled={product.stock < 1}
          >
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onToggleWishlist(product)}
            aria-pressed={isSaved}
          >
            {isSaved ? "♥ Saved" : "♡ Wishlist"}
          </button>
        </div>
        {relatedProducts.length > 0 && (
          <section className="related-section" aria-label="Related products">
            <h3>You may also like</h3>
            <div className="related-grid">
              {relatedProducts.map((related) => (
                <button
                  type="button"
                  className="related-product"
                  key={related.id}
                  onClick={() => onSelectRelated(related)}
                >
                  <ProductImage product={related} className="related-thumb" />
                  <span>{related.name}</span>
                  <strong>{formatPrice(related.price)}</strong>
                </button>
              ))}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}

function TextField({ id, label, value, onChange, error, type = "text", required = true, autoComplete, inputMode, maxLength }) {
  const errorId = `${id}-error`;
  return (
    <label className="form-field" htmlFor={id}>
      <span>{label}{required && <span className="required-mark" aria-hidden="true"> *</span>}</span>
      <input
        id={id}
        className={`text-input ${error ? "has-error" : ""}`}
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <span className="field-error" id={errorId} role="alert">{error}</span>}
    </label>
  );
}

function AddressFields({ value, onChange, errors = {}, idPrefix }) {
  const update = (field) => (nextValue) => onChange({ ...value, [field]: nextValue });
  return (
    <div className="address-fields">
      <TextField id={`${idPrefix}-house`} label="House / flat number" value={value.house} onChange={update("house")} error={errors.house} autoComplete="address-line1" />
      <TextField id={`${idPrefix}-street`} label="Street / area" value={value.street} onChange={update("street")} error={errors.street} autoComplete="address-line2" />
      <TextField id={`${idPrefix}-landmark`} label="Landmark (optional)" value={value.landmark} onChange={update("landmark")} error={errors.landmark} required={false} />
      <TextField id={`${idPrefix}-city`} label="City" value={value.city} onChange={update("city")} error={errors.city} autoComplete="address-level2" />
      <TextField id={`${idPrefix}-state`} label="State" value={value.state} onChange={update("state")} error={errors.state} autoComplete="address-level1" />
      <TextField id={`${idPrefix}-pincode`} label="PIN code" value={value.pincode} onChange={update("pincode")} error={errors.pincode} inputMode="numeric" autoComplete="postal-code" maxLength={6} />
    </div>
  );
}

function OrderTotals({ subtotal, couponDiscount, deliveryFee, total, couponCode }) {
  return (
    <div className="checkout-totals">
      <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
      <div className="summary-line">
        <span>Coupon discount {couponCode && <small>({couponCode})</small>}</span>
        <strong className={couponDiscount > 0 ? "totals-discount" : ""}>{couponDiscount > 0 ? `−${formatPrice(couponDiscount)}` : formatPrice(0)}</strong>
      </div>
      <div className="summary-line"><span>Delivery</span><strong>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</strong></div>
      <div className="summary-total"><span>Final payable</span><strong>{formatPrice(total)}</strong></div>
    </div>
  );
}

function CheckoutFlow({
  step,
  delivery,
  deliveryErrors,
  onDeliveryChange,
  onContinueDelivery,
  saveAddress,
  canSaveAddress,
  onSaveAddressChange,
  items,
  subtotal,
  couponDiscount,
  deliveryFee,
  total,
  couponCode,
  onStepChange,
  onEditCart,
  paymentMethod,
  onPaymentMethodChange,
  onSubmitOrder,
  isSubmitting,
  checkoutError,
  order,
  onClose,
  onContinueShopping
}) {
  const stepLabels = ["Delivery", "Review", "Payment", "Confirmation"];
  const address = normalizeAddress(delivery);

  return (
    <div className="checkout-backdrop">
      <section className="checkout-shell" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <header className="checkout-header">
          <div>
            <span className="eyebrow">QUICKCART DEMO CHECKOUT</span>
            <h2 id="checkout-title">{step === 4 ? "Your demo order" : "Complete your order"}</h2>
          </div>
          {step < 4 && (
            <button type="button" className="icon-close" onClick={onClose} aria-label="Return to cart">×</button>
          )}
        </header>

        <ol className="checkout-progress" aria-label="Checkout progress">
          {stepLabels.map((label, index) => {
            const number = index + 1;
            return (
              <li key={label} className={number < step ? "complete" : number === step ? "current" : ""} aria-current={number === step ? "step" : undefined}>
                <span className="progress-number">{number < step ? "✓" : number}</span>
                <span>{label}</span>
              </li>
            );
          })}
        </ol>

        {step === 1 && (
          <form
            className="checkout-content"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              onContinueDelivery();
            }}
          >
            <div className="checkout-step-heading">
              <div><span className="eyebrow">STEP 1 OF 4</span><h3>Delivery information</h3></div>
              <p>Where should we send your demo order?</p>
            </div>
            {Object.keys(deliveryErrors).length > 0 && (
              <p className="checkout-form-error" role="alert">Please fix the highlighted fields to continue.</p>
            )}
            <div className="checkout-contact-fields">
              <TextField id="checkout-full-name" label="Full name" value={delivery.fullName} onChange={(fullName) => onDeliveryChange({ ...delivery, fullName })} error={deliveryErrors.fullName} autoComplete="name" />
              <TextField id="checkout-mobile" label="Mobile number" value={delivery.mobile} onChange={(mobile) => onDeliveryChange({ ...delivery, mobile })} error={deliveryErrors.mobile} inputMode="tel" autoComplete="tel" maxLength={14} />
              <TextField id="checkout-email" label="Email address" type="email" value={delivery.email} onChange={(email) => onDeliveryChange({ ...delivery, email })} error={deliveryErrors.email} autoComplete="email" />
            </div>
            <h4 className="checkout-subheading">Delivery address</h4>
            <AddressFields value={address} onChange={(nextAddress) => onDeliveryChange({ ...delivery, ...nextAddress })} errors={deliveryErrors} idPrefix="checkout" />
            {canSaveAddress ? (
              <label className="save-address-option">
                <input type="checkbox" checked={saveAddress} onChange={(event) => onSaveAddressChange(event.target.checked)} />
                <span>Save these details to my local demo profile</span>
              </label>
            ) : (
              <p className="checkout-save-hint">Sign in to save delivery details to your local demo profile.</p>
            )}
            <div className="checkout-actions">
              <button type="button" className="btn-ghost" onClick={onClose}>Back to cart</button>
              <button type="submit" className="btn-primary">Continue to review <span aria-hidden="true">→</span></button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="checkout-content">
            <div className="checkout-step-heading">
              <div><span className="eyebrow">STEP 2 OF 4</span><h3>Review your order</h3></div>
              <button type="button" className="text-link" onClick={() => onStepChange(1)}>Edit delivery details</button>
            </div>
            {items.length === 0 ? (
              <div className="checkout-empty">
                <h3>Your cart is empty</h3>
                <p>Add a product before continuing to payment.</p>
                <button type="button" className="btn-ghost" onClick={onEditCart}>Return to cart</button>
              </div>
            ) : (
              <>
                <div className="checkout-review-layout">
                  <div className="checkout-review-items">
                    {items.map((item) => (
                      <article className="checkout-review-item" key={item.id}>
                        <ProductImage product={item} className="checkout-review-thumb" />
                        <div>
                          <strong>{item.name}</strong>
                          <span>Qty {item.qty} · {formatPrice(item.price)} each</span>
                        </div>
                        <strong>{formatPrice(item.price * item.qty)}</strong>
                      </article>
                    ))}
                    <button type="button" className="text-link edit-cart-link" onClick={onEditCart}>Edit cart items</button>
                  </div>
                  <aside className="checkout-review-summary">
                    <h4>Price summary</h4>
                    <OrderTotals subtotal={subtotal} couponDiscount={couponDiscount} deliveryFee={deliveryFee} total={total} couponCode={couponCode} />
                    <div className="review-address">
                      <h4>Delivering to</h4>
                      <strong>{delivery.fullName}</strong>
                      <span>{delivery.mobile}</span>
                      <span>{delivery.email}</span>
                      {getAddressLines(address).map((line) => <span key={line}>{line}</span>)}
                    </div>
                  </aside>
                </div>
                <div className="checkout-actions">
                  <button type="button" className="btn-ghost" onClick={() => onStepChange(1)}>Back</button>
                  <button type="button" className="btn-primary" onClick={() => onStepChange(3)}>Continue to payment <span aria-hidden="true">→</span></button>
                </div>
              </>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="checkout-content">
            <div className="checkout-step-heading">
              <div><span className="eyebrow">STEP 3 OF 4</span><h3>Choose a demo payment method</h3></div>
              <p>No real payment is collected.</p>
            </div>
            {items.length === 0 ? (
              <div className="checkout-empty">
                <h3>Your cart is empty</h3>
                <p>Return to your cart to add products before placing a demo order.</p>
                <button type="button" className="btn-ghost" onClick={onEditCart}>Return to cart</button>
              </div>
            ) : (
              <>
                <div className="payment-options">
                  <label className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                    <input type="radio" name="payment-method" value="cod" checked={paymentMethod === "cod"} onChange={() => onPaymentMethodChange("cod")} />
                    <span className="payment-icon" aria-hidden="true">₹</span>
                    <span><strong>Cash on Delivery</strong><small>Demo order only. No money is collected.</small></span>
                  </label>
                  <label className={`payment-option ${paymentMethod === "demo-online" ? "selected" : ""}`}>
                    <input type="radio" name="payment-method" value="demo-online" checked={paymentMethod === "demo-online"} onChange={() => onPaymentMethodChange("demo-online")} />
                    <span className="payment-icon" aria-hidden="true">◇</span>
                    <span><strong>Demo Online Payment</strong><small>Non-transactional simulation. No payment details requested.</small></span>
                  </label>
                </div>
                <div className="payment-demo-note" role="note">
                  This is a frontend demonstration only. Never enter card numbers, CVV, banking passwords, or UPI PINs here.
                </div>
                <div className="payment-final-total"><span>Final payable</span><strong>{formatPrice(total)}</strong></div>
                {checkoutError && <p className="checkout-form-error" role="alert">{checkoutError}</p>}
                <div className="checkout-actions">
                  <button type="button" className="btn-ghost" onClick={() => onStepChange(2)} disabled={isSubmitting}>Back</button>
                  <button type="button" className="btn-primary" onClick={onSubmitOrder} disabled={isSubmitting || !items.length}>
                    {isSubmitting ? <><span className="button-spinner" aria-hidden="true" /> Creating demo order…</> : "Place demo order"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {step === 4 && order && (
          <div className="checkout-content order-confirmation">
            <div className="confirmation-mark" aria-hidden="true">✓</div>
            <span className="eyebrow">DEMO ORDER CREATED</span>
            <h3>Your sample order is ready</h3>
            <p className="confirmation-disclaimer">This is not a real purchase. No payment was made or order sent to a retailer.</p>
            <div className="confirmation-id">
              <span>Demo order ID</span>
              <strong>{order.id}</strong>
              <small>{new Date(order.createdAt).toLocaleString("en-IN")}</small>
            </div>
            <div className="confirmation-products">
              {order.items.map((item) => (
                <div className="confirmation-product" key={`${order.id}-${item.id}`}>
                  <ProductImage product={item} className="checkout-review-thumb" />
                  <span>{item.name} <small>× {item.qty}</small></span>
                  <strong>{formatPrice(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>
            <div className="confirmation-address">
              <strong>Delivery details</strong>
              <span>{order.address.fullName} · {order.address.mobile}</span>
              <span>{order.address.email}</span>
              {getAddressLines(order.address).map((line) => <span key={line}>{line}</span>)}
              <span className="confirmation-payment">{order.paymentMethod} · {order.status}</span>
            </div>
            <div className="confirmation-total"><span>Demo total</span><strong>{formatPrice(order.total)}</strong></div>
            <button type="button" className="btn-primary full-btn" onClick={onContinueShopping}>Continue shopping</button>
            <button type="button" className="text-link confirmation-history" onClick={onContinueShopping}>Close confirmation</button>
          </div>
        )}
      </section>
    </div>
  );
}

function ProfileModal({ profile, errors, onChange, onSave, onClose, onLogout }) {
  const address = normalizeAddress(profile.address);
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <button type="button" className="icon-close modal-close" onClick={onClose} aria-label="Close profile">×</button>
        <span className="eyebrow">LOCAL DEMO PROFILE</span>
        <h2 id="profile-title">Your profile</h2>
        <p className="muted">Only demo profile and delivery details are stored in this browser. Passwords are never saved.</p>
        <form className="modal-form profile-form" noValidate onSubmit={(event) => { event.preventDefault(); onSave(); }}>
          <TextField id="profile-name" label="Full name" value={profile.name} onChange={(name) => onChange({ ...profile, name })} error={errors.name} autoComplete="name" />
          <TextField id="profile-email" label="Email address" type="email" value={profile.email} onChange={(email) => onChange({ ...profile, email })} error={errors.email} autoComplete="email" />
          <TextField id="profile-phone" label="Mobile number" value={profile.phone} onChange={(phone) => onChange({ ...profile, phone })} error={errors.phone} inputMode="tel" autoComplete="tel" maxLength={14} />
          <h3 className="checkout-subheading">Saved delivery address</h3>
          <AddressFields value={address} onChange={(nextAddress) => onChange({ ...profile, address: nextAddress })} errors={errors} idPrefix="profile" />
          {errors.form && <p className="error-text" role="alert">{errors.form}</p>}
          <div className="modal-actions">
            <button type="submit" className="btn-primary flex-1">Save profile</button>
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          </div>
        </form>
        <button type="button" className="profile-logout" onClick={onLogout}>Sign out of demo profile</button>
      </section>
    </div>
  );
}

function OrderHistoryModal({ orders, selectedOrder, onSelectOrder, onBack, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card orders-modal" role="dialog" aria-modal="true" aria-labelledby="orders-title">
        <button type="button" className="icon-close modal-close" onClick={onClose} aria-label="Close order history">×</button>
        {selectedOrder ? (
          <>
            <button type="button" className="text-link order-back-link" onClick={onBack}>← All demo orders</button>
            <span className="eyebrow">DEMO ORDER DETAILS</span>
            <h2 id="orders-title">{selectedOrder.id}</h2>
            <p className="order-date">{new Date(selectedOrder.createdAt).toLocaleString("en-IN")}</p>
            <div className="order-status-badge">{selectedOrder.status}</div>
            <div className="confirmation-products">
              {selectedOrder.items.map((item) => (
                <div className="confirmation-product" key={`${selectedOrder.id}-${item.id}`}>
                  <ProductImage product={item} className="checkout-review-thumb" />
                  <span>{item.name} <small>× {item.qty}</small></span>
                  <strong>{formatPrice(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>
            <div className="confirmation-address">
              <strong>Delivery details</strong>
              <span>{selectedOrder.address.fullName} · {selectedOrder.address.mobile}</span>
              <span>{selectedOrder.address.email}</span>
              {getAddressLines(selectedOrder.address).map((line) => <span key={line}>{line}</span>)}
            </div>
            <div className="order-history-total">
              <span>{selectedOrder.paymentMethod}</span>
              <strong>{formatPrice(selectedOrder.total)}</strong>
            </div>
            <p className="confirmation-disclaimer">Demo record only. No payment was collected.</p>
          </>
        ) : (
          <>
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h2 id="orders-title">Demo order history</h2>
            <p className="muted">Orders shown here are sample records saved in this browser.</p>
            {orders.length === 0 ? (
              <div className="orders-empty">
                <span className="empty-icon" aria-hidden="true">▤</span>
                <h3>No demo orders yet</h3>
                <p>Completed demo checkout orders will appear here.</p>
              </div>
            ) : (
              <div className="order-history-list">
                {orders.map((order) => (
                  <button type="button" className="order-history-card" key={order.id} onClick={() => onSelectOrder(order)}>
                    <span className="order-history-top">
                      <strong>{order.id}</strong>
                      <span>{formatPrice(order.total)}</span>
                    </span>
                    <span className="order-history-meta">
                      <span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                      <span>{order.items.length} product{order.items.length === 1 ? "" : "s"}</span>
                      <span>{order.paymentMethod}</span>
                    </span>
                    <span className="order-status-badge">{order.status}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.pathname.replace(/\/$/, "") === "/admin");
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minimumRating, setMinimumRating] = useState("0");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [activeView, setActiveView] = useState("catalog");

  const [products, setProducts] = useState(() => normalizeProducts(readStorage(STORAGE_KEYS.products, DEMO_PRODUCTS)));
  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const [cart, setCart] = useState(() => normalizeCart(readStorage(STORAGE_KEYS.cart, []), products));
  const [wishlist, setWishlist] = useState(() => normalizeWishlist(readStorage(STORAGE_KEYS.wishlist, []), products));
  const [user, setUser] = useState(() => normalizeUser(readStorage(STORAGE_KEYS.user, null)));
  const [savedProfile, setSavedProfile] = useState(() => normalizeUser(readStorage(STORAGE_KEYS.profile, null)) || user);
  const [orders, setOrders] = useState(() => normalizeOrders(readStorage(STORAGE_KEYS.orders, []), products));
  const [customers, setCustomers] = useState(() => normalizeCustomers(
    readStorage(STORAGE_KEYS.customers, []),
    [
      normalizeUser(readStorage(STORAGE_KEYS.profile, null)),
      normalizeUser(readStorage(STORAGE_KEYS.user, null))
    ]
  ));
  const [adminSession, setAdminSession] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.adminSession, null);
    return stored?.email === DEMO_ADMIN_EMAIL ? { email: DEMO_ADMIN_EMAIL } : null;
  });
  const customerRecords = useMemo(() => getCustomerRecords(customers, orders), [customers, orders]);
  const [couponCode, setCouponCode] = useState("");
  const [couponDraft, setCouponDraft] = useState("");
  const [couponFeedback, setCouponFeedback] = useState(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authErrors, setAuthErrors] = useState({});
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState(() => user || { name: "", email: "", phone: "", address: normalizeAddress(null) });
  const [profileErrors, setProfileErrors] = useState({});
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutStarted, setCheckoutStarted] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [checkoutDelivery, setCheckoutDelivery] = useState(() => getDeliveryDefaults(user));
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [checkoutError, setCheckoutError] = useState("");
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(Boolean(user));
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const orderSubmitLock = useRef(false);

  const notify = (message, type = "success") => {
    setToast({ message, type, id: Date.now() + Math.random() });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchText.trim().toLocaleLowerCase()), 180);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(window.location.pathname.replace(/\/$/, "") === "/admin");
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.customers, customers);
  }, [customers]);

  useEffect(() => {
    setCart((current) => normalizeCart(current, products));
    setWishlist((current) => normalizeWishlist(current, products));
  }, [products]);

  useEffect(() => {
    if (savedProfile) writeStorage(STORAGE_KEYS.profile, savedProfile);
  }, [savedProfile]);

  useEffect(() => {
    if (user) writeStorage(STORAGE_KEYS.user, user);
    else {
      try {
        localStorage.removeItem(STORAGE_KEYS.user);
      } catch (error) {
        console.error("Could not remove the demo user from localStorage.", error);
      }
    }
  }, [user]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (quickProduct) setQuickProduct(null);
      else if (showAuthModal) setShowAuthModal(false);
      else if (profileOpen) setProfileOpen(false);
      else if (ordersOpen) {
        setOrdersOpen(false);
        setSelectedOrder(null);
      }
      else if (checkoutOpen && checkoutStep < 4) {
        setCheckoutOpen(false);
        setCartOpen(true);
      }
      else if (checkoutOpen) setCheckoutOpen(false);
      else if (cartOpen) setCartOpen(false);
      else if (accountMenuOpen) setAccountMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountMenuOpen, cartOpen, checkoutOpen, checkoutStep, ordersOpen, profileOpen, quickProduct, showAuthModal]);

  const filteredProducts = useMemo(() => {
    const source = activeView === "wishlist"
      ? products.filter((product) => wishlist.includes(product.id))
      : products;
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    const query = debouncedSearch;

    return source
      .filter((product) => category === "all" || product.category === category)
      .filter((product) => {
        if (!query) return true;
        const categoryName = categoryLabel(product.category);
        return `${product.name} ${product.category} ${categoryName}`.toLocaleLowerCase().includes(query);
      })
      .filter((product) => min === null || product.price >= min)
      .filter((product) => max === null || product.price <= max)
      .filter((product) => product.rating >= Number(minimumRating))
      .filter((product) => !inStockOnly || product.stock > 0)
      .sort((first, second) => {
        if (sortBy === "price-asc") return first.price - second.price;
        if (sortBy === "price-desc") return second.price - first.price;
        if (sortBy === "rating") return second.rating - first.rating;
        if (sortBy === "newest") return new Date(second.createdAt) - new Date(first.createdAt);
        return first.id - second.id;
      });
  }, [activeView, category, debouncedSearch, inStockOnly, maxPrice, minPrice, minimumRating, products, sortBy, wishlist]);

  const productCategories = useMemo(
    () => [...new Set(products.map((product) => product.category))]
      .sort((first, second) => categoryLabel(first).localeCompare(categoryLabel(second))),
    [products]
  );
  const cartItems = useMemo(
    () => cart
      .map((item) => {
        const product = productById.get(item.id);
        return product ? { ...product, qty: item.qty } : null;
      })
      .filter(Boolean),
    [cart, productById]
  );
  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.qty, 0), [cartItems]);
  const itemSavings = useMemo(
    () => cartItems.reduce((sum, item) => sum + Math.max(0, item.mrp - item.price) * item.qty, 0),
    [cartItems]
  );
  const couponDiscount = useMemo(() => {
    const coupon = COUPONS[couponCode];
    if (!coupon) return 0;
    if (coupon.minimum && subtotal < coupon.minimum) return 0;
    return Math.min(subtotal, coupon.type === "percentage" ? Math.round(subtotal * coupon.value / 100) : coupon.value);
  }, [couponCode, subtotal]);
  const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const activeFilters = Boolean(
    searchText || category !== "all" || minPrice || maxPrice || minimumRating !== "0" || inStockOnly
  );
  const invalidPriceRange = minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice);

  const persistProducts = (nextProducts) => {
    const normalized = normalizeProducts(nextProducts);
    if (!writeStorage(STORAGE_KEYS.products, normalized)) return false;
    setProducts(normalized);
    return true;
  };

  const updateOrderStatus = (orderId, status) => {
    if (!ORDER_STATUSES.includes(status)) return false;
    const nextOrders = orders.map((order) => order.id === orderId ? { ...order, status } : order);
    if (!writeStorage(STORAGE_KEYS.orders, nextOrders)) return false;
    setOrders(nextOrders);
    return true;
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, "", "/admin");
    setIsAdminRoute(true);
  };

  const returnToStore = () => {
    window.history.pushState({}, "", "/");
    setIsAdminRoute(false);
  };

  const loginAdmin = (emailAddress, submittedPassword) => {
    if (emailAddress.trim().toLowerCase() !== DEMO_ADMIN_EMAIL || submittedPassword !== DEMO_ADMIN_PASSWORD) return false;
    if (!writeStorage(STORAGE_KEYS.adminSession, { email: DEMO_ADMIN_EMAIL })) return false;
    setAdminSession({ email: DEMO_ADMIN_EMAIL });
    return true;
  };

  const logoutAdmin = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.adminSession);
      setAdminSession(null);
      return true;
    } catch (error) {
      console.error("Could not clear the demo admin session.", error);
      return false;
    }
  };

  const upsertCustomer = (customer, previousEmail) => {
    setCustomers((current) => normalizeCustomers(
      [...current.filter((record) => record.email !== customer.email && record.email !== previousEmail), customer]
    ));
  };

  const addToCart = (product) => {
    if (product.stock < 1) {
      notify(`${product.name} is currently out of stock.`, "error");
      return;
    }
    const currentQuantity = cart.find((item) => item.id === product.id)?.qty || 0;
    if (currentQuantity >= product.stock) {
      notify(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available.`, "error");
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...current, { id: product.id, qty: 1 }];
    });
    notify(`${product.name} added to cart.`);
  };

  const updateQuantity = (productId, change) => {
    const product = productById.get(productId);
    const currentQuantity = cart.find((item) => item.id === productId)?.qty || 0;
    if (change > 0 && product && currentQuantity >= product.stock) {
      notify(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available.`, "error");
      return;
    }
    setCart((current) => current
      .map((item) => item.id === productId ? { ...item, qty: item.qty + change } : item)
      .filter((item) => item.qty > 0));
  };

  const removeFromCart = (productId) => {
    setCart((current) => current.filter((item) => item.id !== productId));
    if (couponCode === "SAVE200" && subtotal - (productById.get(productId)?.price || 0) < COUPONS.SAVE200.minimum) {
      setCouponFeedback({ type: "error", message: "SAVE200 needs a cart subtotal of at least ₹2,000." });
    }
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode("");
    setCouponDraft("");
    setCouponFeedback(null);
    notify("Your cart has been cleared.");
  };

  const toggleWishlist = (product) => {
    const isSaved = wishlist.includes(product.id);
    setWishlist((current) => isSaved
      ? current.filter((id) => id !== product.id)
      : [...current, product.id]);
    notify(isSaved ? "Removed from your wishlist." : "Saved to your wishlist.");
  };

  const clearFilters = () => {
    setSearchText("");
    setDebouncedSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setMinimumRating("0");
    setInStockOnly(false);
    setSortBy("featured");
  };

  const applyCoupon = (event) => {
    event.preventDefault();
    const code = couponDraft.trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: "error", message: "Enter a coupon code first." });
      return;
    }
    if (!COUPONS[code]) {
      setCouponFeedback({ type: "error", message: "That coupon code is not valid. Try WELCOME10 or SAVE200." });
      return;
    }
    if (couponCode === code) {
      setCouponFeedback({ type: "error", message: "This coupon is already applied." });
      return;
    }
    if (couponCode) {
      setCouponFeedback({ type: "error", message: "Remove the current coupon before applying another." });
      return;
    }
    if (code === "SAVE200" && subtotal < COUPONS.SAVE200.minimum) {
      setCouponFeedback({ type: "error", message: "SAVE200 is for orders of ₹2,000 or more." });
      return;
    }
    setCouponCode(code);
    setCouponFeedback({
      type: "success",
      message: code === "WELCOME10" ? "WELCOME10 applied: 10% off your cart." : "SAVE200 applied: ₹200 off your cart."
    });
    notify(`${code} coupon applied.`);
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponFeedback({ type: "success", message: "Coupon removed." });
    notify("Coupon removed.");
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setName("");
    setEmail(user?.email || "");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setAuthErrors({});
    setShowAuthModal(true);
    setAccountMenuOpen(false);
  };

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const errors = {};
    if (authMode === "signup" && !name.trim()) errors.name = "Enter your full name.";
    if (!isValidEmail(cleanEmail)) errors.email = "Enter a valid email address.";
    if (authMode === "signup" && !normalizeIndianMobile(phone)) errors.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!password.trim()) errors.password = "Enter your password.";
    if (authMode === "signup" && password.length < 8) errors.password = "Use at least 8 characters for your demo password.";
    if (authMode === "signup" && confirmPassword !== password) errors.confirmPassword = "Your passwords do not match.";
    if (Object.keys(errors).length) {
      setAuthErrors(errors);
      return;
    }

    const storedProfile = normalizeUser(readStorage(STORAGE_KEYS.profile, null)) || savedProfile;
    const existingProfile = storedProfile?.email === cleanEmail ? storedProfile : null;
    const nextUser = authMode === "signup"
      ? {
          name: name.trim(),
          email: cleanEmail,
          phone: normalizeIndianMobile(phone),
          address: existingProfile?.address || normalizeAddress(null)
        }
      : {
          name: existingProfile?.name || cleanEmail.split("@")[0],
          email: cleanEmail,
          phone: existingProfile?.phone || "",
          address: existingProfile?.address || normalizeAddress(null)
        };
    setUser(nextUser);
    setSavedProfile(nextUser);
    upsertCustomer(nextUser);
    setProfileDraft(nextUser);
    setCheckoutDelivery(getDeliveryDefaults(nextUser));
    setSaveAddressToProfile(true);
    setPassword("");
    setConfirmPassword("");
    setShowAuthModal(false);
    setAuthErrors({});
    notify(authMode === "signup" ? `Demo profile created for ${nextUser.name}.` : `Welcome back, ${nextUser.name}.`);
  };

  const handleLogout = () => {
    setUser(null);
    setAccountMenuOpen(false);
    setProfileOpen(false);
    notify("Signed out of your local demo profile.");
  };

  const openProfile = () => {
    setProfileDraft(user || { name: "", email: "", phone: "", address: normalizeAddress(null) });
    setProfileErrors({});
    setProfileOpen(true);
    setAccountMenuOpen(false);
  };

  const saveProfile = () => {
    const errors = {};
    const cleanEmail = profileDraft.email.trim().toLowerCase();
    const normalizedPhone = normalizeIndianMobile(profileDraft.phone);
    if (!profileDraft.name.trim()) errors.name = "Enter your full name.";
    if (!isValidEmail(cleanEmail)) errors.email = "Enter a valid email address.";
    if (!normalizedPhone) errors.phone = "Enter a valid 10-digit Indian mobile number.";
    if (Object.keys(errors).length) {
      setProfileErrors(errors);
      return;
    }

    const nextUser = {
      name: profileDraft.name.trim(),
      email: cleanEmail,
      phone: normalizedPhone,
      address: normalizeAddress(profileDraft.address)
    };
    setUser(nextUser);
    setSavedProfile(nextUser);
    upsertCustomer(nextUser, user?.email);
    setProfileDraft(nextUser);
    setProfileErrors({});
    setProfileOpen(false);
    notify("Your local demo profile was updated.");
  };

  const openOrderHistory = () => {
    setSelectedOrder(null);
    setOrdersOpen(true);
    setAccountMenuOpen(false);
  };

  const startCheckout = () => {
    if (!cartItems.length) {
      notify("Add a product to your cart before checkout.", "error");
      return;
    }
    setCheckoutDelivery(getDeliveryDefaults(user));
    setCheckoutErrors({});
    setCheckoutError("");
    setCheckoutStep(1);
    setPaymentMethod("cod");
    setSaveAddressToProfile(Boolean(user));
    setCheckoutStarted(true);
    setCheckoutOpen(true);
    setCartOpen(false);
  };

  const resumeCheckout = () => {
    if (!cartItems.length) {
      notify("Your cart is empty. Add a product before continuing checkout.", "error");
      return;
    }
    setCheckoutOpen(true);
    setCartOpen(false);
  };

  const returnToCart = () => {
    setCheckoutOpen(false);
    setCartOpen(true);
  };

  const continueDelivery = () => {
    const errors = validateDeliveryDetails(checkoutDelivery);
    setCheckoutErrors(errors);
    if (Object.keys(errors).length) return;

    const normalizedDelivery = {
      ...checkoutDelivery,
      fullName: checkoutDelivery.fullName.trim(),
      mobile: normalizeIndianMobile(checkoutDelivery.mobile),
      email: checkoutDelivery.email.trim().toLowerCase(),
      ...normalizeAddress(checkoutDelivery)
    };
    setCheckoutDelivery(normalizedDelivery);
    if (saveAddressToProfile) {
      const nextUser = {
        name: normalizedDelivery.fullName,
        email: normalizedDelivery.email,
        phone: normalizedDelivery.mobile,
        address: normalizeAddress(normalizedDelivery)
      };
      setUser(nextUser);
      setSavedProfile(nextUser);
      upsertCustomer(nextUser, user?.email);
      setProfileDraft(nextUser);
    }
    setCheckoutErrors({});
    setCheckoutError("");
    setCheckoutStep(2);
  };

  const createDemoOrder = async () => {
    if (orderSubmitLock.current || isSubmittingOrder) return;
    if (!cartItems.length) {
      setCheckoutError("Your cart is empty. Add products before placing a demo order.");
      return;
    }
    const deliveryValidation = validateDeliveryDetails(checkoutDelivery);
    if (Object.keys(deliveryValidation).length) {
      setCheckoutErrors(deliveryValidation);
      setCheckoutStep(1);
      return;
    }

    orderSubmitLock.current = true;
    setIsSubmittingOrder(true);
    setCheckoutError("");
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      const createdAt = new Date().toISOString();
      const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
      const order = {
        id: `QC-DEMO-${Date.now().toString(36).toUpperCase()}-${randomPart}`,
        createdAt,
        items: cartItems.map(({ id, name: productName, image, category, price, qty }) => ({
          id,
          name: productName,
          image,
          category,
          price,
          qty
        })),
        subtotal,
        couponCode,
        couponDiscount,
        deliveryFee,
        total,
        paymentMethod: paymentMethod === "demo-online" ? "Demo Online Payment" : "Cash on Delivery",
        status: "Pending",
        address: {
          ...normalizeAddress(checkoutDelivery),
          fullName: checkoutDelivery.fullName.trim(),
          mobile: normalizeIndianMobile(checkoutDelivery.mobile),
          email: checkoutDelivery.email.trim().toLowerCase()
        }
      };
      const nextOrders = [order, ...orders].slice(0, 100);
      if (!writeStorage(STORAGE_KEYS.orders, nextOrders)) {
        setCheckoutError("This browser could not save the demo order. Your cart has been kept; please try again.");
        return;
      }

      setOrders(nextOrders);
      setConfirmedOrder(order);
      setCart([]);
      setCouponCode("");
      setCouponDraft("");
      setCouponFeedback(null);
      setCheckoutStep(4);
      setCheckoutErrors({});
      notify("Demo order saved. No payment was made.");
    } finally {
      orderSubmitLock.current = false;
      setIsSubmittingOrder(false);
    }
  };

  const continueShoppingAfterOrder = () => {
    setCheckoutOpen(false);
    setCheckoutStarted(false);
    setCheckoutStep(1);
    setConfirmedOrder(null);
    setCheckoutDelivery(getDeliveryDefaults(user));
    setActiveView("catalog");
    notify("You can continue browsing the demo store.");
  };

  const activeQuickProduct = quickProduct ? productById.get(quickProduct.id) || null : null;
  const relatedProducts = activeQuickProduct
    ? products.filter((product) => product.category === activeQuickProduct.category && product.id !== activeQuickProduct.id).slice(0, 3)
    : [];

  if (isAdminRoute) {
    return (
      <AdminDashboard
        adminSession={adminSession}
        products={products}
        orders={orders}
        customers={customerRecords}
        onLogin={loginAdmin}
        onLogout={logoutAdmin}
        onSaveProducts={persistProducts}
        onUpdateOrderStatus={updateOrderStatus}
        onReturnToStore={returnToStore}
      />
    );
  }

  return (
    <>
    <div className="page-shell">
      <div className="promo-strip">
        DEMO STORE · Free delivery over ₹999 · Secure checkout is not enabled
      </div>

      <header className="navbar">
        <div className="nav-inner">
          <a href="#top" className="brand-block" aria-label="QuickCart home">
            <span className="brand-mark">QC</span>
            <span>
              <span className="brand-title">QuickCart</span>
              <span className="brand-sub">Official Tech Store</span>
            </span>
          </a>

          <div className="nav-search">
            <input
              type="search"
              aria-label="Search products by name or category"
              placeholder="Search laptops, phones, audio..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            {searchText && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearchText("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="nav-actions">
            {user ? (
              <div className="account-menu-wrap">
                <button
                  type="button"
                  className="user-menu-trigger"
                  aria-label={`Account: ${user.name}`}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                >
                  <span className="avatar-dot" aria-hidden="true">{user.name[0].toUpperCase()}</span>
                  <span className="user-name">{user.name}</span>
                  <span className="account-caret" aria-hidden="true">⌄</span>
                </button>
                {accountMenuOpen && (
                  <div className="account-menu" role="menu" aria-label="Account options">
                    <div className="account-menu-user">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <button type="button" role="menuitem" onClick={openProfile}>My profile</button>
                    <button type="button" role="menuitem" onClick={openOrderHistory}>
                      Demo order history <span className="account-order-count">{orders.length}</span>
                    </button>
                    <button type="button" role="menuitem" className="account-logout" onClick={handleLogout}>Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <button type="button" className="btn-ghost" onClick={() => openAuth("login")}>Login</button>
                <button type="button" className="btn-primary" onClick={() => openAuth("signup")}>Sign Up</button>
              </div>
            )}
            <button type="button" className="cart-pill" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`}>
              <span>Cart</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="hero-banner">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-tag">NEW SEASON TECH LINEUP 2026</span>
            <h1>Next-Gen Devices. Built for Speed &amp; Creators.</h1>
            <p>
              Discover curated AI laptops, flagship smartphones, and pro-grade accessories with
              transparent pricing and effortless product discovery.
            </p>
            <div className="hero-cta-row">
              <a href="#catalog" className="btn-hero-primary">Explore Store</a>
              <button type="button" className="btn-hero-secondary" onClick={() => setCartOpen(true)}>
                View Cart ({cartCount})
              </button>
            </div>
          </div>
          <div className="hero-stats" aria-label="Store highlights">
            <div className="stat-card"><strong>100%</strong><span>Genuine Warranty</span></div>
            <div className="stat-card"><strong>24 Hr</strong><span>Fast Dispatch</span></div>
            <div className="stat-card"><strong>4.8 ★</strong><span>Customer Rating</span></div>
          </div>
        </div>
      </section>

      <main id="catalog" className="container">
        <div className="catalog-heading">
          <div>
            <span className="eyebrow">CURATED FOR YOU</span>
            <h2>Find your next favourite</h2>
          </div>
          <div className="catalog-trust">Local demo catalog · No real purchases</div>
        </div>

        <div className="view-switch" role="tablist" aria-label="Product views">
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "catalog"}
            className={activeView === "catalog" ? "view-tab active" : "view-tab"}
            onClick={() => setActiveView("catalog")}
          >
            All products <span>{products.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "wishlist"}
            className={activeView === "wishlist" ? "view-tab active" : "view-tab"}
            onClick={() => setActiveView("wishlist")}
          >
            Wishlist <span>{wishlist.length}</span>
          </button>
        </div>

        <section className="filter-panel" aria-label="Filter products">
          <div className="filter-top">
            <div className="category-group" aria-label="Filter by category">
              {[
                { id: "all", label: "All Products" },
                ...productCategories.map((id) => ({ id, label: categoryLabel(id) }))
              ].map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`cat-btn ${category === item.id ? "active" : ""}`}
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="sort-wrap" htmlFor="sort-select">
              <span>Sort by</span>
              <select id="sort-select" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>
          <div className="filter-bottom">
            <fieldset className="price-filter">
              <legend>Price range</legend>
              <label>
                <span className="sr-only">Minimum price</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                />
              </label>
              <span className="range-dash" aria-hidden="true">–</span>
              <label>
                <span className="sr-only">Maximum price</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                />
              </label>
            </fieldset>
            <label className="rating-filter" htmlFor="rating-select">
              <span>Rating</span>
              <select id="rating-select" value={minimumRating} onChange={(event) => setMinimumRating(event.target.value)}>
                <option value="0">Any rating</option>
                <option value="4">4.0+ stars</option>
                <option value="4.5">4.5+ stars</option>
                <option value="4.8">4.8+ stars</option>
              </select>
            </label>
            <label className="availability-filter">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => setInStockOnly(event.target.checked)}
              />
              <span>In stock only</span>
            </label>
            {activeFilters && (
              <button type="button" className="clear-filters" onClick={clearFilters}>Clear all filters</button>
            )}
          </div>
        </section>

        <div className="section-head">
          <div>
            <h2>{activeView === "wishlist" ? "Your wishlist" : "Featured Storefront"}</h2>
            <span className="result-count" aria-live="polite">
              Showing {filteredProducts.length} of {activeView === "wishlist" ? wishlist.length : products.length} products
            </span>
          </div>
          <span className="section-note">Thoughtful tech. Better everyday.</span>
        </div>

        {invalidPriceRange && (
          <p className="filter-error" role="alert">Minimum price must be less than or equal to maximum price.</p>
        )}

        {!invalidPriceRange && filteredProducts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">{activeView === "wishlist" && wishlist.length === 0 ? "♡" : "⌕"}</span>
            <h3>{activeView === "wishlist" && wishlist.length === 0 ? "Your wishlist is waiting" : "No matching products found"}</h3>
            <p>
              {activeView === "wishlist" && wishlist.length === 0
                ? "Save products you love and they will be collected here."
                : "Try another search or loosen your filters to see more products."}
            </p>
            {activeView === "wishlist" && wishlist.length === 0 ? (
              <button type="button" className="btn-primary" onClick={() => setActiveView("catalog")}>Browse products</button>
            ) : (
              <button type="button" className="btn-primary" onClick={clearFilters}>Clear all filters</button>
            )}
          </div>
        ) : !invalidPriceRange ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={wishlist.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={addToCart}
                onQuickView={setQuickProduct}
              />
            ))}
          </div>
        ) : null}
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <div className="footer-brand"><span className="brand-mark">QC</span><h3>QuickCart</h3></div>
            <p className="footer-desc">
              A curated demo storefront for discovering everyday tech. Browse, compare, save favourites,
              and try the local cart without sending personal or payment details.
            </p>
          </div>
          <div>
            <h4>Shop categories</h4>
            <ul className="footer-links">
              {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                <li key={id}><button type="button" onClick={() => { setActiveView("catalog"); setCategory(id); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}>{label}</button></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Demo store</h4>
            <p className="footer-desc">Coupons and cart totals are simulated locally.</p>
            <p className="footer-desc">No payment gateway or order submission is connected.</p>
            <button type="button" className="footer-order-link" onClick={openOrderHistory}>View demo order history</button>
            <button type="button" className="footer-order-link" onClick={navigateToAdmin}>Admin demo sign in</button>
          </div>
        </div>
        <div className="footer-bottom"><span>© 2026 QuickCart Demo Storefront.</span></div>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-header">
              <div>
                <span className="eyebrow">YOUR BAG</span>
                <h2 id="cart-title">Shopping cart <span>({cartCount})</span></h2>
              </div>
              <button type="button" className="icon-close" onClick={() => setCartOpen(false)} aria-label="Close cart">×</button>
            </div>
            <div className="drawer-body">
              {cartItems.length === 0 ? (
                <div className="empty-cart">
                  <span className="empty-icon" aria-hidden="true">🛍</span>
                  <h3>Your cart is taking a break</h3>
                  <p>Add a product to see it here.</p>
                  <button type="button" className="btn-primary" onClick={() => setCartOpen(false)}>Continue shopping</button>
                </div>
              ) : (
                <>
                  <div className="drawer-items">
                    {cartItems.map((item) => (
                      <article key={item.id} className="drawer-item">
                        <ProductImage product={item} className="drawer-thumb" />
                        <div className="drawer-item-info">
                          <strong>{item.name}</strong>
                          <span>{formatPrice(item.price)}</span>
                          <div className="qty-controls" aria-label={`Quantity for ${item.name}`}>
                            <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                            <span aria-live="polite">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label={`Increase ${item.name} quantity`}
                              disabled={item.qty >= item.stock}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="drawer-item-end">
                          <strong className="drawer-line-total">{formatPrice(item.price * item.qty)}</strong>
                          <button type="button" className="remove-item" onClick={() => removeFromCart(item.id)}>Remove</button>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="coupon-box">
                    <div className="coupon-heading">
                      <div><strong>Have a coupon?</strong><span>Demo codes · no real redemption</span></div>
                      {couponCode && <button type="button" className="remove-coupon" onClick={removeCoupon}>Remove</button>}
                    </div>
                    {!couponCode && (
                      <form className="coupon-form" onSubmit={applyCoupon}>
                        <label className="sr-only" htmlFor="coupon-code">Coupon code</label>
                        <input
                          id="coupon-code"
                          type="text"
                          autoComplete="off"
                          placeholder="Enter code"
                          value={couponDraft}
                          onChange={(event) => setCouponDraft(event.target.value)}
                        />
                        <button type="submit" className="btn-ghost">Apply</button>
                      </form>
                    )}
                    <div className="coupon-suggestions">
                      <span>WELCOME10 <small>10% off</small></span>
                      <span>SAVE200 <small>₹200 off ₹2,000+</small></span>
                    </div>
                    {couponFeedback && <p className={`coupon-feedback ${couponFeedback.type}`} role="status">{couponFeedback.message}</p>}
                    {couponCode === "SAVE200" && subtotal < COUPONS.SAVE200.minimum && (
                      <p className="coupon-feedback error" role="status">SAVE200 requires a subtotal of ₹2,000; add more items to use it.</p>
                    )}
                  </div>

                  <div className="cart-summary">
                    <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                    {itemSavings > 0 && <div className="summary-line savings-line"><span>Product savings</span><span>−{formatPrice(itemSavings)}</span></div>}
                    <div className="summary-line">
                      <span>Coupon discount {couponCode && <small>({couponCode})</small>}</span>
                      <span>{couponDiscount > 0 ? `−${formatPrice(couponDiscount)}` : formatPrice(0)}</span>
                    </div>
                    <div className="summary-line">
                      <span>Delivery</span><span className={deliveryFee === 0 ? "free-text" : ""}>{deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}</span>
                    </div>
                    <div className="summary-total"><span>Total payable</span><strong>{formatPrice(total)}</strong></div>
                    {itemSavings + couponDiscount > 0 && (
                      <p className="total-savings">You save {formatPrice(itemSavings + couponDiscount)} on this cart</p>
                    )}
                    <button
                      type="button"
                      className="btn-primary full-btn"
                      onClick={checkoutStarted ? resumeCheckout : startCheckout}
                      disabled={cartItems.length === 0}
                    >
                      {checkoutStarted ? "Return to checkout" : "Proceed to checkout"}
                    </button>
                    <p className="demo-checkout-note">Frontend demo only. No payment details or real order are collected.</p>
                    <button type="button" className="clear-cart" onClick={clearCart}>Clear cart</button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {activeQuickProduct && (
        <QuickView
          product={activeQuickProduct}
          relatedProducts={relatedProducts}
          isSaved={wishlist.includes(activeQuickProduct.id)}
          onClose={() => setQuickProduct(null)}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onSelectRelated={setQuickProduct}
        />
      )}

      {showAuthModal && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setShowAuthModal(false)}>
          <section className="modal-card auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button type="button" className="icon-close modal-close" onClick={() => setShowAuthModal(false)} aria-label="Close sign-in">×</button>
            <div className="modal-tabs" role="tablist" aria-label="Demo account mode">
              <button type="button" role="tab" aria-selected={authMode === "login"} className={authMode === "login" ? "tab active" : "tab"} onClick={() => { setAuthMode("login"); setAuthErrors({}); setPassword(""); setConfirmPassword(""); }}>Login</button>
              <button type="button" role="tab" aria-selected={authMode === "signup"} className={authMode === "signup" ? "tab active" : "tab"} onClick={() => { setAuthMode("signup"); setAuthErrors({}); setPassword(""); setConfirmPassword(""); }}>Sign Up</button>
            </div>
            <span className="eyebrow">LOCAL DEMO PROFILE</span>
            <h2 id="auth-title">{authMode === "login" ? "Welcome back" : "Create your profile"}</h2>
            <p className="muted">Mock authentication only. Your password is used for validation and never saved or sent anywhere.</p>
            <form className="modal-form" noValidate onSubmit={handleAuthSubmit}>
              {authMode === "signup" && (
                <>
                  <TextField id="auth-name" label="Full name" value={name} onChange={setName} error={authErrors.name} autoComplete="name" />
                  <TextField id="auth-phone" label="Indian mobile number" value={phone} onChange={setPhone} error={authErrors.phone} inputMode="tel" autoComplete="tel" maxLength={14} />
                </>
              )}
              <TextField id="auth-email" label="Email address" type="email" value={email} onChange={setEmail} error={authErrors.email} autoComplete="email" />
              <label className="form-field" htmlFor="auth-password">
                <span>Password</span>
                <span className="password-input-wrap">
                  <input
                    id="auth-password"
                    className={`text-input ${authErrors.password ? "has-error" : ""}`}
                    type={showPassword ? "text" : "password"}
                    placeholder={authMode === "signup" ? "At least 8 characters" : "Enter any demo password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                    aria-invalid={Boolean(authErrors.password)}
                    aria-describedby={authErrors.password ? "auth-password-error" : undefined}
                    required
                  />
                  <button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
                {authErrors.password && <span className="field-error" id="auth-password-error" role="alert">{authErrors.password}</span>}
              </label>
              {authMode === "signup" && (
                <TextField
                  id="auth-confirm-password"
                  label="Confirm password"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  error={authErrors.confirmPassword}
                  autoComplete="new-password"
                />
              )}
              <div className="modal-actions">
                <button type="submit" className="btn-primary flex-1">{authMode === "login" ? "Sign in to demo" : "Create demo profile"}</button>
                <button type="button" className="btn-ghost" onClick={() => setShowAuthModal(false)}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {profileOpen && (
        <ProfileModal
          profile={profileDraft}
          errors={profileErrors}
          onChange={(nextProfile) => {
            setProfileDraft(nextProfile);
            setProfileErrors({});
          }}
          onSave={saveProfile}
          onClose={() => setProfileOpen(false)}
          onLogout={handleLogout}
        />
      )}

      {ordersOpen && (
        <OrderHistoryModal
          orders={orders}
          selectedOrder={selectedOrder}
          onSelectOrder={setSelectedOrder}
          onBack={() => setSelectedOrder(null)}
          onClose={() => {
            setOrdersOpen(false);
            setSelectedOrder(null);
          }}
        />
      )}

      {checkoutOpen && (
        <CheckoutFlow
          step={checkoutStep}
          delivery={checkoutDelivery}
          deliveryErrors={checkoutErrors}
          onDeliveryChange={(nextDelivery) => {
            setCheckoutDelivery(nextDelivery);
            setCheckoutErrors({});
          }}
          onContinueDelivery={continueDelivery}
          saveAddress={saveAddressToProfile}
          canSaveAddress={Boolean(user)}
          onSaveAddressChange={setSaveAddressToProfile}
          items={cartItems}
          subtotal={subtotal}
          couponDiscount={couponDiscount}
          deliveryFee={deliveryFee}
          total={total}
          couponCode={couponCode}
          onStepChange={(nextStep) => {
            setCheckoutStep(nextStep);
            setCheckoutError("");
          }}
          onEditCart={returnToCart}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          onSubmitOrder={createDemoOrder}
          isSubmitting={isSubmittingOrder}
          checkoutError={checkoutError}
          order={confirmedOrder}
          onClose={returnToCart}
          onContinueShopping={continueShoppingAfterOrder}
        />
      )}

      {toast && (
        <div className={`toast-pill ${toast.type}`} key={toast.id} role={toast.type === "error" ? "alert" : "status"} aria-live="polite">
          <span className="toast-indicator" aria-hidden="true">{toast.type === "error" ? "!" : "✓"}</span>
          {toast.message}
        </div>
      )}
    </div>
    <ShoppingAssistant
      products={products}
      wishlist={wishlist}
      categoryLabel={categoryLabel}
      formatPrice={formatPrice}
      onAddToCart={addToCart}
      onToggleWishlist={toggleWishlist}
      onViewProduct={setQuickProduct}
    />
    </>
  );
}

export default App;
