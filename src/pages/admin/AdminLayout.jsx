import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Package, ShoppingBag, CreditCard, Tag, Users, LogOut, FileText } from 'lucide-react';
import './Admin.css';

export default function AdminLayout() {
  const { user, logout, loading } = useAuth();
  if (loading) return <div className="admin-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.is_admin) return <Navigate to="/account" replace />;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">☕ Admin</div>
        <nav className="admin-nav">
          <NavLink to="/admin" end><LayoutDashboard size={16} />Dashboard</NavLink>
          <NavLink to="/admin/products"><Package size={16} />Products</NavLink>
          <NavLink to="/admin/orders"><ShoppingBag size={16} />Orders</NavLink>
          <NavLink to="/admin/subscriptions"><CreditCard size={16} />Subscriptions</NavLink>
          <NavLink to="/admin/invoices"><FileText size={16} />Invoices</NavLink>
          <NavLink to="/admin/coupons"><Tag size={16} />Coupons</NavLink>
          <NavLink to="/admin/customers"><Users size={16} />Customers</NavLink>
        </nav>
        <button className="admin-logout" onClick={logout}><LogOut size={16} />Sign Out</button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
