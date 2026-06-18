import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User, ShoppingBag, CreditCard, FileText, LogOut } from 'lucide-react';
import './Account.css';

export default function AccountLayout() {
  const { user, logout, loading } = useAuth();
  if (loading) return <div className="account-loading">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="account-page">
      <aside className="account-sidebar">
        <div className="account-user">
          <div className="account-avatar">{user.first_name[0]}{user.last_name[0]}</div>
          <div>
            <p className="account-name">{user.first_name} {user.last_name}</p>
            <p className="account-email">{user.email}</p>
          </div>
        </div>
        <nav className="account-nav">
          <NavLink to="/account" end><User size={16} />Profile</NavLink>
          <NavLink to="/account/orders"><ShoppingBag size={16} />Orders</NavLink>
          <NavLink to="/account/subscriptions"><CreditCard size={16} />Subscriptions</NavLink>
          <NavLink to="/account/invoices"><FileText size={16} />Invoices</NavLink>
          <button onClick={logout}><LogOut size={16} />Sign Out</button>
        </nav>
      </aside>
      <main className="account-main">
        <Outlet />
      </main>
    </div>
  );
}
