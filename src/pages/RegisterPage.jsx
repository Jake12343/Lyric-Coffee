import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">☕</div>
        <h1>Create account</h1>
        <p className="auth-subtitle">Join the Lyric Coffee community</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="auth-row">
            <div>
              <label>First Name</label>
              <input value={form.first_name} onChange={set('first_name')} required />
            </div>
            <div>
              <label>Last Name</label>
              <input value={form.last_name} onChange={set('last_name')} required />
            </div>
          </div>
          <label>Email</label>
          <input type="email" value={form.email} onChange={set('email')} required />
          <label>Password <span className="auth-hint">(min 8 characters)</span></label>
          <input type="password" value={form.password} onChange={set('password')} minLength={8} required />
          <label>Phone <span className="auth-hint">(optional)</span></label>
          <input type="tel" value={form.phone} onChange={set('phone')} />
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
