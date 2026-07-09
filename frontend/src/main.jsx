import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeDollarSign,
  Bell,
  Box,
  Camera,
  ChevronLeft,
  Eye,
  EyeOff,
  Filter,
  Heart,
  Lock,
  Mail,
  Menu,
  Mic2,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Sun,
  Trash2,
  TrendingUp,
  Truck,
  User
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const placeholderImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22600%22 viewBox=%220 0 800 600%22%3E%3Crect width=%22800%22 height=%22600%22 fill=%22%23eef3f8%22/%3E%3Crect x=%22276%22 y=%22208%22 width=%22248%22 height=%22184%22 rx=%2228%22 fill=%22%23ffffff%22 stroke=%22%23cbd8ea%22 stroke-width=%226%22/%3E%3Ccircle cx=%22352%22 cy=%22276%22 r=%2228%22 fill=%22%239fb4d0%22/%3E%3Cpath d=%22M306 356l74-72 54 52 34-32 46 52z%22 fill=%22%239fb4d0%22/%3E%3Ctext x=%22400%22 y=%22445%22 text-anchor=%22middle%22 font-family=%22Arial,sans-serif%22 font-size=%2232%22 font-weight=%22700%22 fill=%22%235c7093%22%3ENo image%3C/text%3E%3C/svg%3E';
const categories = [
  { title: 'Fashion', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80' },
  { title: 'Beauty', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80' },
  { title: 'Home', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80' }
];

const getInitialTheme = () => {
  const saved = localStorage.getItem('bazaarx_theme');
  if (saved) return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('bazaarx_theme', theme);
  }, [theme]);

  return [theme, () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))];
}

function ThemeToggle() {
  const [theme, toggleTheme] = useTheme();
  const isDark = theme === 'dark';

  return (
    <button className="themeToggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
      <span>{isDark ? <Moon size={15} /> : <Sun size={15} />}</span>
    </button>
  );
}

const api = async (path, options = {}) => {
  const token = localStorage.getItem('bazaarx_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validationMessage = Array.isArray(data.errors)
      ? data.errors.map((issue) => `${issue.path?.join('.') || 'field'}: ${issue.message}`).join(', ')
      : '';
    throw new Error(validationMessage || data.message || 'Request failed');
  }
  return data;
};

const handleImageError = (event) => {
  event.currentTarget.src = placeholderImage;
};

function useAuth() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bazaarx_user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data) => {
    localStorage.setItem('bazaarx_token', data.token);
    localStorage.setItem('bazaarx_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('bazaarx_token');
    localStorage.removeItem('bazaarx_user');
    setUser(null);
  };

  return { user, saveSession, logout };
}

function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="brandMark"><Sparkles size={18} /></span>
      <span>BazaarX</span>
    </Link>
  );
}

function EmptyState({ title, text }) {
  return <div className="formCard"><h2>{title}</h2><p>{text}</p></div>;
}

function StoreNav({ cartCount = 0, searchValue = '', onSearchChange, onSearchSubmit, suggestions = [], onSuggestionClick }) {
  return (
    <header className="storeNav">
      <Link className="iconButton green" to="/marketplace" aria-label="Marketplace"><Store size={18} /></Link>
      <form className="searchPill" onSubmit={onSearchSubmit}>
        <Search size={17} />
        <input
          aria-label="Search products"
          placeholder="Search products, brands, or categories..."
          value={searchValue}
          onChange={(event) => onSearchChange?.(event.target.value)}
        />
        <button className="voiceButton" type="button" aria-label="Voice search"><Mic2 size={16} /></button>
        {searchValue && suggestions.length > 0 && (
          <div className="suggestionsPanel">
            {suggestions.slice(0, 5).map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => onSuggestionClick?.(suggestion)}>{suggestion}</button>
            ))}
          </div>
        )}
      </form>
      <Link className="cartIcon" to="/cart" aria-label="Cart"><ShoppingCart size={21} /><b>{cartCount}</b></Link>
      <Link className="iconButton" to="/account" aria-label="Account"><User size={18} /></Link>
      <ThemeToggle />
    </header>
  );
}

function AppShell({ children }) {
  const [railOpen, setRailOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const links = [
    ['/seller', 'Dashboard', <Store size={19} />],
    ['/seller/products', 'Products', <Package size={19} />],
    ['/seller/orders', 'Orders', <ShoppingCart size={19} />],
    ['/seller/wallet', 'Wallet', <BadgeDollarSign size={19} />],
    ['/seller/ai', 'AI Assistant', <Sparkles size={19} />],
    ['/seller/settings', 'Settings', <Settings size={19} />]
  ];
  const signOut = () => {
    localStorage.removeItem('bazaarx_token');
    localStorage.removeItem('bazaarx_user');
    navigate('/login');
  };

  return (
    <div className={railOpen ? 'appShell railExpanded' : 'appShell'}>
      {railOpen && <button className="railBackdrop" type="button" aria-label="Close menu" onClick={() => setRailOpen(false)} />}
      <aside className={railOpen ? 'sideRail open' : 'sideRail'}>
        <button className="menuButton railToggle" type="button" aria-label="Toggle menu" onClick={() => setRailOpen((open) => !open)}>
          <Menu size={19} />
          <span>Seller</span>
        </button>
        {links.map(([href, label, icon]) => (
          <Link
            className={location.pathname === href ? 'active' : ''}
            key={href}
            to={href}
            onClick={() => setRailOpen(false)}
            title={label}
          >
            {icon}
            <span>{label}</span>
          </Link>
        ))}
      </aside>
      <main className="workspace">
        <div className="topBar">
          <button className="menuButton" type="button" aria-label="Open menu" onClick={() => setRailOpen((open) => !open)}><Menu size={20} /></button>
          <button className="softButton" type="button" onClick={signOut}>Sign Out</button>
          <ThemeToggle />
          <Bell size={20} />
        </div>
        {children}
      </main>
    </div>
  );
}

function Landing() {
  return (
    <div className="landing">
      <header className="landingNav">
        <Brand />
        <nav>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/login">Log in</Link>
          <ThemeToggle />
          <Link className="darkButton small" to="/register">Get Started</Link>
        </nav>
      </header>
      <section className="hero">
        <div className="heroMesh" aria-hidden="true" />
        <span className="liveBadge"><Sparkles size={14} /> BazaarX AI 2.0 is now live</span>
        <h1>Launch and Grow Your <span>Online Shop with AI</span></h1>
        <p>The ultimate multi-vendor marketplace and AI seller assistant. Create your shop, automate descriptions, and sell to thousands of customers instantly.</p>
        <div className="heroActions">
          <Link className="primaryButton magnetic" to="/register">Open a Shop</Link>
          <Link className="outlineButton magnetic" to="/marketplace">Explore Marketplace</Link>
        </div>
        <small>No credit card required. 14-day free trial.</small>
        <div className="browserMock">
          <div className="windowDots"><i /><i /><i /></div>
          <img alt="Marketplace preview" src={placeholderImage} />
        </div>
      </section>
      <section className="howItWorks">
        <span className="liveBadge">Trusted by 1,200+ emerging sellers</span>
        <h2>How BazaarX Works</h2>
        <div className="stepsGrid">
          {[
            ['Open your shop', 'Create a seller account and list your first products.'],
            ['Use AI tools', 'Generate descriptions, replies, captions, and insights.'],
            ['Sell smarter', 'Track orders, customers, stock, and growth from one dashboard.']
          ].map(([title, text], index) => (
            <article className="stepCard reveal" style={{ '--delay': `${index * 120}ms` }} key={title}>
              <span>{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function AuthPage({ children, wide = false }) {
  return <div className={`authPage ${wide ? 'wide' : ''}`}><div className="authArt"><Brand /><h2>Build your marketplace command center.</h2><p>AI-assisted selling, curated shopping, and live store operations in one place.</p></div><div className="authCard">{children}</div></div>;
}

function Login({ auth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      if (data.user.role === 'super_admin') {
        setError('Please use the separate admin portal.');
        return;
      }
      auth.saveSession(data);
      navigate(data.user.role === 'seller' ? '/seller' : '/marketplace');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage>
      <Brand />
      <h1>Welcome back</h1>
      <p>Sign in to shop or manage your online store.</p>
      <form onSubmit={submit} className="authForm">
        <label>Email address</label>
        <div className="inputIcon floating"><Mail size={18} /><input placeholder=" " value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><span>Email address</span></div>
        <label>Password</label>
        <div className="inputIcon floating"><Lock size={18} /><input type={showPassword ? 'text' : 'password'} placeholder=" " value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><span>Password</span><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
        {error && <p className="errorText">{error}</p>}
        <button className="socialButton" type="button">Continue with Google</button>
        <button className="primaryButton" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p className="centerText">Don't have an account? <Link to="/register">Sign up for free</Link></p>
    </AuthPage>
  );
}

function Register({ auth }) {
  const navigate = useNavigate();
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', shopName: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...form, role, shopName: role === 'seller' ? form.shopName : undefined })
      });
      auth.saveSession(data);
      navigate(role === 'seller' ? '/seller' : '/marketplace');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthPage wide>
      <div className="authHeader"><Brand /><h1>Join the Marketplace</h1><p>Create an account to shop or start selling.</p></div>
      <form onSubmit={submit} className="authForm">
        <div className="segmented"><button type="button" className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>I want to shop</button><button type="button" className={role === 'seller' ? 'active' : ''} onClick={() => setRole('seller')}>I want to sell</button></div>
        <label>Full Name</label>
        <div className="inputIcon"><User size={18} /><input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <label>Email address</label>
        <div className="inputIcon"><Mail size={18} /><input placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        {role === 'seller' && <><label>Shop Name</label><div className="inputIcon"><Store size={18} /><input placeholder="Your store name" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} /></div></>}
        <label>Password</label>
        <div className="inputIcon"><Lock size={18} /><input type={showPassword ? 'text' : 'password'} placeholder="Minimum 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
        {error && <p className="errorText">{error}</p>}
        <button className="darkButton" type="submit">Create {role === 'seller' ? 'Seller' : 'Customer'} Account</button>
      </form>
      <p className="centerText">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthPage>
  );
}

function Marketplace({ cart, addToCart }) {
  const [products, setProducts] = useState([]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [message, setMessage] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest'
  });

  useEffect(() => {
    setLoadingProducts(true);
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });

      api(`/marketplace/products?${params.toString()}`)
        .then((data) => {
          setProducts(data.products || []);
          setMessage('');
        })
        .catch(() => {
          setProducts([]);
          setMessage('Marketplace is not available right now. Please make sure the backend is running, then try again.');
        })
        .finally(() => setLoadingProducts(false));
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [filters]);

  const clearFilters = () => {
    setFilters({ q: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' });
  };
  const suggestions = [...new Set(products.flatMap((product) => [product.name, product.category, product.sellerProfile?.shopName].filter(Boolean)))]
    .filter((value) => value.toLowerCase().includes(filters.q.toLowerCase()));

  return (
    <div className="marketPage">
      <StoreNav
        cartCount={cartCount}
        searchValue={filters.q}
        onSearchChange={(q) => setFilters((current) => ({ ...current, q }))}
        onSearchSubmit={(event) => event.preventDefault()}
        suggestions={suggestions}
        onSuggestionClick={(q) => setFilters((current) => ({ ...current, q }))}
      />
      <section className="marketHero">
        <span className="ghostBadge"><TrendingUp size={14} /> Discover emerging brands</span>
        <h1>Shop unique finds from independent sellers.</h1>
        <p>Explore curated products from small businesses powered by BazaarX.</p>
        <a className="whiteButton" href="#products">Start Shopping</a>
      </section>
      <section className="pageSection">
        <h2>Shop by Category</h2>
        <div className="categoryGrid">{categories.map((cat) => <button className="categoryTile" type="button" onClick={() => setFilters((current) => ({ ...current, category: cat.title }))} key={cat.title}><img alt={cat.title} src={cat.image} /><span>{cat.title}</span></button>)}</div>
      </section>
      <section id="products" className="pageSection">
        <div className="sectionHead marketplaceHead">
          <div>
            <h2>Featured Products</h2>
            <p className="mutedText">{products.length} products found</p>
          </div>
          <button className="softButton" type="button" onClick={clearFilters}>Clear Filters</button>
        </div>
        <div className="marketFilters">
          <label>Category<select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}><option value="">All Categories</option>{categories.map((category) => <option key={category.title} value={category.title}>{category.title}</option>)}</select></label>
          <label>Min Price<input inputMode="decimal" placeholder="0" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} /></label>
          <label>Max Price<input inputMode="decimal" placeholder="5000" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} /></label>
          <label>Sort<select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}><option value="newest">Newest</option><option value="name_asc">A to Z</option><option value="name_desc">Z to A</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option></select></label>
        </div>
        {message && <p className="notice">{message}</p>}
        {!message && products.length === 0 && <EmptyState title="No matching products" text="Try a different search, category, or price range." />}
        {loadingProducts && <div className="productGrid">{[1, 2, 3, 4].map((item) => <div className="skeletonCard" key={item} />)}</div>}
        {!loadingProducts && <div className="productGrid">{products.map((product) => <ProductCard key={product._id} product={product} addToCart={addToCart} />)}</div>}
      </section>
    </div>
  );
}

function ProductCard({ product, addToCart }) {
  const outOfStock = product.stock < 1;
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('bazaarx_saved_items') || '[]').includes(product._id));
  const toggleSaved = (event) => {
    event.preventDefault();
    setSaved((current) => {
      const savedItems = JSON.parse(localStorage.getItem('bazaarx_saved_items') || '[]');
      const next = current ? savedItems.filter((id) => id !== product._id) : [...new Set([...savedItems, product._id])];
      localStorage.setItem('bazaarx_saved_items', JSON.stringify(next));
      return !current;
    });
  };

  return (
    <article className="productCard">
      <button className={saved ? 'wishButton saved' : 'wishButton'} type="button" aria-label="Save item" onClick={toggleSaved}><Heart size={16} /></button>
      <Link to={`/marketplace/products/${product._id}`}>
        <img alt={product.name} src={product.images?.[0] || placeholderImage} onError={handleImageError} />
        <span className="quickView">Quick View</span>
      </Link>
      <div>
        <Link to={`/marketplace/products/${product._id}`}><h3>{product.name}</h3></Link>
        <p>Sold by: {product.sellerProfile?.shopName || 'Seller'}</p>
        <p className={outOfStock ? 'stockText danger' : 'stockText'}>{outOfStock ? 'Out of stock' : `${product.stock} in stock`}</p>
        <div className="priceRow">
          <strong>${Number(product.price).toFixed(2)}</strong>
          {addToCart
            ? <button disabled={outOfStock} onClick={() => addToCart(product)}><Plus size={16} /> {outOfStock ? 'Sold Out' : 'Add'}</button>
            : <Link className="softButton" to={`/marketplace/products/${product._id}`}>View</Link>}
        </div>
      </div>
    </article>
  );
}

function ProductDetail({ addToCart, cartCount }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState('');
  const [savedIds, setSavedIds] = useState(() => JSON.parse(localStorage.getItem('bazaarx_saved_items') || '[]'));

  useEffect(() => {
    api(`/marketplace/products/${id}`)
      .then((data) => {
        setProduct(data.product);
        setMessage('');
      })
      .catch(() => setMessage('Product is not available right now.'));
  }, [id]);

  if (message) return <div className="marketPage"><StoreNav cartCount={cartCount} /><main className="pageSection"><EmptyState title="Product not found" text={message} /></main></div>;
  if (!product) return <div className="marketPage"><StoreNav cartCount={cartCount} /><main className="pageSection"><p className="mutedText">Loading product...</p></main></div>;

  const outOfStock = product.stock < 1;
  const isSaved = savedIds.includes(product._id);
  const toggleSaved = () => {
    setSavedIds((current) => {
      const next = current.includes(product._id)
        ? current.filter((savedId) => savedId !== product._id)
        : [...current, product._id];
      localStorage.setItem('bazaarx_saved_items', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="marketPage">
      <StoreNav cartCount={cartCount} />
      <main className="pageSection">
        <Link className="linkButton" to="/marketplace"><ChevronLeft size={16} /> Back to Marketplace</Link>
        <div className="productDetail">
          <img alt={product.name} src={product.images?.[0] || placeholderImage} onError={handleImageError} />
          <section>
            <span className="pill green">{product.category}</span>
            <h1>{product.name}</h1>
            <p className={outOfStock ? 'stockText danger' : 'stockText'}>{outOfStock ? 'Out of stock' : `${product.stock} in stock`}</p>
            <strong className="detailPrice">${Number(product.price).toFixed(2)}</strong>
            <p>{product.description || 'No description added yet.'}</p>
            <div className="detailActions">
              <button className="primaryButton" disabled={outOfStock} onClick={() => addToCart(product)}>
                <ShoppingCart size={17} /> {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button className="outlineButton" type="button" onClick={toggleSaved}>
                <Heart size={17} /> {isSaved ? 'Saved' : 'Save Item'}
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function CartPage({ cart, cartCount, updateQty, removeFromCart }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = cart.length ? 5 : 0;

  return (
    <div className="marketPage">
      <StoreNav cartCount={cartCount} />
      <main className="pageSection">
        <h1>Shopping Cart</h1>
        <div className="cartPanel">
          {cart.length === 0 && <p>Your cart is empty.</p>}
          {cart.map((item) => (
            <div className="cartItem" key={item._id}>
              <img alt={item.name} src={item.images?.[0] || placeholderImage} onError={handleImageError} />
              <div><h3>{item.name}</h3><p>Sold by: {item.sellerProfile?.shopName || 'Seller'}</p><div className="qty"><button onClick={() => updateQty(item._id, -1)}>-</button><span>{item.quantity}</span><button onClick={() => updateQty(item._id, 1)}>+</button></div></div>
              <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              <button className="dangerIcon" onClick={() => removeFromCart(item._id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <Link className="linkButton" to="/marketplace"><ShoppingBag size={16} /> Continue Shopping</Link>
        <div className="summaryCard">
          <h2>Order Summary</h2>
          <p><span>Subtotal</span><b>${subtotal.toFixed(2)}</b></p>
          <p><span>Shipping Estimate</span><b>${shipping.toFixed(2)}</b></p>
          <p className="total"><span>Total</span><b>${(subtotal + shipping).toFixed(2)}</b></p>
          <Link className="primaryButton" to="/checkout">Proceed to Checkout</Link>
        </div>
      </main>
    </div>
  );
}

function Checkout({ cart, clearCart }) {
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', street: '', city: '', phone: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const navigate = useNavigate();

  const placeOrder = async (event) => {
    event.preventDefault();
    try {
      const data = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ product: item._id, quantity: item.quantity })),
          paymentMethod,
          shippingAddress: {
            fullName: `${form.firstName} ${form.lastName}`.trim(),
            phone: form.phone,
            street: form.street,
            city: form.city,
            province: 'Punjab',
            postalCode: '54000'
          }
        })
      });
      clearCart();
      navigate('/order-success', { replace: true, state: { orderId: data.order?._id, paymentId: data.payment?._id, paymentMethod } });
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="marketPage">
      <StoreNav cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} />
      <main className="pageSection">
        <h1>Checkout</h1>
        <form className="formCard" onSubmit={placeOrder}>
          <h2>Shipping Details</h2>
          {Object.entries(form).map(([key, value]) => <label key={key}>{key.replace(/([A-Z])/g, ' $1')}<input value={value} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>)}
          <h2>Payment Method</h2>
          <div className="paymentOptions">
            {[
              ['cod', 'Cash on Delivery', 'Pay when the seller delivers your order.'],
              ['manual_jazzcash', 'Manual JazzCash', 'Upload proof after sending payment.'],
              ['manual_easypaisa', 'Manual Easypaisa', 'Upload proof after sending payment.'],
              ['simulated_online', 'Simulated Online', 'Development-only instant payment test.']
            ].map(([value, title, text]) => (
              <label className={paymentMethod === value ? 'paymentOption selected' : 'paymentOption'} key={value}>
                <input type="radio" checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} />
                <span><b>{title}</b><small>{text}</small></span>
              </label>
            ))}
          </div>
          {message && <p className="notice">{message}</p>}
          <button className="primaryButton" type="submit" disabled={!cart.length}>Place Order</button>
        </form>
      </main>
    </div>
  );
}

function OrderSuccess() {
  const location = useLocation();
  const orderId = location.state?.orderId;
  const paymentId = location.state?.paymentId;
  const paymentMethod = location.state?.paymentMethod;
  const [message, setMessage] = useState('');

  const simulateSuccess = async () => {
    if (!paymentId) return;
    try {
      await api(`/payments/${paymentId}/simulate-success`, { method: 'POST' });
      setMessage('Simulated payment marked as paid. Seller wallet pending balance has been updated.');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="marketPage">
      <StoreNav />
      <main className="pageSection">
        <div className="successPanel">
          <span className="successIcon"><ShoppingBag size={28} /></span>
          <h1>Order Placed</h1>
          <p>Your order has been placed successfully. {paymentMethod === 'cod' ? 'Payment is pending as COD.' : 'Payment is waiting for completion/verification.'}</p>
          {orderId && <p className="orderRef">Order ID: <b>{String(orderId).slice(-8)}</b></p>}
          {paymentMethod === 'simulated_online' && <button className="softButton" type="button" onClick={simulateSuccess}>Simulate Payment Success</button>}
          {paymentMethod?.startsWith('manual_') && <p className="notice">Manual proof upload screen is ready through API; UI upload can be connected after payment account details are finalized.</p>}
          {message && <p className="notice">{message}</p>}
          <div className="heroActions">
            <Link className="primaryButton" to="/marketplace">Continue Shopping</Link>
            <Link className="outlineButton" to="/account">View My Orders</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api('/products').then((data) => setProducts(data.products || [])).catch(() => {});
    api('/orders').then((data) => setOrders(data.orders || [])).catch(() => {});
  }, []);

  const revenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const pending = orders.filter((order) => order.status === 'pending').length;
  const downloadReport = () => {
    const lines = [
      'BazaarX Seller Report',
      `Generated At,${new Date().toLocaleString()}`,
      `Total Revenue,${revenue.toFixed(2)}`,
      `Total Orders,${orders.length}`,
      `Active Products,${products.filter((p) => p.status === 'active').length}`,
      `Pending Orders,${pending}`,
      '',
      'Product,Category,Price,Stock,Status',
      ...products.map((p) => `"${p.name}","${p.category}",${p.price},${p.stock},"${p.status}"`)
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bazaarx-seller-report-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="pageTitle"><div><h1>Dashboard</h1><p>Live store performance from your backend data.</p></div><button className="darkButton small" onClick={downloadReport}>Download Report</button></div>
      <div className="metricGrid">
        <Metric icon={<BadgeDollarSign />} label="Total Revenue" value={`$${revenue.toFixed(2)}`} />
        <Metric icon={<ShoppingCart />} label="Total Orders" value={orders.length} />
        <Metric icon={<Box />} label="Active Products" value={products.filter((p) => p.status === 'active').length} />
        <Metric icon={<Package />} label="Pending Orders" value={pending} warn />
      </div>
    </AppShell>
  );
}

function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { api('/products').then((data) => setProducts(data.products || [])).catch(() => {}); }, []);
  const filteredProducts = products.filter((product) =>
    !q ||
    product.name.toLowerCase().includes(q.toLowerCase()) ||
    product.category.toLowerCase().includes(q.toLowerCase()) ||
    String(product.price).includes(q)
  );
  return (
    <AppShell>
      <PageTitle title="Products" subtitle="Manage your store inventory and details." actionLink="/seller/products/new" action="Add Product" />
      <DataPanel search="Search products..." q={q} onSearchChange={setQ}>
        {filteredProducts.length === 0 ? <EmptyState title="No matching products" text={products.length ? 'Try another product name or category.' : 'Add your first product to see it here.'} /> : <table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Inventory</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredProducts.map((product) => <tr key={product._id}><td><div className="tableProduct"><img alt="" src={product.images?.[0] || placeholderImage} onError={handleImageError} /><b>{product.name}</b></div></td><td>{product.category}</td><td>${Number(product.price).toFixed(2)}</td><td>{product.stock} in stock</td><td><span className={product.stock < 1 ? 'pill red' : product.stock < 5 ? 'pill yellow' : 'pill green'}>{product.status === 'inactive' ? 'Inactive' : product.stock < 1 ? 'Out of Stock' : product.stock < 5 ? 'Low Stock' : 'Active'}</span></td><td><Link className="softButton" to={`/seller/products/${product._id}/edit`}>Edit</Link></td></tr>)}</tbody></table>}
      </DataPanel>
    </AppShell>
  );
}

function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', price: '', stock: '', category: 'Fashion', description: '', imageUrl: '' });
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const images = form.imageUrl.trim() ? [form.imageUrl.trim()] : [];
      await api('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          price: Number(form.price),
          stock: Number(form.stock),
          images,
          status: 'active'
        })
      });
      navigate('/seller/products');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const writeWithAi = async () => {
    try {
      const data = await api('/ai/generate', { method: 'POST', body: JSON.stringify({ type: 'description', productName: form.name, tone: 'friendly', prompt: form.name || 'New product' }) });
      setForm({ ...form, description: data.output });
    } catch (err) {
      setMessage(err.message);
    }
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage('');
    try {
      const body = new FormData();
      body.append('image', file);
      const token = localStorage.getItem('bazaarx_token');
      const response = await fetch(`${API_URL}/uploads/image`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Image upload failed');
      setForm((current) => ({ ...current, imageUrl: data.url }));
    } catch (err) {
      setMessage(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppShell>
      <Link className="backLink" to="/seller/products"><ChevronLeft size={18} /></Link>
      <PageTitle title="Add New Product" subtitle="Fill in the details to list your product." />
      <form className="formStack" onSubmit={submit}>
        <div className="formCard"><h2>Basic Information</h2><label>Product Name<input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><div className="twoCols"><label>Price ($)<input placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label><label>Stock Quantity<input placeholder="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label></div><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Fashion</option><option>Beauty</option><option>Jewelry</option><option>Home</option></select></label><label>Product Image URL<input placeholder="https://example.com/product.jpg" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label><div><p className="fieldLabel">Upload Image</p><label className="uploadPicker"><Camera size={18} /><span>{uploading ? 'Uploading...' : form.imageUrl ? 'Image ready' : 'Upload product image'}</span><input type="file" accept="image/*" onChange={uploadImage} /></label>{form.imageUrl && <img className="imagePreview" alt="Product upload preview" src={form.imageUrl} onError={handleImageError} />}</div>{uploading && <p className="notice">Uploading image…</p>}</div>
        <div className="formCard"><div className="sectionHead"><h2>Description</h2><button type="button" className="softButton" onClick={writeWithAi}><Sparkles size={16} /> Auto-write with AI</button></div><textarea placeholder="Write a compelling description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />{message && <p className="errorText">{message}</p>}<button className="primaryButton" type="submit">Save Product</button></div>
      </form>
    </AppShell>
  );
}

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', price: '', stock: '', category: 'Fashion', description: '', imageUrl: '', status: 'active' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api(`/products/${id}`).then((data) => {
      const product = data.product;
      setForm({
        name: product.name || '',
        price: String(product.price ?? ''),
        stock: String(product.stock ?? ''),
        category: product.category || 'Fashion',
        description: product.description || '',
        imageUrl: product.images?.[0] || '',
        status: product.status || 'active'
      });
    }).catch((err) => setMessage(err.message));
  }, [id]);

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      await api(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          price: Number(form.price),
          stock: Number(form.stock),
          images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
          status: form.status
        })
      });
      navigate('/seller/products');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <AppShell>
      <Link className="backLink" to="/seller/products"><ChevronLeft size={18} /></Link>
      <PageTitle title="Edit Product" subtitle="Update stock, status, pricing, and product details." />
      <form className="formStack" onSubmit={submit}>
        <div className="formCard">
          <h2>Product Details</h2>
          <label>Product Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <div className="twoCols">
            <label>Price ($)<input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            <label>Stock Quantity<input value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
          </div>
          <div className="twoCols">
            <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Fashion</option><option>Beauty</option><option>Jewelry</option><option>Home</option></select></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="draft">Draft</option></select></label>
          </div>
          <label>Product Image URL<input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />{form.imageUrl && <img className="imagePreview" alt="Product image preview" src={form.imageUrl} onError={handleImageError} />}</label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          {message && <p className="errorText">{message}</p>}
          <button className="primaryButton" type="submit">Save Changes</button>
        </div>
      </form>
    </AppShell>
  );
}

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState('');
  const [message, setMessage] = useState('');

  const loadOrders = () => api('/orders').then((data) => setOrders(data.orders || [])).catch(() => {});

  useEffect(() => { loadOrders(); }, []);

  const updateStatus = async (orderId, status) => {
    setMessage('');
    try {
      await api(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setMessage(`Order marked as ${status}.`);
      loadOrders();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const filteredOrders = orders.filter((order) =>
    !q ||
    order._id.toLowerCase().includes(q.toLowerCase()) ||
    (order.customer?.name || '').toLowerCase().includes(q.toLowerCase()) ||
    order.status.toLowerCase().includes(q.toLowerCase()) ||
    String(order.totalAmount).includes(q)
  );
  return (
    <AppShell>
      <PageTitle title="Orders" subtitle="Track and manage your customer orders." />
      {message && <p className="notice" style={{ margin: '0 17px 16px' }}>{message}</p>}
      <DataPanel search="Search orders..." q={q} onSearchChange={setQ}>
        {filteredOrders.length === 0
          ? <EmptyState title="No matching orders" text={orders.length ? 'Try another order ID, customer, status, or amount.' : 'Customer orders will appear here after checkout.'} />
          : <table>
              <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td>{order._id.slice(-8)}</td>
                  <td>{order.customer?.name || 'Customer'}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>${Number(order.totalAmount).toFixed(2)}</td>
                  <td><span className="pill yellow">{order.status}</span></td>
                  <td>
                    <div className="tableActions">
                      {order.status === 'pending' && <button className="softButton" onClick={() => updateStatus(order._id, 'confirmed')}>Confirm</button>}
                      {order.status === 'confirmed' && <button className="softButton" onClick={() => updateStatus(order._id, 'shipped')}>Ship</button>}
                      {order.status === 'shipped' && <button className="softButton" onClick={() => updateStatus(order._id, 'delivered')}>Deliver</button>}
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>}
      </DataPanel>
    </AppShell>
  );
}

function SellerWalletPage() {
  const [wallet, setWallet] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [form, setForm] = useState({ amount: '', method: 'bank_transfer', accountTitle: '', accountNumber: '', bankName: '' });
  const [message, setMessage] = useState('');

  const load = () => {
    api('/seller/wallet').then((data) => setWallet(data.wallet)).catch((err) => setMessage(err.message));
    api('/seller/payouts').then((data) => setPayouts(data.payouts || [])).catch(() => {});
  };

  useEffect(load, []);

  const requestPayout = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      await api('/seller/payouts/request', {
        method: 'POST',
        body: JSON.stringify({ ...form, amount: Number(form.amount) })
      });
      setForm({ amount: '', method: 'bank_transfer', accountTitle: '', accountNumber: '', bankName: '' });
      setMessage('Payout request submitted.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <AppShell>
      <PageTitle title="Wallet & Payouts" subtitle="Track earnings, BazaarX commission, and payout requests." />
      <div className="metricGrid">
        <Metric icon={<BadgeDollarSign />} label="Total Earnings" value={`PKR ${Number(wallet?.totalEarnings || 0).toFixed(2)}`} />
        <Metric icon={<Truck />} label="Pending Balance" value={`PKR ${Number(wallet?.pendingBalance || 0).toFixed(2)}`} warn />
        <Metric icon={<ShoppingBag />} label="Available Balance" value={`PKR ${Number(wallet?.availableBalance || 0).toFixed(2)}`} />
        <Metric icon={<BadgeDollarSign />} label="Paid Out" value={`PKR ${Number(wallet?.paidOutBalance || 0).toFixed(2)}`} />
      </div>
      <form className="formCard" onSubmit={requestPayout}>
        <h2>Request Payout</h2>
        <div className="twoCols">
          <label>Amount<input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="5000" /></label>
          <label>Method<select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}><option value="bank_transfer">Bank Transfer</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option><option value="manual">Manual</option></select></label>
        </div>
        <label>Account Title<input value={form.accountTitle} onChange={(e) => setForm({ ...form, accountTitle: e.target.value })} /></label>
        <label>Account Number<input value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} /></label>
        <label>Bank Name<input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} /></label>
        {message && <p className="notice">{message}</p>}
        <button className="primaryButton" type="submit">Request Payout</button>
      </form>
      <DataPanel search="Search payouts...">
        {payouts.length === 0 ? <EmptyState title="No payouts yet" text="Payout requests will appear here." /> : <table><thead><tr><th>Amount</th><th>Method</th><th>Status</th><th>Requested</th></tr></thead><tbody>{payouts.map((payout) => <tr key={payout._id}><td>PKR {Number(payout.amount).toFixed(2)}</td><td>{payout.method}</td><td><span className="pill yellow">{payout.status}</span></td><td>{new Date(payout.requestedAt || payout.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>}
      </DataPanel>
    </AppShell>
  );
}

function CustomersPage() {
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { api('/orders').then((d) => setOrders(d.orders || [])).catch(() => {}); }, []);
  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      if (o.customer && !map.has(o.customer._id || o.customer)) {
        map.set(o.customer._id || o.customer, {
          id: o.customer._id || o.customer,
          name: o.customer.name || 'Customer',
          email: o.customer.email || '—',
          orders: 0,
          spent: 0
        });
      }
      const key = o.customer._id || o.customer;
      if (map.has(key)) {
        map.get(key).orders += 1;
        map.get(key).spent += Number(o.totalAmount || 0);
      }
    });
    return [...map.values()];
  }, [orders]);
  const filteredCustomers = customers.filter((customer) =>
    !q ||
    customer.name.toLowerCase().includes(q.toLowerCase()) ||
    customer.email.toLowerCase().includes(q.toLowerCase()) ||
    String(customer.orders).includes(q)
  );
  return (
    <AppShell>
      <PageTitle title="Customers" subtitle="Unique buyers from your orders." />
      <DataPanel search="Search customers..." q={q} onSearchChange={setQ}>
        {filteredCustomers.length === 0
          ? <EmptyState title="No matching customers" text={customers.length ? 'Try another customer name or email.' : 'Customers will appear here once orders are placed.'} />
          : <table><thead><tr><th>Name</th><th>Email</th><th>Orders</th><th>Total Spent</th></tr></thead>
              <tbody>{filteredCustomers.map((c) => <tr key={c.id}><td><b>{c.name}</b></td><td>{c.email}</td><td>{c.orders}</td><td>${c.spent.toFixed(2)}</td></tr>)}</tbody>
            </table>}
      </DataPanel>
    </AppShell>
  );
}

const AI_TYPES = [
  { key: 'caption', label: 'Social Captions' },
  { key: 'hashtags', label: 'Hashtags' },
  { key: 'description', label: 'Product Description' },
  { key: 'reply', label: 'Customer Reply' },
  { key: 'insight', label: 'Sales Insight' }
];
const AI_TONES = ['Professional', 'Friendly', 'Urdu-English', 'Urgent'];

function AiPage() {
  const [type, setType] = useState('caption');
  const [tone, setTone] = useState('Friendly');
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [credits, setCredits] = useState(null);
  const [provider, setProvider] = useState('');
  const [message, setMessage] = useState('');
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api('/seller/profile').then((data) => setProfile(data.profile)).catch(() => {});
  }, []);

  const generate = async () => {
    if (!prompt.trim()) return setMessage('Please describe what you want to generate.');
    setLoading(true);
    setMessage('');
    try {
      const data = await api('/ai/generate', {
        method: 'POST',
        body: JSON.stringify({ type, tone: tone.toLowerCase(), prompt })
      });
      setOutput(data.output);
      setCredits(data.remainingCredits);
      setProvider(data.provider || 'mock');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <PageTitle title="AI Assistant" subtitle="Generate content, reply to customers, and get insights instantly." />
      {profile?.plan === 'free' && <EmptyState title="Upgrade required" text="AI Assistant is available for subscribed sellers only. Upgrade from Subscription & Billing to use AI tools." />}
      {profile?.plan !== 'free' && (
      <>
      <div className="formCard">
        <div className="tabs scroll">
          {AI_TYPES.map((t) => (
            <span key={t.key} className={type === t.key ? 'activeTab' : ''}
              style={{ cursor: 'pointer', background: type === t.key ? 'var(--navy)' : undefined, color: type === t.key ? '#fff' : undefined }}
              onClick={() => setType(t.key)}>{t.label}</span>
          ))}
        </div>
        <label>What do you want to write about?
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
            placeholder={type === 'reply' ? 'Paste the customer message here…' : type === 'insight' ? 'Describe your shop situation, sales problem, or product…' : 'Describe your product, launch, or campaign…'} />
        </label>
        <div>
          <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: '#15243f' }}>Tone</p>
          <div className="toneGrid">
            {AI_TONES.map((t) => (
              <button key={t} className={tone === t ? 'selected' : ''} onClick={() => setTone(t)}>{t}</button>
            ))}
          </div>
        </div>
        <button className="primaryButton" onClick={generate} disabled={loading}>
          <Sparkles size={16} /> {loading ? 'Generating…' : 'Generate Output'}
        </button>
        {credits !== null && <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Credits remaining: <b>{credits}</b>{provider === 'gemini' ? ' · Powered by Gemini AI ✨' : ' · Mock mode'}</p>}
        {message && <p className="errorText">{message}</p>}
      </div>
      <div className="formCard">
        <h2>Generated Result</h2>
        <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{output || 'Your generated content will appear here once you click Generate.'}</p>
        {output && <button className="softButton" onClick={() => {
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(output);
          } else {
            setMessage('Copy is unavailable on this browser origin. You can select the text manually.');
          }
        }}>Copy to clipboard</button>}
      </div>
      </>
      )}
    </AppShell>
  );
}

function SubscriptionPage() {
  const [plans, setPlans] = useState([]);
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    api('/seller/plans').then((d) => setPlans(d.plans || [])).catch(() => {});
    api('/seller/profile').then((d) => setProfile(d.profile)).catch(() => {});
  }, []);
  return (
    <AppShell>
      <PageTitle title="Subscription & Billing" subtitle="Your current plan and available upgrades." />
      {profile && <div className="formCard" style={{ marginBottom: 0 }}>
        <h2>Current Plan</h2>
        <p>You are on the <b style={{ textTransform: 'capitalize' }}>{profile.plan}</b> plan with <b>{profile.aiCredits}</b> AI credits remaining.</p>
      </div>}
      <div className="metricGrid">
        {plans.map((plan) => (
          <div className="planCard" key={plan._id} style={{ border: profile?.plan === plan.code ? '2px solid var(--green)' : undefined }}>
            {profile?.plan === plan.code && <span className="pill green" style={{ marginBottom: 8, display: 'inline-flex' }}>Current Plan</span>}
            <h3>{plan.name}</h3>
            <strong>${plan.priceMonthly}<span>/mo</span></strong>
            <p>Product Limit <b>{plan.productLimit}</b></p>
            <p>AI Credits <b>{plan.aiCreditsMonthly}/mo</b></p>
            <ul style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: 13 }}>
              {plan.features?.map((f) => <li key={f}>{f}</li>)}
            </ul>
            {profile?.plan !== plan.code && <button className="primaryButton" style={{ marginTop: 12, width: '100%' }}>Upgrade to {plan.name}</button>}
          </div>
        ))}
      </div>
      {plans.length === 0 && <EmptyState title="No plans yet" text="Run npm run seed in the backend to create plans." />}
    </AppShell>
  );
}

function SettingsPage() {
  const [form, setForm] = useState({ shopName: '', description: '', category: '', phone: '', address: '', ownerName: '' });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/seller/profile').then((d) => {
      const p = d.profile;
      setForm({
        shopName: p.shopName || '',
        description: p.description || '',
        category: p.category || '',
        phone: p.phone || '',
        address: p.address || '',
        ownerName: ''
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaved(false);
    setError('');
    try {
      await api('/seller/profile', { method: 'PATCH', body: JSON.stringify(form) });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <AppShell><div className="formCard"><p>Loading…</p></div></AppShell>;

  return (
    <AppShell>
      <PageTitle title="Settings" subtitle="Manage your business profile and preferences." />
      <form className="formStack" onSubmit={save}>
        <div className="formCard">
          <h2>Business Information</h2>
          <label>Shop Name<input value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} placeholder="Your shop name" /></label>
          <label>Business Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Select category</option>
              <option>Beauty & Cosmetics</option>
              <option>Fashion</option>
              <option>Jewelry</option>
              <option>Home</option>
              <option>Electronics</option>
              <option>Other</option>
            </select>
          </label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell customers about your shop…" /></label>
          <label>Phone Number<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 300 0000000" /></label>
          <label>Address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="City, Country" /></label>
          <label>Owner Name (updates your account name)<input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Leave blank to keep current" /></label>
          {error && <p className="errorText">{error}</p>}
          {saved && <p className="notice">✅ Settings saved successfully!</p>}
          <button className="primaryButton" type="submit">Save Changes</button>
        </div>
      </form>
    </AppShell>
  );
}

function AccountPage({ auth }) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [savedProducts, setSavedProducts] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const initials = auth.user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'U';

  useEffect(() => {
    api('/orders').then((d) => setOrders(d.orders || [])).catch(() => {}).finally(() => setLoadingOrders(false));
  }, []);

  useEffect(() => {
    if (activeTab !== 'saved') return;

    const savedIds = JSON.parse(localStorage.getItem('bazaarx_saved_items') || '[]');
    if (savedIds.length === 0) {
      setSavedProducts([]);
      return;
    }

    setLoadingSaved(true);
    Promise.all(savedIds.map((savedId) => api(`/marketplace/products/${savedId}`).then((d) => d.product).catch(() => null)))
      .then((products) => setSavedProducts(products.filter(Boolean)))
      .finally(() => setLoadingSaved(false));
  }, [activeTab]);

  return (
    <div className="marketPage">
      <header className="landingNav"><Brand /><Link to="/marketplace">Return to Shop</Link></header>
      <main className="pageSection">
        <div className="accountCard">
          <div className="profileHead">
            <span>{initials}</span>
            <div><h3>{auth.user?.name}</h3><p>{auth.user?.email}</p></div>
          </div>
          <nav>
            <button className={activeTab === 'orders' ? 'active' : ''} type="button" onClick={() => setActiveTab('orders')}><ShoppingBag /> My Orders</button>
            <button className={activeTab === 'saved' ? 'active' : ''} type="button" onClick={() => setActiveTab('saved')}><Heart /> Saved Items</button>
            <button className={activeTab === 'profile' ? 'active' : ''} type="button" onClick={() => setActiveTab('profile')}><User /> Profile</button>
            <button className="signOutButton" onClick={auth.logout}>Sign Out</button>
          </nav>
        </div>

        {activeTab === 'orders' && (
          <>
            <h1>My Orders</h1>
            {loadingOrders && <p style={{ color: 'var(--muted)' }}>Loading orders…</p>}
            {!loadingOrders && orders.length === 0 && <EmptyState title="No orders yet" text="Your orders will appear here after you complete checkout." />}
            {orders.map((order) => (
              <div key={order._id} style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 14, marginBottom: 14, padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div>
                    <b>Order #{order._id.slice(-8).toUpperCase()}</b>
                    <p style={{ margin: '2px 0 0', color: 'var(--muted)', fontSize: 13 }}>{new Date(order.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="pill yellow">{order.status}</span>
                    <p style={{ margin: '4px 0 0', fontWeight: 800, color: 'var(--green)' }}>${Number(order.totalAmount).toFixed(2)}</p>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                  {order.items?.map((item, i) => (
                    <p key={i} style={{ margin: '4px 0', fontSize: 14 }}>{item.name} × {item.quantity} — <b>${Number(item.lineTotal).toFixed(2)}</b></p>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {activeTab === 'saved' && (
          <>
            <h1>Saved Items</h1>
            {loadingSaved && <p style={{ color: 'var(--muted)' }}>Loading saved items…</p>}
            {!loadingSaved && savedProducts.length === 0 && <EmptyState title="No saved items yet" text="Open a product and tap Save Item to keep it here." />}
            <div className="productGrid">{savedProducts.map((product) => <ProductCard key={product._id} product={product} />)}</div>
          </>
        )}

        {activeTab === 'profile' && (
          <div className="formCard">
            <h1>Profile</h1>
            <div className="profileDetails">
              <p><span>Name</span><b>{auth.user?.name || 'User'}</b></p>
              <p><span>Email</span><b>{auth.user?.email || 'No email'}</b></p>
              <p><span>Account Type</span><b>{auth.user?.role || 'customer'}</b></p>
              <p><span>Status</span><b>{auth.user?.status || 'active'}</b></p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function PageTitle({ title, subtitle, action, actionLink }) {
  return <div className="pageTitle"><div><h1>{title}</h1><p>{subtitle}</p></div>{actionLink ? <Link className="primaryButton small" to={actionLink}><Plus size={16} /> {action}</Link> : action ? <button className="darkButton small">{action}</button> : null}</div>;
}

function Metric({ icon, label, value, badge, muted, warn }) {
  return <div className="metricCard">{icon && <span className="metricIcon">{icon}</span>}{badge && <b className={`metricBadge ${warn ? 'warn' : muted ? 'muted' : ''}`}>{badge}</b>}<h2>{value}</h2><p>{label}</p></div>;
}

function DataPanel({ search, children, q = '', onSearchChange = () => {} }) {
  return (
    <div className="dataPanel">
      <div className="panelTools">
        <div className="searchBox" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 999, padding: '0 13px', flex: 1, maxWidth: 340 }}>
          <Search size={16} />
          <input
            style={{ background: 'transparent', border: 0, outline: 0, fontSize: 14, width: '100%', minHeight: 36 }}
            placeholder={search}
            value={q}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
      {children}
    </div>
  );
}

function Protected({ auth, children, roles }) {
  if (!auth.user) return <Navigate to="/login" replace />;
  if (auth.user.role === 'super_admin') return <Navigate to="/login" replace />;
  if (roles && !roles.includes(auth.user.role)) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const auth = useAuth();
  const cartStorageKey = auth.user?.id ? `bazaarx_cart_${auth.user.id}` : 'bazaarx_cart_guest';
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem(cartStorageKey) || '[]'));
  const [cartReadyKey, setCartReadyKey] = useState(cartStorageKey);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem(cartStorageKey) || '[]'));
    setCartReadyKey(cartStorageKey);
  }, [cartStorageKey]);

  useEffect(() => {
    if (cartReadyKey !== cartStorageKey) return;
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  }, [cart, cartReadyKey, cartStorageKey]);

  const cartApi = useMemo(() => ({
    addToCart(product) {
      setCart((items) => {
        const existing = items.find((item) => item._id === product._id);
        if (existing) {
          return items.map((item) =>
            item._id === product._id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock || item.quantity + 1) } : item
          );
        }
        return [...items, { ...product, quantity: 1 }];
      });
    },
    updateQty(id, delta) {
      setCart((items) => items.map((item) => item._id === id ? { ...item, quantity: Math.max(1, Math.min(item.stock || item.quantity + delta, item.quantity + delta)) } : item));
    },
    removeFromCart(id) {
      setCart((items) => items.filter((item) => item._id !== id));
    },
    clearCart() {
      setCart([]);
    }
  }), []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login auth={auth} />} />
        <Route path="/register" element={<Register auth={auth} />} />
        <Route path="/marketplace" element={<Marketplace cart={cart} addToCart={cartApi.addToCart} />} />
        <Route path="/marketplace/products/:id" element={<ProductDetail cartCount={cartCount} addToCart={cartApi.addToCart} />} />
        <Route path="/cart" element={<CartPage cart={cart} cartCount={cartCount} updateQty={cartApi.updateQty} removeFromCart={cartApi.removeFromCart} />} />
        <Route path="/checkout" element={<Protected auth={auth} roles={['customer']}><Checkout cart={cart} clearCart={cartApi.clearCart} /></Protected>} />
        <Route path="/order-success" element={<Protected auth={auth} roles={['customer']}><OrderSuccess /></Protected>} />
        <Route path="/account" element={<Protected auth={auth}><AccountPage auth={auth} /></Protected>} />
        <Route path="/seller" element={<Protected auth={auth} roles={['seller']}><SellerDashboard /></Protected>} />
        <Route path="/seller/products" element={<Protected auth={auth} roles={['seller']}><SellerProducts /></Protected>} />
        <Route path="/seller/products/new" element={<Protected auth={auth} roles={['seller']}><AddProduct /></Protected>} />
        <Route path="/seller/products/:id/edit" element={<Protected auth={auth} roles={['seller']}><EditProduct /></Protected>} />
        <Route path="/seller/orders" element={<Protected auth={auth} roles={['seller']}><SellerOrders /></Protected>} />
        <Route path="/seller/wallet" element={<Protected auth={auth} roles={['seller']}><SellerWalletPage /></Protected>} />
        <Route path="/seller/customers" element={<Protected auth={auth} roles={['seller']}><CustomersPage /></Protected>} />
        <Route path="/seller/ai" element={<Protected auth={auth} roles={['seller']}><AiPage /></Protected>} />
        <Route path="/seller/subscription" element={<Protected auth={auth} roles={['seller']}><SubscriptionPage /></Protected>} />
        <Route path="/seller/settings" element={<Protected auth={auth} roles={['seller']}><SettingsPage /></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
