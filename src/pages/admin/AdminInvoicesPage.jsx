import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/invoices').then(r => setInvoices(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="admin-header"><h2>Invoices</h2></div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>Invoice #</th><th>Customer</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th><th>PDF</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} style={{textAlign:'center',padding:24}}>Loading…</td></tr>
              : invoices.map(inv => (
              <tr key={inv.id}>
                <td>{inv.invoice_number}</td>
                <td>{inv.first_name} {inv.last_name}<br/><small style={{color:'#888'}}>{inv.email}</small></td>
                <td style={{textTransform:'capitalize'}}>{inv.type.replace('_','-')}</td>
                <td>${Number(inv.total).toFixed(2)}</td>
                <td><span className={`status-badge status-${inv.status}`}>{inv.status}</span></td>
                <td>{new Date(inv.created_at).toLocaleDateString()}</td>
                <td>{inv.pdf_url ? <a href={inv.pdf_url} target="_blank" rel="noopener">PDF</a> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
