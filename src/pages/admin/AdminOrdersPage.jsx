import { useEffect, useState } from 'react';
import api from '../../api/client';

const STATUSES = ['pending','paid','processing','shipped','delivered','cancelled','refunded'];

export default function AdminOrdersPage() {
  const [data, setData] = useState({ orders: [], total: 0 });
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/orders', { params: filter ? { status: filter } : {} })
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    load();
  };

  return (
    <>
      <div className="admin-header">
        <h2>Orders ({data.total})</h2>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="status-select">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th><th>Update Status</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{textAlign:'center',padding:24,color:'#aaa'}}>Loading…</td></tr>
              : data.orders.map(o => (
              <tr key={o.id}>
                <td>#{o.id.slice(0,8).toUpperCase()}</td>
                <td>{o.first_name} {o.last_name}<br/><small style={{color:'#888'}}>{o.email}</small></td>
                <td>${Number(o.total).toFixed(2)}</td>
                <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
                <td>
                  <select className="status-select" value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
