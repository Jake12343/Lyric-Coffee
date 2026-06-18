import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/customers').then(r => setCustomers(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="admin-header"><h2>Customers</h2></div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Orders</th><th>Lifetime Value</th><th>Subs</th><th>Joined</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{textAlign:'center',padding:24}}>Loading…</td></tr>
              : customers.map(c => (
              <tr key={c.id}>
                <td>{c.first_name} {c.last_name}</td>
                <td>{c.email}</td>
                <td>{c.order_count}</td>
                <td>${Number(c.lifetime_value).toFixed(2)}</td>
                <td>{c.subscription_count}</td>
                <td>{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
