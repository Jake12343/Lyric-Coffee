import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/subscriptions/admin/all').then(r => setSubs(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="admin-header"><h2>Subscriptions</h2></div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>Customer</th><th>Plan</th><th>Status</th><th>Renews</th><th>Cancel?</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={5} style={{textAlign:'center',padding:24}}>Loading…</td></tr>
              : subs.map(s => (
              <tr key={s.id}>
                <td>{s.first_name} {s.last_name}<br/><small style={{color:'#888'}}>{s.email}</small></td>
                <td>{s.plan_name}</td>
                <td><span className={`status-badge status-${s.status}`}>{s.status}</span></td>
                <td>{s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : '—'}</td>
                <td>{s.cancel_at_period_end ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
