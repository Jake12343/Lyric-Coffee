import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import './AuthPages.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">☕</div>
        <h1>Reset password</h1>
        {sent ? (
          <div className="auth-success">
            <p>If that email is registered, you'll receive a reset link shortly.</p>
            <Link to="/login" className="btn-primary auth-submit" style={{display:'block',textAlign:'center',marginTop:16}}>Back to Login</Link>
          </div>
        ) : (
          <>
            <p className="auth-subtitle">Enter your email and we'll send a reset link</p>
            {error && <div className="auth-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <label>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
              <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                {loading ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>
            <p className="auth-switch"><Link to="/login">Back to login</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
