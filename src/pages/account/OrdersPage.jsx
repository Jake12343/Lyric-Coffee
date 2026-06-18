import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="account-section"><p>Loading orders…</p></div>;

  return (
    <div className="account-section">
      <h2>Order History</h2>
      {orders.length === 0 ? (
        <div className="empty-state">
          <p>You haven't placed any orders yet.</p>
          <Link to="/#products" className="btn-primary">Shop Coffee</Link>
        </div>
      ) : orders.map(order => (
        <div className="order-card" key={order.id}>
          <div className="order-card-header">
            <h3>#{order.id.slice(0,8).toUpperCase()}</h3>
            <span className={`status-badge status-${order.status}`}>{order.status}</span>
          </div>
          <div className="order-items-preview">
            {(order.items || []).filter(Boolean).map((item, i) => (
              <div className="order-item-line" key={i}>
                <span>{item.product_name} × {item.quantity}</span>
                <span>${Number(item.total_price).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="order-card-footer">
            <span>{new Date(order.created_at).toLocaleDateString()}</span>
            <strong>Total: ${Number(order.total).toFixed(2)}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
