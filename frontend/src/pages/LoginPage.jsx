import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'OWNER') navigate('/owner');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@123');
    setError('');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <span className="eyebrow">Account Access</span>
        <h1 className="page-title" style={{ fontSize: '2rem', marginTop: '6px', marginBottom: '8px' }}>
          Sign in to RentEase
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: 0, marginBottom: '24px' }}>
          Manage your rentals, equipment listings, or platform operations.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-box">
          <div className="eyebrow" style={{ marginBottom: '8px' }}>Demo Accounts (Click to Fill)</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('customer@rentease.in')}>
              Customer
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('owner@rentease.in')}>
              Owner
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@rentease.in')}>
              Admin
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '20px', marginBottom: 0 }}>
          New to RentEase?{' '}
          <Link to="/register" style={{ color: '#183D32', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
