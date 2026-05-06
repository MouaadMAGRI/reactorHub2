import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Hooks';
import './Auth.css';

export const Register = () => {
  const { register, loading } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(form.username, form.email, form.password, form.displayName);
      navigate('/');
    } catch (err: unknown | void | Error ) {
      setError((err as Error).message);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">⚛ ReactorHub</div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Join the reactor community</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handle} className="auth-form">
          <div className="field">
            <label>Display Name</label>
            <input type="text" value={form.displayName} onChange={set('displayName')} placeholder="Your Name" />
          </div>
          <div className="field">
            <label>Username <span className="required">*</span></label>
            <input type="text" value={form.username} onChange={set('username')} placeholder="cool_reactor" required minLength={3} />
          </div>
          <div className="field">
            <label>Email <span className="required">*</span></label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password <span className="required">*</span></label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required minLength={6} />
          </div>
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? <span className="loading__spinner loading__spinner--sm"/> : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};