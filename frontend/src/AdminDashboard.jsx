import { useEffect, useMemo, useState } from "react";

export const DEMO_ADMIN_EMAIL = "admin@quickcart.demo";
export const DEMO_ADMIN_PASSWORD = "QuickCartDemo5!";

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const LOW_STOCK_THRESHOLD = 5;

function formatPrice(value) {
  return `₹${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getCategoryLabel(value) {
  const knownCategories = {
    electronics: "Electronics",
    mobile: "Smartphones",
    accessories: "Accessories"
  };
  if (knownCategories[value]) return knownCategories[value];
  return String(value || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isValidImageUrl(value) {
  if (!value) return true;
  return /^https?:\/\/\S+$/i.test(value.trim())
    || /^data:image\/svg\+xml;charset=UTF-8,/i.test(value.trim());
}

function getOrderCustomerEmail(order) {
  return typeof order.address?.email === "string" ? order.address.email.trim().toLowerCase() : "";
}

function ProductEditor({ product, categories, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    name: product?.name || "",
    price: product ? String(product.price) : "",
    category: product?.category || categories[0] || "",
    stock: product ? String(product.stock) : "0",
    description: product?.description || product?.specs || "",
    image: product?.image?.startsWith("http") ? product.image : ""
  }));
  const [errors, setErrors] = useState({});

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const submit = (event) => {
    event.preventDefault();
    const price = Number(form.price);
    const stock = Number(form.stock);
    const category = form.category.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const errorsFound = {};
    if (!form.name.trim()) errorsFound.name = "Enter a product name.";
    if (!Number.isFinite(price) || price <= 0 || price > 1000000000) errorsFound.price = "Enter a price greater than zero.";
    if (!category) errorsFound.category = "Enter a category using letters or numbers.";
    if (!form.stock.trim() || !Number.isInteger(stock) || stock < 0 || stock > 1000000) errorsFound.stock = "Enter a whole stock quantity from 0 to 1,000,000.";
    if (!form.description.trim()) errorsFound.description = "Enter a product description.";
    if (!isValidImageUrl(form.image)) errorsFound.image = "Use an image URL beginning with http:// or https://.";
    if (Object.keys(errorsFound).length) {
      setErrors(errorsFound);
      return;
    }

    onSave({
      ...(product || {}),
      id: product?.id,
      name: form.name.trim(),
      price,
      mrp: Math.max(Number(product?.mrp) || price, price),
      category,
      stock,
      description: form.description.trim(),
      specs: form.description.trim(),
      image: form.image.trim() || product?.image || "",
      rating: product?.rating ?? 4.5,
      reviews: product?.reviews ?? 0,
      badge: product?.badge || "New",
      createdAt: product?.createdAt || new Date().toISOString().slice(0, 10)
    });
  };

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal admin-product-modal" role="dialog" aria-modal="true" aria-labelledby="admin-product-title">
        <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close product editor">×</button>
        <span className="admin-eyebrow">PRODUCT MANAGEMENT</span>
        <h2 id="admin-product-title">{product ? "Edit product" : "Add a product"}</h2>
        <p className="admin-muted">Changes are saved to this browser and appear in the customer catalog.</p>
        <form className="admin-product-form" noValidate onSubmit={submit}>
          <label className="admin-field admin-field-wide">
            <span>Product name</span>
            <input autoFocus value={form.name} onChange={update("name")} aria-invalid={Boolean(errors.name)} />
            {errors.name && <small role="alert">{errors.name}</small>}
          </label>
          <label className="admin-field">
            <span>Price (₹)</span>
            <input type="number" min="0.01" step="0.01" value={form.price} onChange={update("price")} aria-invalid={Boolean(errors.price)} />
            {errors.price && <small role="alert">{errors.price}</small>}
          </label>
          <label className="admin-field">
            <span>Category</span>
            <input list="admin-category-options" value={form.category} onChange={update("category")} aria-invalid={Boolean(errors.category)} />
            <datalist id="admin-category-options">
              {categories.map((category) => <option key={category} value={category} />)}
            </datalist>
            {errors.category && <small role="alert">{errors.category}</small>}
          </label>
          <label className="admin-field">
            <span>Stock quantity</span>
            <input type="number" min="0" max="1000000" step="1" value={form.stock} onChange={update("stock")} aria-invalid={Boolean(errors.stock)} />
            {errors.stock && <small role="alert">{errors.stock}</small>}
          </label>
          <label className="admin-field admin-field-wide">
            <span>Description</span>
            <textarea rows="3" value={form.description} onChange={update("description")} aria-invalid={Boolean(errors.description)} />
            {errors.description && <small role="alert">{errors.description}</small>}
          </label>
          <label className="admin-field admin-field-wide">
            <span>Image URL <em>(optional)</em></span>
            <input type="url" placeholder="https://example.com/product.jpg" value={form.image} onChange={update("image")} aria-invalid={Boolean(errors.image)} />
            <small>{errors.image || "Leave blank to keep the current image or use the QuickCart fallback."}</small>
          </label>
          <div className="admin-modal-actions admin-field-wide">
            <button type="button" className="admin-button admin-button-light" onClick={onClose}>Cancel</button>
            <button type="submit" className="admin-button admin-button-primary">{product ? "Save changes" : "Create product"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function InventoryStockRow({ product, onSave }) {
  const [stock, setStock] = useState(String(product.stock));
  const [error, setError] = useState("");

  useEffect(() => setStock(String(product.stock)), [product.stock]);

  const submit = (event) => {
    event.preventDefault();
    const quantity = Number(stock);
    if (!stock.trim() || !Number.isInteger(quantity) || quantity < 0 || quantity > 1000000) {
      setError("Use a whole number from 0 to 1,000,000.");
      return;
    }
    if (onSave(product.id, quantity)) setError("");
    else setError("Could not save this inventory update.");
  };

  return (
    <tr>
      <td><strong>{product.name}</strong><small>{getCategoryLabel(product.category)}</small></td>
      <td><span className={`admin-stock-badge ${product.stock === 0 ? "out" : product.stock <= LOW_STOCK_THRESHOLD ? "low" : "available"}`}>
        {product.stock === 0 ? "Out of stock" : product.stock <= LOW_STOCK_THRESHOLD ? "Low stock" : "In stock"}
      </span></td>
      <td>
        <form className="admin-stock-form" onSubmit={submit}>
          <label className="sr-only" htmlFor={`stock-${product.id}`}>Stock for {product.name}</label>
          <input id={`stock-${product.id}`} type="number" min="0" max="1000000" step="1" value={stock} onChange={(event) => { setStock(event.target.value); setError(""); }} />
          <button type="submit" className="admin-button admin-button-light">Update</button>
          {error && <small className="admin-inline-error" role="alert">{error}</small>}
        </form>
      </td>
    </tr>
  );
}

function EmptyTableState({ children, columns }) {
  return <tr><td className="admin-table-empty" colSpan={columns}>{children}</td></tr>;
}

function AdminLogin({ onLogin, onReturnToStore }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter both the demo admin email and password.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (email.trim().toLowerCase() !== DEMO_ADMIN_EMAIL || password !== DEMO_ADMIN_PASSWORD) {
      setError("Those demo admin credentials do not match. Use the credentials shown below.");
      return;
    }
    if (!onLogin(email, password)) {
      setError("Could not save your demo admin session in this browser. Check storage access and try again.");
      return;
    }
    setError("");
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-brand"><span className="admin-brand-mark">QC</span><span>QuickCart <small>ADMIN DEMO</small></span></div>
        <span className="admin-eyebrow">SEPARATE ADMIN ACCESS</span>
        <h1 id="admin-login-title">Welcome to the demo dashboard</h1>
        <p className="admin-muted">This is frontend-only demonstration access. It is not production authentication and does not provide real security.</p>
        <div className="admin-credentials" aria-label="Demo credentials">
          <span><small>Demo email</small><strong>{DEMO_ADMIN_EMAIL}</strong></span>
          <span><small>Demo password</small><strong>{DEMO_ADMIN_PASSWORD}</strong></span>
        </div>
        <form className="admin-login-form" noValidate onSubmit={submit}>
          <label className="admin-field">
            <span>Email address</span>
            <input type="email" autoComplete="username" required value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} />
          </label>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button type="submit" className="admin-button admin-button-primary admin-login-submit">Sign in to admin demo</button>
        </form>
        <button type="button" className="admin-back-store" onClick={onReturnToStore}>← Return to customer storefront</button>
      </section>
    </main>
  );
}

export default function AdminDashboard({
  adminSession,
  products,
  orders,
  customers,
  onLogin,
  onLogout,
  onSaveProducts,
  onUpdateOrderStatus,
  onReturnToStore
}) {
  const [section, setSection] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [productQuery, setProductQuery] = useState("");
  const [productCategory, setProductCategory] = useState("all");
  const [orderQuery, setOrderQuery] = useState("");
  const [orderStatus, setOrderStatus] = useState("all");
  const [customerQuery, setCustomerQuery] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [productEditorOpen, setProductEditorOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const categories = useMemo(() => [...new Set(products.map((product) => product.category))].sort(), [products]);
  const filteredProducts = useMemo(() => products.filter((product) => {
    const query = productQuery.trim().toLowerCase();
    return (!query || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query))
      && (productCategory === "all" || product.category === productCategory);
  }), [productCategory, productQuery, products]);
  const filteredOrders = useMemo(() => orders.filter((order) => {
    const queryMatches = !orderQuery.trim() || order.id.toLowerCase().includes(orderQuery.trim().toLowerCase());
    return queryMatches && (orderStatus === "all" || order.status === orderStatus);
  }), [orderQuery, orderStatus, orders]);
  const filteredCustomers = useMemo(() => customers.filter((customer) => (
    `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(customerQuery.trim().toLowerCase())
  )), [customerQuery, customers]);

  const statusCounts = useMemo(() => ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length
  })), [orders]);
  const demoRevenue = useMemo(
    () => orders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0),
    [orders]
  );
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD).length;
  const outOfStockCount = products.filter((product) => product.stock === 0).length;

  const monthlyRevenue = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let offset = 5; offset >= 0; offset -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
      months.push({
        key,
        label: month.toLocaleDateString("en-IN", { month: "short" }),
        value: orders
          .filter((order) => order.status !== "Cancelled" && order.createdAt.slice(0, 7) === key)
          .reduce((sum, order) => sum + order.total, 0)
      });
    }
    return months;
  }, [orders]);
  const maxMonthlyRevenue = Math.max(1, ...monthlyRevenue.map((month) => month.value));

  const bestSellingProducts = useMemo(() => {
    const salesById = new Map();
    orders.filter((order) => order.status !== "Cancelled").forEach((order) => {
      order.items.forEach((item) => {
        const sale = salesById.get(item.id) || { quantity: 0, name: item.name, category: item.category || "" };
        sale.quantity += item.qty;
        salesById.set(item.id, sale);
      });
    });
    return [...salesById]
      .map(([id, sale]) => ({
        product: products.find((product) => product.id === id) || {
          name: sale.name,
          category: sale.category || "Archived product"
        },
        id,
        quantity: sale.quantity
      }))
      .sort((first, second) => second.quantity - first.quantity)
      .slice(0, 5);
  }, [orders, products]);
  const categoryDistribution = useMemo(() => {
    const counts = new Map();
    products.forEach((product) => counts.set(product.category, (counts.get(product.category) || 0) + 1));
    return [...counts].sort((first, second) => second[1] - first[1]);
  }, [products]);
  const maxCategoryCount = Math.max(1, ...categoryDistribution.map(([, count]) => count));

  const showToast = (message, type = "success") => {
    setToast({ message, type, id: Date.now() + Math.random() });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!productEditorOpen && !pendingDelete && !selectedOrder && !selectedCustomer) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (selectedOrder) setSelectedOrder(null);
      else if (selectedCustomer) setSelectedCustomer(null);
      else if (pendingDelete) setPendingDelete(null);
      else setProductEditorOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pendingDelete, productEditorOpen, selectedCustomer, selectedOrder]);

  if (!adminSession) return <AdminLogin onLogin={onLogin} onReturnToStore={onReturnToStore} />;

  const addProduct = () => {
    setEditingProduct(null);
    setProductEditorOpen(true);
  };

  const editProduct = (product) => {
    setEditingProduct(product);
    setProductEditorOpen(true);
  };

  const saveProduct = (draft) => {
    const productId = editingProduct?.id || Math.max(0, ...products.map((product) => product.id)) + 1;
    const nextProduct = { ...draft, id: productId };
    const nextProducts = editingProduct
      ? products.map((product) => product.id === productId ? nextProduct : product)
      : [...products, nextProduct];
    if (!onSaveProducts(nextProducts)) {
      showToast("Could not save product changes in this browser.", "error");
      return;
    }
    setProductEditorOpen(false);
    setEditingProduct(null);
    showToast(editingProduct ? "Product updated in the customer catalog." : "Product added to the customer catalog.");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const nextProducts = products.filter((product) => product.id !== pendingDelete.id);
    if (!onSaveProducts(nextProducts)) {
      showToast("Could not delete this product in this browser.", "error");
      return;
    }
    setPendingDelete(null);
    showToast("Product deleted from the customer catalog.");
  };

  const updateInventory = (productId, stock) => {
    const nextProducts = products.map((product) => product.id === productId ? { ...product, stock } : product);
    if (!onSaveProducts(nextProducts)) {
      showToast("Inventory could not be saved.", "error");
      return false;
    }
    showToast("Inventory updated and synced with the customer catalog.");
    return true;
  };

  const changeOrderStatus = (orderId, status) => {
    if (!onUpdateOrderStatus(orderId, status)) {
      showToast("Order status could not be saved.", "error");
      return;
    }
    setSelectedOrder((current) => current?.id === orderId ? { ...current, status } : current);
    showToast(`Demo order marked ${status.toLowerCase()}.`);
  };

  const signOut = () => {
    if (onLogout()) showToast("Admin demo session ended.");
    else showToast("Could not clear the admin demo session.", "error");
  };

  const navigation = [
    { id: "overview", label: "Overview", icon: "▦" },
    { id: "products", label: "Products", icon: "□" },
    { id: "orders", label: "Demo orders", icon: "▤" },
    { id: "customers", label: "Customers", icon: "♙" },
    { id: "inventory", label: "Inventory", icon: "▥" }
  ];

  const pageTitles = {
    overview: ["Overview", "A live snapshot of this browser's demo storefront."],
    products: ["Product management", "Manage products shown in the customer storefront."],
    orders: ["Demo order management", "Search, review, and update local demo orders."],
    customers: ["Demo customers", "Customer profile and order-contact data only. Passwords are never stored here."],
    inventory: ["Inventory management", "Update stock levels shared with the customer catalog."]
  };
  const [pageTitle, pageDescription] = pageTitles[section];

  const selectSection = (nextSection) => {
    setSection(nextSection);
    setMobileNavOpen(false);
  };

  const ordersForCustomer = (customer) => orders.filter(
    (order) => getOrderCustomerEmail(order) === customer.email.toLowerCase()
  );

  return (
    <div className="admin-app">
      {mobileNavOpen && <button className="admin-mobile-scrim" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`admin-sidebar ${mobileNavOpen ? "is-open" : ""}`} aria-label="Admin navigation">
        <button type="button" className="admin-sidebar-brand" onClick={() => selectSection("overview")}>
          <span className="admin-brand-mark">QC</span>
          <span>QuickCart<small>ADMIN DEMO</small></span>
        </button>
        <span className="admin-nav-caption">WORKSPACE</span>
        <nav className="admin-nav">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`admin-nav-item ${section === item.id ? "active" : ""}`}
              aria-current={section === item.id ? "page" : undefined}
              onClick={() => selectSection(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span>{item.label}
              {item.id === "orders" && <small>{orders.length}</small>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <span>DEMO ENVIRONMENT</span>
          <p>Changes are stored only in this browser. No backend or payment service is connected.</p>
        </div>
        <button type="button" className="admin-sidebar-store-link" onClick={onReturnToStore}>← Customer storefront</button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-mobile-menu"
            aria-label="Open admin navigation"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >☰</button>
          <div className="admin-breadcrumb"><span>QuickCart</span><b>/</b><strong>{pageTitle}</strong></div>
          <div className="admin-topbar-actions">
            <span className="admin-demo-chip"><i /> DEMO DATA</span>
            <span className="admin-avatar" aria-hidden="true">A</span>
            <button type="button" className="admin-signout" onClick={signOut}>Sign out</button>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div><span className="admin-eyebrow">QUICKCART MANAGEMENT</span><h1>{pageTitle}</h1><p>{pageDescription}</p></div>
            {section === "products" && <button type="button" className="admin-button admin-button-primary" onClick={addProduct}>＋ Add product</button>}
          </div>

          {section === "overview" && (
            <>
              <section className="admin-metric-grid" aria-label="Demo store statistics">
                <MetricCard label="Total products" value={products.length} detail="In the local catalog" icon="□" tone="blue" />
                <MetricCard label="Demo orders" value={orders.length} detail="Saved in this browser" icon="▤" tone="violet" />
                <MetricCard label="Demo customers" value={customers.length} detail="Profiles and order contacts" icon="♙" tone="mint" />
                <MetricCard label="Demo revenue" value={formatPrice(demoRevenue)} detail="Order value, excluding cancelled" icon="₹" tone="amber" />
                <MetricCard label="Pending orders" value={statusCounts.find((item) => item.status === "Pending")?.count || 0} detail="Awaiting processing" icon="◷" tone="amber" />
                <MetricCard label="Completed orders" value={statusCounts.find((item) => item.status === "Delivered")?.count || 0} detail="Marked delivered" icon="✓" tone="mint" />
                <MetricCard label="Low-stock products" value={lowStockCount} detail={`1–${LOW_STOCK_THRESHOLD} units on hand`} icon="!" tone="rose" />
              </section>

              <section className="admin-chart-grid">
                <article className="admin-panel admin-revenue-panel">
                  <div className="admin-panel-heading"><div><h2>Demo revenue summary</h2><p>Order value by month · cancelled orders excluded</p></div><span className="admin-panel-tag">LOCAL</span></div>
                  {orders.length === 0 ? <EmptyState title="No order data yet" text="Revenue summaries will appear after demo orders are placed." /> : (
                    <div className="admin-revenue-chart" aria-label="Demo order value by month">
                      {monthlyRevenue.map((month) => (
                        <div className="admin-revenue-column" key={month.key} title={`${month.label}: ${formatPrice(month.value)}`}>
                          <span>{month.value > 0 ? formatPrice(month.value) : "—"}</span>
                          <div className="admin-revenue-track"><i style={{ height: `${Math.max(month.value > 0 ? 8 : 0, month.value / maxMonthlyRevenue * 100)}%` }} /></div>
                          <small>{month.label}</small>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="admin-revenue-total"><span>Total demo revenue</span><strong>{formatPrice(demoRevenue)}</strong></div>
                </article>
                <article className="admin-panel">
                  <div className="admin-panel-heading"><div><h2>Orders by status</h2><p>Current local order workflow</p></div></div>
                  {orders.length === 0 ? <EmptyState title="No demo orders yet" text="Order status distribution will appear here." /> : (
                    <div className="admin-status-chart">
                      {statusCounts.map(({ status, count }) => (
                        <div className="admin-status-row" key={status}>
                          <span>{status}</span>
                          <div className="admin-status-track"><i className={`status-${status.toLowerCase()}`} style={{ width: `${orders.length ? count / orders.length * 100 : 0}%` }} /></div>
                          <strong>{count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
                <article className="admin-panel">
                  <div className="admin-panel-heading"><div><h2>Best-selling products</h2><p>Units on non-cancelled demo orders</p></div></div>
                  {bestSellingProducts.length === 0 ? <EmptyState title="No product sales yet" text="Best sellers will appear after a demo order is created." /> : (
                    <ol className="admin-best-sellers">
                      {bestSellingProducts.map(({ product, id, quantity }, index) => (
                        <li key={id}><span className="admin-rank">{String(index + 1).padStart(2, "0")}</span><span><strong>{product.name}</strong><small>{getCategoryLabel(product.category)}</small></span><b>{quantity} sold</b></li>
                      ))}
                    </ol>
                  )}
                </article>
                <article className="admin-panel">
                  <div className="admin-panel-heading"><div><h2>Product categories</h2><p>Share of the active catalog</p></div></div>
                  {categoryDistribution.length === 0 ? <EmptyState title="No products available" text="Category data will appear when products are added." /> : (
                    <div className="admin-category-chart">
                      {categoryDistribution.map(([category, count], index) => (
                        <div className="admin-category-row" key={category}>
                          <span>{getCategoryLabel(category)}</span>
                          <div className="admin-category-track"><i className={`category-color-${index % 4}`} style={{ width: `${count / maxCategoryCount * 100}%` }} /></div>
                          <strong>{count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </section>

              <section className="admin-panel admin-recent-panel">
                <div className="admin-panel-heading"><div><h2>Recent demo orders</h2><p>Latest local order activity</p></div><button type="button" className="admin-text-button" onClick={() => selectSection("orders")}>View all orders →</button></div>
                <OrderTable orders={orders.slice(0, 5)} onSelect={setSelectedOrder} onStatusChange={changeOrderStatus} emptyMessage="New demo orders will appear here." />
              </section>
            </>
          )}

          {section === "products" && (
            <section className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search products" placeholder="Search product name or category" value={productQuery} onChange={(event) => setProductQuery(event.target.value)} /></label>
                <label className="admin-select-field"><span>Category</span><select aria-label="Filter products by category" value={productCategory} onChange={(event) => setProductCategory(event.target.value)}>
                  <option value="all">All categories</option>{categories.map((category) => <option key={category} value={category}>{getCategoryLabel(category)}</option>)}
                </select></label>
                <span className="admin-result-count">{filteredProducts.length} of {products.length} products</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td><div className="admin-product-cell"><img src={product.image} alt="" /><span><strong>{product.name}</strong><small>{product.description}</small></span></div></td>
                        <td>{getCategoryLabel(product.category)}</td><td>{formatPrice(product.price)}</td>
                        <td><span className={`admin-stock-badge ${product.stock === 0 ? "out" : product.stock <= LOW_STOCK_THRESHOLD ? "low" : "available"}`}>{product.stock}</span></td>
                        <td><div className="admin-row-actions"><button type="button" className="admin-button admin-button-light" onClick={() => editProduct(product)}>Edit</button><button type="button" className="admin-button admin-button-danger-light" onClick={() => setPendingDelete(product)}>Delete</button></div></td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && <EmptyTableState columns={5}>{products.length ? "No products match your search." : "No products in the catalog yet. Add one to get started."}</EmptyTableState>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === "orders" && (
            <section className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search orders by order ID" placeholder="Search demo order ID" value={orderQuery} onChange={(event) => setOrderQuery(event.target.value)} /></label>
                <label className="admin-select-field"><span>Status</span><select aria-label="Filter orders by status" value={orderStatus} onChange={(event) => setOrderStatus(event.target.value)}>
                  <option value="all">All statuses</option>{ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select></label>
                <span className="admin-result-count">{filteredOrders.length} of {orders.length} orders</span>
              </div>
              <div className="admin-table-wrap">
                <OrderTable orders={filteredOrders} onSelect={setSelectedOrder} onStatusChange={changeOrderStatus} emptyMessage={orders.length ? "No orders match your search or status filter." : "No demo orders have been placed yet."} />
              </div>
            </section>
          )}

          {section === "customers" && (
            <section className="admin-panel">
              <div className="admin-toolbar">
                <label className="admin-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search customers" placeholder="Search name, email or phone" value={customerQuery} onChange={(event) => setCustomerQuery(event.target.value)} /></label>
                <span className="admin-result-count">{filteredCustomers.length} demo customers</span>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Demo spend</th><th>History</th></tr></thead>
                  <tbody>
                    {filteredCustomers.map((customer) => {
                      const customerOrders = ordersForCustomer(customer);
                      const spend = customerOrders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);
                      return <tr key={customer.email}>
                        <td><strong>{customer.name}</strong></td><td>{customer.email}</td><td>{customer.phone || "—"}</td>
                        <td>{customerOrders.length}</td><td>{formatPrice(spend)}</td>
                        <td><button type="button" className="admin-text-button" onClick={() => setSelectedCustomer(customer)}>View history</button></td>
                      </tr>;
                    })}
                    {filteredCustomers.length === 0 && <EmptyTableState columns={6}>{customers.length ? "No customers match your search." : "No demo customer profiles or order contacts yet."}</EmptyTableState>}
                  </tbody>
                </table>
              </div>
              <p className="admin-data-footnote">Only demo profile and order-contact details are shown. Passwords and authentication secrets are never stored or displayed.</p>
            </section>
          )}

          {section === "inventory" && (
            <section className="admin-panel">
              <div className="admin-inventory-summary">
                <div><span>Tracked products</span><strong>{products.length}</strong></div>
                <div><span>Low stock (1–{LOW_STOCK_THRESHOLD} units)</span><strong>{lowStockCount}</strong></div>
                <div><span>Out of stock</span><strong>{outOfStockCount}</strong></div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Availability</th><th>Update quantity</th></tr></thead>
                  <tbody>
                    {products.map((product) => <InventoryStockRow key={product.id} product={product} onSave={updateInventory} />)}
                    {products.length === 0 && <EmptyTableState columns={3}>Add products before managing inventory.</EmptyTableState>}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {productEditorOpen && <ProductEditor product={editingProduct} categories={categories} onSave={saveProduct} onClose={() => setProductEditorOpen(false)} />}
      {pendingDelete && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setPendingDelete(null)}>
          <section className="admin-modal admin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="admin-delete-title">
            <span className="admin-confirm-icon">!</span>
            <h2 id="admin-delete-title">Delete this product?</h2>
            <p><strong>{pendingDelete.name}</strong> will be removed from the customer catalog. Existing demo order records will remain unchanged.</p>
            <div className="admin-modal-actions"><button type="button" className="admin-button admin-button-light" onClick={() => setPendingDelete(null)}>Keep product</button><button type="button" className="admin-button admin-button-danger" onClick={confirmDelete}>Delete product</button></div>
          </section>
        </div>
      )}
      {selectedOrder && <OrderDetails order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusChange={changeOrderStatus} />}
      {selectedCustomer && <CustomerHistory customer={selectedCustomer} orders={ordersForCustomer(selectedCustomer)} onClose={() => setSelectedCustomer(null)} onSelectOrder={(order) => { setSelectedCustomer(null); setSelectedOrder(order); }} />}
      {toast && <div className={`admin-toast ${toast.type}`} key={toast.id} role={toast.type === "error" ? "alert" : "status"}><span aria-hidden="true">{toast.type === "error" ? "!" : "✓"}</span>{toast.message}</div>}
    </div>
  );
}

function MetricCard({ label, value, detail, icon, tone }) {
  return <article className="admin-metric-card"><span className={`admin-metric-icon ${tone}`} aria-hidden="true">{icon}</span><span className="admin-metric-label">{label}</span><strong className="admin-metric-value">{value}</strong><small>{detail}</small></article>;
}

function EmptyState({ title, text }) {
  return <div className="admin-chart-empty"><span aria-hidden="true">◌</span><strong>{title}</strong><p>{text}</p></div>;
}

function OrderTable({ orders, onSelect, onStatusChange, emptyMessage }) {
  return (
    <table className="admin-table">
      <thead><tr><th>Demo order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Details</th></tr></thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td><strong className="admin-order-id">{order.id}</strong></td>
            <td><span className="admin-customer-name">{order.address.fullName || "Demo customer"}</span><small>{order.address.email || "No email provided"}</small></td>
            <td>{formatDate(order.createdAt)}</td><td><strong>{formatPrice(order.total)}</strong></td>
            <td><select className={`admin-status-select status-${order.status.toLowerCase()}`} aria-label={`Status for ${order.id}`} value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value)}>
              {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select></td>
            <td><button type="button" className="admin-text-button" onClick={() => onSelect(order)}>View details</button></td>
          </tr>
        ))}
        {orders.length === 0 && <EmptyTableState columns={6}>{emptyMessage}</EmptyTableState>}
      </tbody>
    </table>
  );
}

function OrderDetails({ order, onClose, onStatusChange }) {
  const address = order.address;
  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal admin-details-modal" role="dialog" aria-modal="true" aria-labelledby="admin-order-title">
        <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close order details">×</button>
        <span className="admin-eyebrow">DEMO ORDER DETAILS</span><h2 id="admin-order-title">{order.id}</h2>
        <div className="admin-order-meta"><span>Placed {formatDate(order.createdAt)}</span><strong>{formatPrice(order.total)}</strong></div>
        <div className="admin-detail-status"><label htmlFor="admin-order-status">Demo order status</label><select id="admin-order-status" value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value)}>
          {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select></div>
        <h3>Items</h3>
        <div className="admin-order-items">
          {order.items.map((item) => <div key={`${order.id}-${item.id}`}><img src={item.image} alt="" /><span><strong>{item.name}</strong><small>{item.qty} × {formatPrice(item.price)}</small></span><b>{formatPrice(item.qty * item.price)}</b></div>)}
        </div>
        <div className="admin-order-total"><span>Subtotal</span><strong>{formatPrice(order.subtotal)}</strong></div>
        {order.couponDiscount > 0 && <div className="admin-order-total"><span>Demo coupon ({order.couponCode})</span><strong>−{formatPrice(order.couponDiscount)}</strong></div>}
        <div className="admin-order-total"><span>Delivery</span><strong>{order.deliveryFee ? formatPrice(order.deliveryFee) : "FREE"}</strong></div>
        <div className="admin-order-total grand"><span>Demo total</span><strong>{formatPrice(order.total)}</strong></div>
        <h3>Delivery details</h3>
        <address className="admin-order-address">
          <strong>{address.fullName || "Demo customer"}</strong>
          <span>{address.email}</span><span>{address.mobile}</span>
          {[address.house, address.street, address.landmark, address.city, address.state, address.pincode].filter(Boolean).join(", ")}
        </address>
        <p className="admin-data-footnote">Payment method: {order.paymentMethod}. This is a local demo record; no payment was collected.</p>
      </section>
    </div>
  );
}

function CustomerHistory({ customer, orders, onClose, onSelectOrder }) {
  const demoSpend = orders.filter((order) => order.status !== "Cancelled").reduce((sum, order) => sum + order.total, 0);
  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal admin-details-modal" role="dialog" aria-modal="true" aria-labelledby="admin-customer-title">
        <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close customer history">×</button>
        <span className="admin-eyebrow">DEMO CUSTOMER</span><h2 id="admin-customer-title">{customer.name}</h2>
        <div className="admin-customer-profile"><span>{customer.email}</span><span>{customer.phone || "No phone on profile"}</span></div>
        <div className="admin-customer-stats"><div><small>Total orders</small><strong>{orders.length}</strong></div><div><small>Demo spend</small><strong>{formatPrice(demoSpend)}</strong></div></div>
        <h3>Order history</h3>
        {orders.length ? <div className="admin-customer-orders">{orders.map((order) => <button type="button" key={order.id} onClick={() => onSelectOrder(order)}><span><strong>{order.id}</strong><small>{formatDate(order.createdAt)} · {order.status}</small></span><b>{formatPrice(order.total)}</b></button>)}</div> : <EmptyState title="No orders yet" text="Demo orders for this customer will appear here." />}
      </section>
    </div>
  );
}
