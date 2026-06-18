import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../api/client';

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [params] = useSearchParams();

  useEffect(() => {
    api.get('/subscriptions/my').then(r => setSubs(r.data)).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this subscription at the end of the current period?')) return;
    setActionLoading(id);
    try {
      const { data } = await api.post(`/subscriptions/${id}/cancel`);
      setSubs(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
    } catch { alert('Failed to cancel'); }
    finally { setActionLoading(null); }
  };

  const handleReactivate = async (id) => {
    setActionLoading(id);
    try {
      const { data } = await api.post(`/subscriptions/${id}/reactivate`);
      setSubs(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
    } catch { alert('Failed to reactivate'); }
    finally { setActionLoading(null); }
  };

  if (loading) return <div className="account-section"><p>Loading…</p></div>;

  return (
    <div className="account-section">
      <h2>My Subscriptions</h2>
      {params.get('success') && <div style={{ background: '#f0fff4', color: '#276749', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>Subscription activated!</div>}
      {subs.length === 0 ? (
        <div className="empty-state">
          <p>You don't have any active subscriptions.</p>
          <Link to="/subscribe" className="btn-primary">See Plans</Link>
        </div>
      ) : subs.map(sub => (
        <div className="sub-card" key={sub.id}>
          <div className="sub-card-header">
            <div>
              <p className="sub-plan-name">{sub.plan_name}</p>
              <span className={`status-badge status-${sub.status}`}>{sub.status}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="sub-price">${Number(sub.plan_price).toFixed(2)}</span>
              <span className="sub-period">/{sub.interval === 'week' ? '2 weeks' : 'month'}</span>
            </div>
          </div>
          <div className="sub-details">
            {sub.current_period_end && <p>Next billing: {new Date(sub.current_period_end).toLocaleDateString()}</p>}
            {sub.cancel_at_period_end && <p style={{ color: '#c53030' }}>Cancels on {new Date(sub.current_period_end).toLocaleDateString()}</p>}
          </div>
          <div className="sub-actions">
            {sub.status === 'active' && !sub.cancel_at_period_end && (
              <button className="btn-danger" onClick={() => handleCancel(sub.id)} disabled={actionLoading === sub.id}>
                {actionLoading === sub.id ? '…' : 'Cancel'}
              </button>
            )}
            {sub.cancel_at_period_end && (
              <button className="btn-success" onClick={() => handleReactivate(sub.id)} disabled={actionLoading === sub.id}>
                {actionLoading === sub.id ? '…' : 'Keep Subscription'}
              </button>
            )}
          </div>
        </div>
      ))}
      <Link to="/subscribe" className="btn-secondary" style={{ display: 'inline-block', marginTop: 16 }}>
        + Add Subscription
      </Link>
    </div>
  );
}
