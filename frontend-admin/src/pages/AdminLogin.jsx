import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ADMIN_PASSWORD = 'admin123';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem('admin_authed', 'true');
        navigate('/dashboard');
      } else {
        setError('Invalid password');
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-admin-bg px-4">
      <div className="w-full max-w-sm bg-admin-card border border-admin-border rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">👮</div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-admin-muted text-sm mt-1">Love Chat Monitoring System</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-admin-muted uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full bg-admin-bg border border-admin-border rounded-xl px-4 py-3 text-white placeholder-admin-muted outline-none focus:border-admin-accent transition-colors"
              required
              autoFocus
            />
          </div>
          {error && <p className="text-admin-danger text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 bg-admin-accent hover:bg-purple-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors"
          >
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>
        <p className="text-center text-admin-muted text-xs mt-6">Default password: admin123</p>
      </div>
    </div>
  );
}
