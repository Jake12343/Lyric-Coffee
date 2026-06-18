import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Check } from 'lucide-react';
import './SubscribePage.css';

export default function SubscribePage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/subscriptions/plans').then(r => setPlans(r.data)).finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (plan) => {
    if (!user) return navigate('/login?redirect=/subscribe');
    setCheckingOut(plan.id);
    try {
      const { data } = await api.post('/subscriptions/checkout', { plan_id: plan.id });
      window.location.href = data.url;
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start checkout');
    } finally {
      setCheckingOut(null);
    }
  };

  if (loading) return <div className="subscribe-page loading">Loading plans…</div>;

  return (
    <div className="subscribe-page">
      <div className="subscribe-hero">
        <h1>Fresh Coffee, Every Delivery</h1>
        <p>Subscribe and save — roasted to order and shipped to your door.</p>
      </div>

      <div className="plans-grid">
        {plans.map((plan, i) => {
          const features = typeof plan.features === 'string' ? JSON.parse(plan.features) : (plan.features || []);
          const isBiweekly = plan.interval === 'week';
          return (
            <div key={plan.id} className={`plan-card ${isBiweekly ? 'featured' : ''}`}>
              {isBiweekly && <div className="plan-badge">Best Value</div>}
              <h2>{plan.name}</h2>
              <div className="plan-price">
                <span className="price">${Number(plan.price).toFixed(2)}</span>
                <span className="period">/{plan.interval === 'week' ? '2 weeks' : 'month'}</span>
              </div>
              <p className="plan-desc">{plan.description}</p>
              <ul className="plan-features">
                {features.map((f, j) => (
                  <li key={j}><Check size={16} /><span>{f}</span></li>
                ))}
              </ul>
              <button
                className={`btn-primary plan-btn ${isBiweekly ? '' : 'outline'}`}
                onClick={() => handleSubscribe(plan)}
                disabled={checkingOut === plan.id}
              >
                {checkingOut === plan.id ? 'Redirecting…' : `Subscribe — $${Number(plan.price).toFixed(2)}`}
              </button>
              <p className="plan-cancel">Cancel anytime. No commitment.</p>
            </div>
          );
        })}
      </div>

      <div className="subscribe-faq">
        <h2>How it works</h2>
        <div className="faq-grid">
          <div><h3>1. Pick your plan</h3><p>Choose monthly or biweekly delivery — whatever keeps your cup full.</p></div>
          <div><h3>2. We roast & ship</h3><p>Every batch is roasted fresh within 24 hours of your order date.</p></div>
          <div><h3>3. Enjoy & repeat</h3><p>Your subscription renews automatically. Pause or cancel anytime from your account.</p></div>
        </div>
      </div>
    </div>
  );
}
