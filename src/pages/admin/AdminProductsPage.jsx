import { useEffect, useState } from 'react';
import api from '../../api/client';

const empty = { name: '', slug: '', description: '', price: '', image_url: '', category: '', inventory_count: 0, weight_grams: '', is_active: true };

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/products/admin/all').then(r => setProducts(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = p => { setEditing(p); setForm({ ...p }); setModal(true); };
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) await api.put(`/products/${editing.id}`, form);
      else await api.post('/products', form);
      await load(); setModal(false);
    } catch (err) { alert(err.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const adjustInventory = async (id, adj) => {
    await api.patch(`/products/${id}/inventory`, { adjustment: adj });
    await load();
  };

  return (
    <>
      <div className="admin-header">
        <h2>Products</h2>
        <button className="btn-primary btn-sm" onClick={openCreate}>+ Add Product</button>
      </div>
      <div className="admin-section" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead><tr><th>Name</th><th>Price</th><th>Category</th><th>Inventory</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong><br/><small style={{color:'#888'}}>{p.slug}</small></td>
                <td>${Number(p.price).toFixed(2)}</td>
                <td>{p.category || '—'}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button className="btn-sm btn-edit" onClick={() => adjustInventory(p.id, -1)}>−</button>
                    <span>{p.inventory_count}</span>
                    <button className="btn-sm btn-edit" onClick={() => adjustInventory(p.id, 1)}>+</button>
                  </div>
                </td>
                <td>{p.is_active ? '✓' : '✗'}</td>
                <td><button className="btn-sm btn-edit" onClick={() => openEdit(p)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h3>{editing ? 'Edit Product' : 'New Product'}</h3>
            <form onSubmit={handleSave} className="admin-form">
              <div className="admin-form-row">
                <div><label>Name</label><input value={form.name} onChange={set('name')} required /></div>
                <div><label>Slug</label><input value={form.slug} onChange={set('slug')} required disabled={!!editing} /></div>
              </div>
              <div><label>Description</label><textarea value={form.description} onChange={set('description')} rows={3} /></div>
              <div className="admin-form-row">
                <div><label>Price ($)</label><input type="number" step="0.01" value={form.price} onChange={set('price')} required /></div>
                <div><label>Category</label><input value={form.category} onChange={set('category')} /></div>
              </div>
              <div className="admin-form-row">
                <div><label>Inventory</label><input type="number" value={form.inventory_count} onChange={set('inventory_count')} /></div>
                <div><label>Weight (g)</label><input type="number" value={form.weight_grams} onChange={set('weight_grams')} /></div>
              </div>
              <div><label>Image URL</label><input value={form.image_url} onChange={set('image_url')} /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={form.is_active} onChange={set('is_active')} /> Active
              </label>
              <div className="modal-actions">
                <button type="button" className="btn-sm btn-edit" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary btn-sm" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
