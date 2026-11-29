import { useEffect, useState } from 'react';

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'all') params.append('category', category);
        if (search.trim()) params.append('search', search.trim());

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error('Products fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, search]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setEmail('');
        setPassword('');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          total: totalAmount,
          user: user ? user.name : 'Guest Customer',
          address: address.trim() || 'Punjab',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrderMessage(`Order Confirmed! ID: ${data.order.orderId}`);
        setCart([]);
        setAddress('');
      } else {
        alert(data.message || 'Order failed');
      }
    } catch (err) {
      console.error('Order error:', err);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid #1e293b',
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px' }}>QuickCart — AI Future Store</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Full-Stack React + Node/Express Store
          </p>
        </div>

        {user ? (
          <div>
            <span>Welcome, <strong>{user.name}</strong></span>
          </div>
        ) : (
          <form onSubmit={handleLogin} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#fff' }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#fff' }}
            />
            <button
              type="submit"
              style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer' }}
            >
              Login
            </button>
          </form>
        )}
      </header>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {['all', 'electronics', 'mobile', 'accessories'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid #334155',
              background: category === cat ? '#2563eb' : '#1e293b',
              color: '#fff',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {cat}
          </button>
        ))}

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #334155',
            background: '#0f172a',
            color: '#fff',
            minWidth: '220px',
          }}
        />
      </div>

      {orderMessage && (
        <div
          style={{
            background: '#064e3b',
            border: '1px solid #10b981',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
          }}
        >
          {orderMessage}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>
        <section>
          {loading ? (
            <p>Loading products...</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
              {products.map((product) => (
                <div
                  key={product.id}
                  style={{
                    background: '#1e293b',
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <div>
                    <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>{product.name}</h3>
                    <p style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '8px' }}>{product.desc}</p>
                    <p style={{ fontSize: '15px', fontWeight: 'bold' }}>₹{product.price.toLocaleString('en-IN')}</p>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#10b981',
                      color: '#052e16',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside style={{ background: '#1e293b', borderRadius: '12px', padding: '18px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>Cart ({cart.length})</h2>
          {cart.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>Cart abhi khali hai.</p>
          ) : (
            <>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                {cart.map((item) => (
                  <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span>{item.name} × {item.qty}</span>
                    <span>₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>
              <p style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '12px' }}>
                Total: ₹{totalAmount.toLocaleString('en-IN')}
              </p>
              <input
                type="text"
                placeholder="Delivery Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#fff',
                  marginBottom: '10px',
                }}
              />
              <button
                onClick={handlePlaceOrder}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#2563eb',
                  color: '#fff',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Place Order
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}