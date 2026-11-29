import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const shapes = {
  laptop: `<rect x="112" y="84" width="176" height="106" rx="10" fill="#0f172a" opacity="0.55" stroke="#ffffff" stroke-opacity="0.4"/>
           <rect x="126" y="98" width="148" height="78" rx="5" fill="#ffffff" opacity="0.9"/>
           <rect x="88" y="193" width="224" height="11" rx="5" fill="#ffffff" opacity="0.8"/>`,
  mouse:  `<rect x="162" y="76" width="76" height="128" rx="38" fill="#ffffff" opacity="0.9"/>
           <line x1="200" y1="78" x2="200" y2="122" stroke="#1e1b4b" stroke-width="4"/>
           <rect x="195" y="94" width="10" height="20" rx="5" fill="#c084fc"/>`,
  headset:`<path d="M132 155 v-22 a68 68 0 0 1 136 0 v22" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
           <rect x="118" y="142" width="26" height="50" rx="12" fill="#ffffff"/>
           <rect x="256" y="142" width="26" height="50" rx="12" fill="#ffffff"/>`,
  console:`<rect x="96" y="102" width="208" height="84" rx="18" fill="#ffffff" opacity="0.92"/>
           <circle cx="144" cy="144" r="14" fill="#18181b"/>
           <circle cx="256" cy="134" r="7" fill="#ef4444"/>
           <circle cx="272" cy="148" r="7" fill="#3b82f6"/>
           <circle cx="256" cy="162" r="7" fill="#22c55e"/>
           <circle cx="240" cy="148" r="7" fill="#eab308"/>`,
  phone:  `<rect x="154" y="70" width="92" height="142" rx="16" fill="#ffffff" opacity="0.92"/>
           <rect x="164" y="84" width="72" height="108" rx="6" fill="#0c4a6e" opacity="0.75"/>
           <circle cx="200" cy="201" r="5" fill="#0c4a6e"/>`,
  case:   `<rect x="150" y="68" width="100" height="146" rx="18" fill="none" stroke="#ffffff" stroke-width="9"/>
           <rect x="162" y="80" width="38" height="38" rx="10" fill="#ffffff" opacity="0.85"/>
           <circle cx="175" cy="93" r="6" fill="#27272a"/>
           <circle cx="175" cy="106" r="6" fill="#27272a"/>`,
  desktop:`<rect x="118" y="76" width="164" height="102" rx="8" fill="#ffffff" opacity="0.92"/>
           <rect x="130" y="88" width="140" height="78" rx="4" fill="#172554" opacity="0.75"/>
           <rect x="186" y="178" width="28" height="18" fill="#ffffff" opacity="0.8"/>
           <rect x="162" y="196" width="76" height="8" rx="4" fill="#ffffff"/>`,
  flagship:`<rect x="148" y="68" width="104" height="146" rx="14" fill="#ffffff" opacity="0.94"/>
           <circle cx="172" cy="92" r="8" fill="#1e293b"/>
           <circle cx="172" cy="114" r="8" fill="#1e293b"/>
           <circle cx="172" cy="136" r="8" fill="#1e293b"/>
           <circle cx="192" cy="103" r="6" fill="#4338ca"/>
           <rect x="160" y="156" width="80" height="44" rx="6" fill="#e2e8f0"/>`
};

const makeThumb = (label, shapeKey, bg1, bg2, accent) => {
  const art = shapes[shapeKey] || shapes.laptop;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="240" rx="16" fill="url(#g)"/>
    <circle cx="340" cy="44" r="56" fill="${accent}" opacity="0.18"/>
    <circle cx="64" cy="206" r="68" fill="${accent}" opacity="0.14"/>
    <rect x="28" y="28" width="112" height="26" rx="13" fill="#0f172a" opacity="0.45"/>
    <text x="84" y="45" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="700">${label}</text>
    ${art}
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const users = [
  { id: 1, name: "Demo Shopper", email: "demo@quickcart.in", password: "password123" }
];

const orders = [];

const products = [
  { id: 1, name: "Quick Laptop Pro (AI/ML Edition)", category: "electronics", price: 55000, badge: "Bestseller", image: makeThumb("AI LAPTOP", "laptop", "#0f172a", "#1d4ed8", "#60a5fa") },
  { id: 2, name: "Smart Gaming Mouse RGB", category: "accessories", price: 1500, badge: "Trending", image: makeThumb("RGB MOUSE", "mouse", "#1e1b4b", "#6d28d9", "#c084fc") },
  { id: 3, name: "AI Headset Max ANC", category: "accessories", price: 4500, badge: "New", image: makeThumb("ANC AUDIO", "headset", "#042f2e", "#0f766e", "#2dd4bf") },
  { id: 4, name: "Pro Gaming Console 1TB", category: "electronics", price: 35000, badge: "Hot", image: makeThumb("CONSOLE 1TB", "console", "#18181b", "#b91c1c", "#f87171") },
  { id: 5, name: "AI Smartphone X 5G", category: "mobile", price: 25000, badge: "Popular", image: makeThumb("5G PHONE", "phone", "#0c4a6e", "#0284c7", "#38bdf8") },
  { id: 6, name: "MagSafe Armor Phone Cover", category: "accessories", price: 299, badge: "Value", image: makeThumb("ARMOR CASE", "case", "#27272a", "#52525b", "#a1a1aa") },
  { id: 7, name: "Creator Workstation Desktop", category: "electronics", price: 48000, badge: "Pro", image: makeThumb("WORKSTATION", "desktop", "#172554", "#2563eb", "#93c5fd") },
  { id: 8, name: "Samsung Galaxy S26 Ultra", category: "mobile", price: 129999, badge: "Flagship", image: makeThumb("GALAXY S26", "flagship", "#1e293b", "#4338ca", "#818cf8") }
];

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "QuickCart API" });
});

app.get("/api/products", (req, res) => {
  const category = (req.query.category || "all").toLowerCase();
  const q = (req.query.q || "").toLowerCase().trim();

  const filtered = products.filter((item) => {
    const matchCat = category === "all" || item.category.toLowerCase() === category;
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  res.json({ products: filtered });
});

app.post("/api/auth/signup", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: "Account already exists. Please login." });
  }

  const newUser = {
    id: users.length + 1,
    name: (name && name.trim()) || email.split("@")[0],
    email: email.trim(),
    password
  };
  users.push(newUser);

  res.status(201).json({
    message: "Account created successfully.",
    user: { id: newUser.id, name: newUser.name, email: newUser.email }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (found && found.password !== password) {
    return res.status(401).json({ message: "Incorrect password." });
  }

  const activeUser = found || {
    id: Date.now(),
    name: email.split("@")[0],
    email: email.trim()
  };

  res.json({
    message: "Logged in successfully.",
    user: { id: activeUser.id, name: activeUser.name, email: activeUser.email }
  });
});

app.post("/api/orders", (req, res) => {
  const { items, address, user } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Cart is empty." });
  }
  if (!address || !address.trim()) {
    return res.status(400).json({ message: "Delivery address is required." });
  }

  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
  const order = {
    orderId: "QC-" + Math.floor(100000 + Math.random() * 900000),
    items,
    address: address.trim(),
    user: user || null,
    total,
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  res.status(201).json({
    message: `Order ${order.orderId} confirmed for ₹${total.toLocaleString("en-IN")}!`,
    order
  });
});

app.listen(PORT, () => {
  console.log(`QuickCart backend running on http://localhost:${PORT}`);
});