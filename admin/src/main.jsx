import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeDollarSign,
  Bell,
  Box,
  Filter,
  Lock,
  Mail,
  Menu,
  Search,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Store,
  Sun,
  Moon,
  Users
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
  const token = localStorage.getItem('bazaarx_admin_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
};

function useAdminAuth() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bazaarx_admin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data) => {
    localStorage.setItem('bazaarx_admin_token', data.token);
    localStorage.setItem('bazaarx_admin_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('bazaarx_admin_token');
    localStorage.removeItem('bazaarx_admin_user');
    setUser(null);
  };

  return { user, saveSession, logout };
}

function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="brandMark"><Sparkles size={18} /></span>
      <span>BazaarX Admin</span>
    </Link>
  );
}

function Login({ auth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      if (data.user.role !== 'super_admin') {
        setError('Only super admin accounts can use this portal.');
        return;
      }
      auth.saveSession(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="authPage">
      <div className="authCard">
        <Brand />
        <h1>Admin Portal</h1>
        <p>Sign in with a super admin account.</p>
        <form className="authForm" onSubmit={submit}>
          <label>Email address</label>
          <div className="inputIcon"><Mail size={18} /><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <label>Password</label>
          <div className="inputIcon"><Lock size={18} /><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          {error && <p className="errorText">{error}</p>}
          <button className="darkButton" type="submit">Sign in to Admin</button>
        </form>
        <p className="adminLoginNote">Seed admin is created by backend seed script. Do not expose this portal publicly without production hardening.</p>
      </div>
    </div>
  );
}

function AdminShell({ auth, children }) {
  const [railOpen, setRailOpen] = useState(false);
  const location = useLocation();
  const links = [
    ['/', 'Overview', <Store size={19} />],
    ['/sellers', 'Sellers', <Users size={19} />],
    ['/customers', 'Customers', <Users size={19} />],
    ['/products', 'Products', <Box size={19} />],
    ['/orders', 'Orders', <ShoppingCart size={19} />],
    ['/payments', 'Payments', <BadgeDollarSign size={19} />],
    ['/payouts', 'Payouts', <BadgeDollarSign size={19} />],
    ['/plans', 'Plans', <BadgeDollarSign size={19} />]
  ];

  return (
    <div className={railOpen ? 'appShell railExpanded' : 'appShell'}>
      {railOpen && <button className="railBackdrop" type="button" aria-label="Close menu" onClick={() => setRailOpen(false)} />}
      <aside className={railOpen ? 'sideRail open' : 'sideRail'}>
        <button className="menuButton railToggle" type="button" aria-label="Toggle menu" onClick={() => setRailOpen((open) => !open)}>
          <Menu size={19} />
          <span>Admin</span>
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
          <button className="softButton" onClick={auth.logout}>Sign Out</button>
          <ThemeToggle />
          <Bell size={20} />
        </div>
        <AdminNav />
        {children}
      </main>
    </div>
  );
}

function AdminNav() {
  const location = useLocation();
  const links = [
    ['/', 'Overview'],
    ['/sellers', 'Sellers'],
    ['/customers', 'Customers'],
    ['/products', 'Products'],
    ['/orders', 'Orders'],
    ['/payments', 'Payments'],
    ['/commissions', 'Commissions'],
    ['/payouts', 'Payouts'],
    ['/plans', 'Plans']
  ];

  return (
    <nav className="adminNavLinks">
      {links.map(([href, label]) => <Link className={location.pathname === href ? 'active' : ''} key={href} to={href}>{label}</Link>)}
    </nav>
  );
}

function PageTitle({ title, subtitle }) {
  return <div className="pageTitle"><div><h1>{title}</h1><p>{subtitle}</p></div></div>;
}

function Metric({ icon, label, value, tone = 'up' }) {
  return (
    <div className="metricCard enhancedMetric">
      {icon && <span className="metricIcon">{icon}</span>}
      <span className={tone === 'down' ? 'metricBadge muted' : 'metricBadge'}>{tone === 'down' ? '↓ -2%' : '↗ +12%'}</span>
      <h2>{value}</h2>
      <p>{label}</p>
      <svg className="sparkline" viewBox="0 0 120 36" aria-hidden="true">
        <path d={tone === 'down' ? 'M2 7 C24 10 31 24 47 19 S73 12 88 22 S108 30 118 26' : 'M2 28 C22 22 29 30 46 18 S70 20 86 10 S106 8 118 4'} />
      </svg>
    </div>
  );
}

function DataPanel({ search, children, q = '', onSearchChange = () => {}, onFilterClick, filtersActive = false }) {
  return (
    <div className="dataPanel">
      <div className="panelTools">
        <div className="searchBox" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 999, padding: '0 13px', flex: 1, maxWidth: 360 }}>
          <Search size={16} />
          <input
            style={{ background: 'transparent', border: 0, outline: 0, fontSize: 14, width: '100%', minHeight: 36 }}
            placeholder={search}
            value={q}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
        {onFilterClick && <button className={filtersActive ? 'activeTool' : ''} type="button" onClick={onFilterClick}><Filter size={16} /> Filters</button>}
      </div>
      {children}
    </div>
  );
}

function EmptyState({ title, text }) {
  return <div className="emptyState"><h2>{title}</h2><p>{text}</p></div>;
}

function Overview() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/dashboard').then((data) => setStats(data.stats)).catch((err) => setError(err.message));
    api('/admin/orders').then((data) => setOrders(data.orders || [])).catch(() => {});
  }, []);

  return (
    <>
      <PageTitle title="Platform Overview" subtitle="Live marketplace metrics from backend data." />
      {error && <p className="errorText">{error}</p>}
      <div className="metricGrid">
        <Metric icon={<Store />} label="Total Sellers" value={stats?.sellers ?? 0} />
        <Metric icon={<Users />} label="Total Customers" value={stats?.customers ?? 0} />
        <Metric icon={<ShoppingCart />} label="Total Orders" value={stats?.orders ?? 0} />
        <Metric icon={<BadgeDollarSign />} label="Platform Revenue" value={`$${Number(stats?.revenue || 0).toFixed(2)}`} />
      </div>
      <div className="dashboardGrid">
        <section className="analyticsCard">
          <div><h2>Revenue Analytics</h2><p>7-day marketplace pulse</p></div>
          <div className="areaChart" aria-label="Revenue trend chart"><i /><i /><i /><i /><i /><i /><i /></div>
        </section>
        <section className="analyticsCard">
          <div><h2>Recent Orders</h2><p>Latest customer activity</p></div>
          {orders.slice(0, 5).map((order) => (
            <div className="miniOrder" key={order._id}>
              <span>#{order._id.slice(-6).toUpperCase()}</span>
              <b>${Number(order.totalAmount || 0).toFixed(2)}</b>
              <em>{order.status}</em>
            </div>
          ))}
          {orders.length === 0 && <p className="notice">No orders yet.</p>}
        </section>
        <section className="analyticsCard">
          <div><h2>Top Sellers</h2><p>Current leaderboard snapshot</p></div>
          {['Velvet & Co.', 'Earth & Fire', 'Ali Store'].map((seller, index) => (
            <div className="sellerRank" key={seller}>
              <span>{seller.slice(0, 2).toUpperCase()}</span>
              <p>{seller}<i style={{ width: `${88 - index * 18}%` }} /></p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function UsersPage({ role, title, subtitle }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const load = () => {
    api(`/admin/users?role=${role}`).then((data) => setUsers(data.users || [])).catch((err) => setError(err.message));
  };

  useEffect(load, [role]);

  const setStatus = async (userId, status) => {
    setUpdating(userId);
    try {
      await api(`/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch = !q || (u.name?.toLowerCase() || '').includes(q.toLowerCase()) || (u.email?.toLowerCase() || '').includes(q.toLowerCase());
    const matchesStatus = !statusFilter || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <PageTitle title={title} subtitle={subtitle} />
      {error && <p className="errorText" style={{ margin: '0 17px 16px' }}>{error}</p>}
      <DataPanel
        search="Search by name or email..."
        q={q}
        onSearchChange={setQ}
        onFilterClick={() => setShowFilters((open) => !open)}
        filtersActive={showFilters || Boolean(statusFilter)}
      >
        {showFilters && (
          <div className="filterBar">
            <label>Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="warned">Warned</option>
                <option value="suspended">Suspended</option>
              </select>
            </label>
            <button className="softButton" type="button" onClick={() => setStatusFilter('')}>Clear</button>
          </div>
        )}
        {filtered.length === 0
          ? <EmptyState title={`No ${role}s yet`} text={`Real ${role} accounts will appear here.`} />
          : <table>
              <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user._id}>
                    <td><b>{user.name}</b></td>
                    <td>{user.email}</td>
                    <td><span className={user.status === 'active' ? 'pill green' : user.status === 'warned' ? 'pill yellow' : 'pill red'}>{user.status}</span></td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="tableActions">
                        {user.status !== 'active' && <button className="softButton" disabled={updating === user._id} onClick={() => setStatus(user._id, 'active')}>Activate</button>}
                        {user.status === 'active' && <button className="dangerButton" disabled={updating === user._id} onClick={() => setStatus(user._id, 'warned')}>Warn</button>}
                        {user.status !== 'suspended' && <button className="dangerButton" disabled={updating === user._id} onClick={() => setStatus(user._id, 'suspended')}>Suspend</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>}
      </DataPanel>
    </>
  );
}

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    api('/admin/products').then((data) => setProducts(data.products || [])).catch((err) => setError(err.message));
  }, []);

  const productCategories = [...new Set(products.map((product) => product.category).filter(Boolean))];
  const filteredProducts = products.filter((product) => {
    const matchesSearch = !q ||
      (product.name?.toLowerCase() || '').includes(q.toLowerCase()) ||
      (product.category?.toLowerCase() || '').includes(q.toLowerCase()) ||
      (product.sellerProfile?.shopName || '').toLowerCase().includes(q.toLowerCase());
    const matchesStatus = !statusFilter || product.status === statusFilter;
    const matchesCategory = !categoryFilter || product.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <>
      <PageTitle title="Product Moderation" subtitle="Real products from the database." />
      {error && <p className="errorText">{error}</p>}
      <DataPanel
        search="Search products by name or seller..."
        q={q}
        onSearchChange={setQ}
        onFilterClick={() => setShowFilters((open) => !open)}
        filtersActive={showFilters || Boolean(statusFilter || categoryFilter)}
      >
        {showFilters && (
          <div className="filterBar">
            <label>Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
                <option value="blocked">Blocked</option>
              </select>
            </label>
            <label>Category
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="">All categories</option>
                {productCategories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <button className="softButton" type="button" onClick={() => { setStatusFilter(''); setCategoryFilter(''); }}>Clear</button>
          </div>
        )}
        {filteredProducts.length === 0 ? <EmptyState title="No matching products" text={products.length ? 'Try another product name, seller, or category.' : 'Seller products will appear here after they are created.'} /> : <table><thead><tr><th>Product</th><th>Seller</th><th>Category</th><th>Stock</th><th>Status</th></tr></thead><tbody>{filteredProducts.map((product) => <tr key={product._id}><td><b>{product.name}</b></td><td>{product.sellerProfile?.shopName || 'Seller'}</td><td>{product.category}</td><td>{product.stock}</td><td><span className={product.status === 'active' ? 'pill green' : 'pill red'}>{product.status}</span></td></tr>)}</tbody></table>}
      </DataPanel>
    </>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    api('/admin/orders').then((data) => setOrders(data.orders || [])).catch((err) => setError(err.message));
  }, []);

  const orderStatuses = [...new Set(orders.map((order) => order.status).filter(Boolean))];
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = !q ||
      order._id.toLowerCase().includes(q.toLowerCase()) ||
      (order.customer?.name || '').toLowerCase().includes(q.toLowerCase()) ||
      order.status.toLowerCase().includes(q.toLowerCase()) ||
      String(order.totalAmount).includes(q);
    const matchesStatus = !statusFilter || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <PageTitle title="Orders" subtitle="Real orders from customer checkout." />
      {error && <p className="errorText">{error}</p>}
      <DataPanel
        search="Search orders..."
        q={q}
        onSearchChange={setQ}
        onFilterClick={() => setShowFilters((open) => !open)}
        filtersActive={showFilters || Boolean(statusFilter)}
      >
        {showFilters && (
          <div className="filterBar">
            <label>Status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">All statuses</option>
                {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <button className="softButton" type="button" onClick={() => setStatusFilter('')}>Clear</button>
          </div>
        )}
        {filteredOrders.length === 0 ? <EmptyState title="No matching orders" text={orders.length ? 'Try another order ID, customer, status, or amount.' : 'Orders will appear here after customers check out.'} /> : <table><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order._id}><td>{order._id.slice(-8)}</td><td>{order.customer?.name || 'Customer'}</td><td>${Number(order.totalAmount).toFixed(2)}</td><td><span className="pill yellow">{order.status}</span></td><td>{new Date(order.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>}
      </DataPanel>
    </>
  );
}

function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/plans').then((data) => setPlans(data.plans || [])).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <PageTitle title="Subscription Plans" subtitle="Plan tiers seeded in MongoDB." />
      {error && <p className="errorText">{error}</p>}
      <div className="metricGrid">
        {plans.map((plan) => <div className="planCard" key={plan._id}><h3>{plan.name}</h3><strong>${plan.priceMonthly}<span>/mo</span></strong><p>Product Limit <b>{plan.productLimit}</b></p><p>AI Credits <b>{plan.aiCreditsMonthly}</b></p></div>)}
      </div>
      {plans.length === 0 && <EmptyState title="No plans yet" text="Run backend seed to create Free, Starter, and Growth plans." />}
    </>
  );
}

function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/admin/payments').then((data) => setPayments(data.payments || [])).catch((err) => setError(err.message));
  useEffect(load, []);

  const verify = async (id) => {
    await api(`/admin/payments/${id}/verify-manual`, { method: 'PATCH' });
    load();
  };
  const reject = async (id) => {
    await api(`/admin/payments/${id}/reject-manual`, { method: 'PATCH' });
    load();
  };

  return (
    <>
      <PageTitle title="Payments" subtitle="Customer payments and manual verification queue." />
      {error && <p className="errorText">{error}</p>}
      <DataPanel search="Search payments...">
        {payments.length === 0 ? <EmptyState title="No payments yet" text="Payments will appear after checkout." /> : <table><thead><tr><th>Customer</th><th>Method</th><th>Provider</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment._id}><td>{payment.customer?.name || 'Customer'}</td><td>{payment.paymentMethod}</td><td>{payment.provider}</td><td>PKR {Number(payment.amount).toFixed(2)}</td><td><span className="pill yellow">{payment.status}</span></td><td><div className="tableActions">{payment.paymentMethod?.startsWith('manual_') && payment.status === 'pending' && <><button className="softButton" onClick={() => verify(payment._id)}>Verify</button><button className="dangerButton" onClick={() => reject(payment._id)}>Reject</button></>}</div></td></tr>)}</tbody></table>}
      </DataPanel>
    </>
  );
}

function CommissionsPage() {
  const [commissions, setCommissions] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/admin/commissions').then((data) => setCommissions(data.commissions || [])).catch((err) => setError(err.message));
  }, []);
  return (
    <>
      <PageTitle title="Commissions" subtitle="BazaarX commission calculated from paid payments." />
      {error && <p className="errorText">{error}</p>}
      <DataPanel search="Search commissions...">
        {commissions.length === 0 ? <EmptyState title="No commissions yet" text="Commissions appear when payments are marked paid." /> : <table><thead><tr><th>Seller</th><th>Order Amount</th><th>Rate</th><th>Commission</th><th>Seller Amount</th><th>Status</th></tr></thead><tbody>{commissions.map((commission) => <tr key={commission._id}><td>{commission.seller?.name || 'Seller'}</td><td>PKR {Number(commission.orderAmount).toFixed(2)}</td><td>{commission.commissionRate}%</td><td>PKR {Number(commission.commissionAmount).toFixed(2)}</td><td>PKR {Number(commission.sellerAmount).toFixed(2)}</td><td><span className="pill green">{commission.status}</span></td></tr>)}</tbody></table>}
      </DataPanel>
    </>
  );
}

function PayoutsPage() {
  const [payouts, setPayouts] = useState([]);
  const [error, setError] = useState('');

  const load = () => api('/admin/payouts').then((data) => setPayouts(data.payouts || [])).catch((err) => setError(err.message));
  useEffect(load, []);

  const update = async (id, status) => {
    await api(`/admin/payouts/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  return (
    <>
      <PageTitle title="Payout Requests" subtitle="Process seller payout requests from available balances." />
      {error && <p className="errorText">{error}</p>}
      <DataPanel search="Search payouts...">
        {payouts.length === 0 ? <EmptyState title="No payout requests yet" text="Seller payout requests will appear here." /> : <table><thead><tr><th>Seller</th><th>Amount</th><th>Method</th><th>Account</th><th>Status</th><th>Actions</th></tr></thead><tbody>{payouts.map((payout) => <tr key={payout._id}><td>{payout.seller?.name || 'Seller'}</td><td>PKR {Number(payout.amount).toFixed(2)}</td><td>{payout.method}</td><td>{payout.accountTitle}<br />{payout.accountNumber}</td><td><span className="pill yellow">{payout.status}</span></td><td><div className="tableActions">{payout.status === 'requested' && <button className="softButton" onClick={() => update(payout._id, 'processing')}>Processing</button>}{['requested', 'processing'].includes(payout.status) && <button className="softButton" onClick={() => update(payout._id, 'paid')}>Paid</button>}{payout.status !== 'paid' && <button className="dangerButton" onClick={() => update(payout._id, 'rejected')}>Reject</button>}</div></td></tr>)}</tbody></table>}
      </DataPanel>
    </>
  );
}

function Protected({ auth, children }) {
  if (!auth.user) return <Navigate to="/login" replace />;
  if (auth.user.role !== 'super_admin') return <Navigate to="/login" replace />;
  return children;
}

function App() {
  const auth = useAdminAuth();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login auth={auth} />} />
        <Route path="/" element={<Protected auth={auth}><AdminShell auth={auth}><Overview /></AdminShell></Protected>} />
        <Route path="/sellers" element={<Protected auth={auth}><AdminShell auth={auth}><UsersPage role="seller" title="Sellers Management" subtitle="Real seller accounts from the database." /></AdminShell></Protected>} />
        <Route path="/customers" element={<Protected auth={auth}><AdminShell auth={auth}><UsersPage role="customer" title="Customers" subtitle="Real customer accounts from the database." /></AdminShell></Protected>} />
        <Route path="/products" element={<Protected auth={auth}><AdminShell auth={auth}><ProductsPage /></AdminShell></Protected>} />
        <Route path="/orders" element={<Protected auth={auth}><AdminShell auth={auth}><OrdersPage /></AdminShell></Protected>} />
        <Route path="/payments" element={<Protected auth={auth}><AdminShell auth={auth}><PaymentsPage /></AdminShell></Protected>} />
        <Route path="/commissions" element={<Protected auth={auth}><AdminShell auth={auth}><CommissionsPage /></AdminShell></Protected>} />
        <Route path="/payouts" element={<Protected auth={auth}><AdminShell auth={auth}><PayoutsPage /></AdminShell></Protected>} />
        <Route path="/plans" element={<Protected auth={auth}><AdminShell auth={auth}><PlansPage /></AdminShell></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
