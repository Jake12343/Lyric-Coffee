import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/client';
import { CheckCircle } from 'lucide-react';
import './CheckoutSuccess.css';

export default function CheckoutSuccessPage() {
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionId = params.get('session_id');
    if (!sessionId) { setLoading(false); return; }
    api.get(`/checkout/success/${sessionId}`)
      .then(r => setOrder(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="success-page">
      <div className="success-card">
        <CheckCircle size={64} color="#38a169" strokeWidth={1.5} />
        <h1>Order Confirmed!</h1>
        <p>Thank you for your purchase. A confirmation email is on its way.</p>
        {order && (
          <div className="success-details">
            <p><strong>Order ID:</strong> {order.id?.slice(0,8).toUpperCase()}</p>
            {order.total && <p><strong>Total:</strong> ${Number(order.total).toFixed(2)}</p>}
          </div>
        )}
        <div className="success-actions">
          <Link to="/account/orders" className="btn-primary">View Order</Link>
          <Link to="/" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
