import { useEffect, useState } from 'react';
import api from '../../api/client';

const empty = { code: '', discount_type: 'percentage', discount_value: '', min_order_amount: '', max_uses: '', expires_at: '' };

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/coupons').then(r => setCoupons(r.data));
  useEffect(() => { load(); }, []);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/coupons', form);
      await load(); setModal(false); setForm(empty);
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const toggleCoupon = async (id) => { await api.patch(`/coupons/${id}/toggle`); load(); };
  const deleteCoupon = async (id) => { if (confirm('Delete this coupon?')) { await api.delete(`/coupons/${id}`); load(); } };

  return (
    <>
      <div className="admin-header">
        <h2>Coupons</h2>
        <button className="btn-primary btn-sm" onClick={() => setModal(true)}>+ New Coupon</button>
      </div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Uses</th><th>Expires</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>
            {coupons.map(c => (
              <tr key={c.id}>
                <td><strong>{c.code}</strong></td>
                <td>{c.discount_type === 'percentage' ? `${c.discount_value}%` : `$${Number(c.discount_value).toFixed(2)}`}</td>
                <td>${Number(c.min_order_amount).toFixed(2)}</td>
                <td>{c.uses_count}{c.max_uses ? `/${c.max_uses}` : ''}</td>
                <td>{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</td>
                <td>{c.is_active ? '✓' : '✗'}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn-sm btn-edit" onClick={() => toggleCoupon(c.id)}>{c.is_active ? 'Disable' : 'Enable'}</button>
                  <button className="btn-sm" style={{ background: '#fff5f5', color: '#c53030' }} onClick={() => deleteCoupon(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h3>New Coupon</h3>
            <form onSubmit={handleSave} className="admin-form">
              <div><label>Code</label><input value={form.code} onChange={set('code')} placeholder="SAVE20" required style={{ textTransform: 'uppercase' }} /></div>
              <div className="admin-form-row">
                <div><label>Type</label>
                  <select value={form.discount_type} onChange={set('discount_type')}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed ($)</option>
                  </select>
                </div>
                <div><label>Value</label><input type="number" step="0.01" value={form.discount_value} onChange={set('discount_value')} required /></div>
              </div>
              <div className="admin-form-row">
                <div><label>Min Order ($)</label><input type="number" step="0.01" value={form.min_order_amount} onChange={set('min_order_amount')} placeholder="0" /></div>
                <div><label>Max Uses</label><input type="number" value={form.max_uses} onChange={set('max_uses')} placeholder="Unlimited" /></div>
              </div>
              <div><label>Expires At</label><input type="datetime-local" value={form.expires_at} onChange={set('expires_at')} /></div>
              <div className="modal-actions">
                <button type="button" className="btn-sm btn-edit" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary btn-sm" disabled={saving}>{saving ? 'Creating…' : 'Create Coupon'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
