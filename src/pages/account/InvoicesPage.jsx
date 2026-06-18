import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/invoices/my').then(r => setInvoices(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="account-section"><p>Loading…</p></div>;

  return (
    <div className="account-section">
      <h2>Invoices</h2>
      {invoices.length === 0 ? (
        <div className="empty-state"><p>No invoices yet.</p></div>
      ) : (
        <table className="invoice-table">
          <thead><tr>
            <th>Invoice #</th><th>Date</th><th>Type</th><th>Amount</th><th>Status</th><th>PDF</th>
          </tr></thead>
          <tbody>
            {invoices.map(inv => (
              <tr key={inv.id}>
                <td>{inv.invoice_number}</td>
                <td>{new Date(inv.created_at).toLocaleDateString()}</td>
                <td style={{ textTransform: 'capitalize' }}>{inv.type.replace('_', '-')}</td>
                <td>${Number(inv.total).toFixed(2)}</td>
                <td><span className={`status-badge status-${inv.status}`}>{inv.status}</span></td>
                <td>{inv.pdf_url ? <a href={inv.pdf_url} target="_blank" rel="noopener">Download</a> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
