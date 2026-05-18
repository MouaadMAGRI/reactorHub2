import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../Hooks';
import './Auth.css';

const CONTENT_TYPES = ['ANIME', 'MOVIES', 'SERIES', 'DOCUMENTARIES', 'GAMING', 'SPORTS'] as const;
const GENRES = ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 'Romance', 'Sci-Fi', 'Fantasy', 'Animation'] as const;
const INTERESTS = ['Shonen', 'Isekai', 'Slice of Life', 'Mecha', 'Superhero', 'True Crime', 'Mystery', 'Historical'] as const;
const AGE_RANGES = ['Under 18', '18-24', '25-34', '35-44', '45+'] as const;
const FREQUENCIES = ['DAILY', 'WEEKLY', 'OCCASIONALLY'] as const;

function MultiSelect({ label, options, selected, onChange }: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (o: string) =>
    onChange(selected.includes(o) ? selected.filter(x => x !== o) : [...selected, o]);

  return (
    <div className="field">
      <label>{label}</label>
      <div className="multi-select">
        {options.map(o => (
          <button key={o} type="button"
            className={`multi-tag ${selected.includes(o) ? 'multi-tag--active' : ''}`}
            onClick={() => toggle(o)}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function ReactorForm({ onSubmit, loading, error }: {
  onSubmit: (data: Record<string, unknown>) => void;
  loading: boolean;
  error: string;
}) {
  const [form, setForm] = useState({
    username: '', email: '', password: '', displayName: '',
    specialty: '', streamingExperience: '', equipmentDetails: '',
    portfolioLinks: '', bio: '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      role: 'ROLE_REACTOR',
      portfolioLinks: form.portfolioLinks.split('\n').map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handle} className="auth-form">
      <div className="register-section-title">🎬 Account</div>
      <div className="field">
        <label>Display Name</label>
        <input type="text" value={form.displayName} onChange={set('displayName')} placeholder="Your channel name" />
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

      <div className="register-section-title">📋 Reactor Details</div>
      <div className="field">
        <label>Content Specialty <span className="required">*</span></label>
        <select value={form.specialty} onChange={set('specialty')} required>
          <option value="">Select a specialty…</option>
          {CONTENT_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Streaming Experience</label>
        <textarea value={form.streamingExperience} onChange={set('streamingExperience')}
          placeholder="Years, platforms, audience size…" rows={3} />
      </div>
      <div className="field">
        <label>Equipment Details</label>
        <textarea value={form.equipmentDetails} onChange={set('equipmentDetails')}
          placeholder="Camera, mic, capture card, software…" rows={2} />
      </div>
      <div className="field">
        <label>Portfolio / Content Links</label>
        <textarea value={form.portfolioLinks} onChange={set('portfolioLinks')}
          placeholder="One link per line…" rows={3} />
      </div>
      <div className="field">
        <label>Bio / Introduction</label>
        <textarea value={form.bio} onChange={set('bio')}
          placeholder="Tell us about yourself…" rows={3} />
      </div>

      {error && <div className="auth-error">{error}</div>}
      <div className="auth-notice">⏳ Reactor accounts require admin approval before going live.</div>
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? <span className="loading__spinner loading__spinner--sm" /> : 'Apply as Reactor'}
      </button>
    </form>
  );
}

function UserForm({ onSubmit, loading, error }: {
  onSubmit: (data: Record<string, unknown>) => void;
  loading: boolean;
  error: string;
}) {
  const [form, setForm] = useState({
    username: '', email: '', password: '', displayName: '',
    ageRange: '', viewingFrequency: '',
  });
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      role: 'ROLE_USER',
      favoriteContentTypes: contentTypes,
      genrePreferences: genres,
      contentInterests: interests,
    });
  };

  return (
    <form onSubmit={handle} className="auth-form">
      <div className="register-section-title">👤 Account</div>
      <div className="field">
        <label>Display Name</label>
        <input type="text" value={form.displayName} onChange={set('displayName')} placeholder="Your Name" />
      </div>
      <div className="field">
        <label>Username <span className="required">*</span></label>
        <input type="text" value={form.username} onChange={set('username')} placeholder="anime_fan_99" required minLength={3} />
      </div>
      <div className="field">
        <label>Email <span className="required">*</span></label>
        <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
      </div>
      <div className="field">
        <label>Password <span className="required">*</span></label>
        <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required minLength={6} />
      </div>

      <div className="register-section-title">🎯 Preferences <span className="optional">(optional)</span></div>
      <MultiSelect label="Favourite Content Types" options={CONTENT_TYPES} selected={contentTypes} onChange={setContentTypes} />
      <MultiSelect label="Genre Preferences" options={GENRES} selected={genres} onChange={setGenres} />
      <MultiSelect label="Content Interests / Tags" options={INTERESTS} selected={interests} onChange={setInterests} />
      <div className="field">
        <label>Age Range</label>
        <select value={form.ageRange} onChange={set('ageRange')}>
          <option value="">Prefer not to say</option>
          {AGE_RANGES.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Viewing Frequency</label>
        <select value={form.viewingFrequency} onChange={set('viewingFrequency')}>
          <option value="">Prefer not to say</option>
          {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      {error && <div className="auth-error">{error}</div>}
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
        {loading ? <span className="loading__spinner loading__spinner--sm" /> : 'Create account'}
      </button>
    </form>
  );
}

export const Register = () => {
  const { register, loading } = useAuth();
  const [mode, setMode] = useState<'user' | 'reactor'>('user');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (data: Record<string, unknown>) => {
    setError('');
    try {
      await register(
        data.username as string,
        data.email as string,
        data.password as string,
        data.displayName as string | undefined,
        data.role as string,
        data
      );
      navigate('/');
    } catch (err: unknown) {
      setError((err as Error).message || 'Registration failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide">
        <div className="auth-logo">⚛ ReactorHub</div>
        <h1 className="auth-title">Create account</h1>

        <div className="register-toggle">
          <button type="button"
            className={`register-toggle-btn ${mode === 'user' ? 'register-toggle-btn--active' : ''}`}
            onClick={() => setMode('user')}>
            👤 Regular User
          </button>
          <button type="button"
            className={`register-toggle-btn ${mode === 'reactor' ? 'register-toggle-btn--active' : ''}`}
            onClick={() => setMode('reactor')}>
            🎬 Reactor / Creator
          </button>
        </div>

        {mode === 'reactor'
          ? <ReactorForm onSubmit={handleSubmit} loading={loading} error={error} />
          : <UserForm onSubmit={handleSubmit} loading={loading} error={error} />
        }

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};