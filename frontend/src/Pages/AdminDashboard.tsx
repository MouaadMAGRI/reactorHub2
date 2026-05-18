import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  AdminStats, Video, User, PageResponse, AuditLog,
  ReactorProfile, ContentPreferenceAnalytics
} from '../types';
import { Loading, ErrorMessage } from '../Components';
import apiClient from '../Services/apiClient';
import { useAuth } from '../Hooks';
import { formatCount, timeAgo } from '../Utils/Constants';
import './AdminDashboard.css';

type Tab = 'overview' | 'users' | 'pending' | 'flagged' | 'analytics' | 'audit';

const Badge = ({ text, color }: { text: string; color: string }) => (
  <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, background: color, color: '#fff', fontWeight: 600, display: 'inline-block' }}>{text}</span>
);

const roleBadge = (role: string) => {
  const colors: Record<string, string> = {
    ROLE_ADMIN: '#e53e3e', ROLE_MODERATOR: '#d69e2e',
    ROLE_REACTOR: '#805ad5', ROLE_USER: '#2d7dd2',
  };
  return <Badge text={role.replace('ROLE_', '')} color={colors[role] ?? '#718096'} />;
};

function BarChart({ title, entries }: { title: string; entries: { label: string; count: number; percentage: number }[] }) {
  if (!entries?.length) return <p style={{ color: '#718096' }}>No data yet.</p>;
  const max = Math.max(...entries.map(e => e.count));
  return (
    <div style={{ marginBottom: 28 }}>
      <h4 style={{ marginBottom: 10, color: '#e2e8f0' }}>{title}</h4>
      {entries.map((e, i) => (
        <div key={e.label} style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
            <span style={{ color: '#e2e8f0' }}>#{i + 1} {e.label}</span>
            <span style={{ color: '#a0aec0' }}>{e.count} ({e.percentage}%)</span>
          </div>
          <div style={{ background: '#2d3748', borderRadius: 4, height: 8, overflow: 'hidden' }}>
            <div style={{ width: `${(e.count / max) * 100}%`, height: '100%', background: '#805ad5', borderRadius: 4, transition: 'width .4s' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [flagged, setFlagged] = useState<Video[]>([]);
  const [pending, setPending] = useState<ReactorProfile[]>([]);
  const [analytics, setAnalytics] = useState<ContentPreferenceAnalytics | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats    = useCallback(async () => { const { data } = await apiClient.get<AdminStats>('/api/admin/stats'); setStats(data); }, []);
  const loadUsers    = useCallback(async (role?: string) => { const p = role ? `?role=${role}` : ''; const { data } = await apiClient.get<PageResponse<User>>(`/api/admin/users${p}`); setUsers(data.content); }, []);
  const loadFlagged  = useCallback(async () => { const { data } = await apiClient.get<PageResponse<Video>>('/api/admin/videos/flagged'); setFlagged(data.content); }, []);
  const loadPending  = useCallback(async () => { const { data } = await apiClient.get<PageResponse<ReactorProfile>>('/api/admin/reactors/pending'); setPending(data.content); }, []);
  const loadAnalytics= useCallback(async () => { const { data } = await apiClient.get<ContentPreferenceAnalytics>('/api/admin/analytics/preferences'); setAnalytics(data); }, []);
  const loadLogs     = useCallback(async () => { const { data } = await apiClient.get<PageResponse<AuditLog>>('/api/admin/audit-logs'); setLogs(data.content); }, []);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true); setError(null);
      try { await Promise.all([loadStats(), loadUsers(), loadFlagged(), loadPending(), loadAnalytics(), loadLogs()]); }
      catch { setError('Failed to load admin data'); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [loadStats, loadUsers, loadFlagged, loadPending, loadAnalytics, loadLogs]);

  const banUser      = async (id: number) => { const reason = prompt('Ban reason:') || 'Policy violation'; await apiClient.post(`/api/admin/users/${id}/ban`, { reason }); setUsers(u => u.map(x => x.id === id ? { ...x, banned: true, banReason: reason } : x)); };
  const unbanUser    = async (id: number) => { await apiClient.post(`/api/admin/users/${id}/unban`); setUsers(u => u.map(x => x.id === id ? { ...x, banned: false } : x)); };
  const deleteVideo  = async (id: number) => { if (!confirm('Delete this video?')) return; await apiClient.delete(`/api/admin/videos/${id}`, { data: { reason: 'Admin moderation' } }); setFlagged(v => v.filter(x => x.id !== id)); };
  const approveReactor = async (id: number) => { await apiClient.post(`/api/admin/reactors/${id}/approve`); setPending(p => p.filter(x => x.userId !== id)); };
  const rejectReactor  = async (id: number) => { const note = prompt('Rejection note:') || ''; await apiClient.post(`/api/admin/reactors/${id}/reject`, { note }); setPending(p => p.filter(x => x.userId !== id)); };
  const applyFilter  = async (role: string) => { setRoleFilter(role); await loadUsers(role || undefined); };

  if (!isAdmin) return <Navigate to="/" replace />;
  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} />;

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview',   label: 'Overview',                             icon: '⊞' },
    { id: 'users',      label: `Users (${users.length})`,              icon: '👥' },
    { id: 'pending',    label: `Pending Reactors (${pending.length})`, icon: '⏳' },
    { id: 'flagged',    label: `Flagged (${flagged.length})`,          icon: '🚩' },
    { id: 'analytics',  label: 'Preference Analytics',                 icon: '📊' },
    { id: 'audit',      label: 'Audit Log',                            icon: '📋' },
  ];

  return (
    <div className="admin">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-sub">Signed in as <strong>{user?.username}</strong> · {user?.role}</p>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map(t => (
          <button key={t.id} className={`admin-tab ${tab === t.id ? 'admin-tab--active' : ''}`} onClick={() => setTab(t.id)}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && stats && (
        <div className="admin-content">
          <div className="stats-grid">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👤' },
              { label: 'Total Videos', value: stats.totalVideos, icon: '🎬' },
              { label: 'Banned Users', value: stats.bannedUsers, icon: '🚫' },
              { label: 'Flagged Videos', value: stats.flaggedVideos, icon: '🚩' },
              { label: 'Pending Reports', value: stats.pendingReports, icon: '⚠️' },
              { label: 'Pending Reactor Approvals', value: stats.pendingVerifications, icon: '⏳' },
              { label: 'Admins', value: stats.totalAdmins, icon: '⚡' },
              { label: 'Verified Creators', value: stats.verifiedCreators, icon: '✅' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <span style={{ fontSize: 28 }}>{s.icon}</span>
                <span style={{ fontSize: 28, fontWeight: 700, color: '#e2e8f0' }}>{formatCount(s.value)}</span>
                <span style={{ fontSize: 12, color: '#a0aec0' }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="admin-content">
          <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['', 'ROLE_USER', 'ROLE_REACTOR', 'ROLE_MODERATOR', 'ROLE_ADMIN'].map(r => (
              <button key={r} className={`admin-filter-btn ${roleFilter === r ? 'admin-filter-btn--active' : ''}`} onClick={() => applyFilter(r)}>
                {r || 'All'}
              </button>
            ))}
          </div>
          <table className="admin-table">
            <thead>
              <tr><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ opacity: u.banned ? 0.6 : 1 }}>
                  <td><strong>{u.username}</strong></td>
                  <td style={{ fontSize: 13, color: '#a0aec0' }}>{u.email}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td>{u.banned ? <Badge text="Banned" color="#e53e3e" /> : u.verified ? <Badge text="Active" color="#38a169" /> : <Badge text="Pending" color="#d69e2e" />}</td>
                  <td style={{ fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u.banned
                      ? <button className="admin-action-btn admin-action-btn--success" onClick={() => unbanUser(u.id)}>Unban</button>
                      : <button className="admin-action-btn admin-action-btn--danger" onClick={() => banUser(u.id)}>Ban</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PENDING REACTORS */}
      {tab === 'pending' && (
        <div className="admin-content">
          {pending.length === 0 ? <div className="admin-empty">✅ No pending reactor approvals.</div> : (
            <div className="reactor-queue">
              {pending.map(rp => (
                <div key={rp.userId} className="reactor-card">
                  <div className="reactor-card-header">
                    <div><strong>{rp.displayName || rp.username}</strong><span style={{ marginLeft: 8, color: '#a0aec0', fontSize: 13 }}>@{rp.username}</span></div>
                    <span style={{ fontSize: 12, color: '#a0aec0' }}>{new Date(rp.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="reactor-card-body">
                    <div className="reactor-detail"><span>📧</span> {rp.email}</div>
                    {rp.specialty && <div className="reactor-detail"><span>🎯</span> Specialty: <strong>{rp.specialty}</strong></div>}
                    {rp.streamingExperience && <div className="reactor-detail"><span>🎙️</span> {rp.streamingExperience}</div>}
                    {rp.equipmentDetails && <div className="reactor-detail"><span>🎬</span> {rp.equipmentDetails}</div>}
                    {rp.bio && <div className="reactor-detail"><span>📝</span> {rp.bio}</div>}
                    {rp.portfolioLinks?.filter(Boolean).map((link, i) => (
                      <div key={i} className="reactor-detail"><span>🔗</span><a href={link} target="_blank" rel="noreferrer" style={{ color: '#805ad5' }}>{link}</a></div>
                    ))}
                  </div>
                  <div className="reactor-card-actions">
                    <button className="admin-action-btn admin-action-btn--success" onClick={() => approveReactor(rp.userId)}>✅ Approve</button>
                    <button className="admin-action-btn admin-action-btn--danger" onClick={() => rejectReactor(rp.userId)}>❌ Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FLAGGED */}
      {tab === 'flagged' && (
        <div className="admin-content">
          {flagged.length === 0 ? <div className="admin-empty">✅ No flagged videos.</div> : (
            <table className="admin-table">
              <thead><tr><th>Title</th><th>Uploader</th><th>Flag Reason</th><th>Views</th><th>Actions</th></tr></thead>
              <tbody>
                {flagged.map(v => (
                  <tr key={v.id}>
                    <td><strong>{v.title}</strong></td>
                    <td style={{ color: '#a0aec0' }}>@{v.uploaderUsername}</td>
                    <td style={{ color: '#fc8181', fontSize: 13 }}>{v.flagReason || '—'}</td>
                    <td>{formatCount(v.viewCount)}</td>
                    <td><button className="admin-action-btn admin-action-btn--danger" onClick={() => deleteVideo(v.id)}>🗑 Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="admin-content">
          {!analytics ? <div className="admin-empty">No preference data yet.</div> : (
            <>
              <div className="analytics-summary">
                <div className="stat-card">
                  <span>👥</span>
                  <span style={{ fontSize: 24, fontWeight: 700 }}>{analytics.totalUsersWithPreferences}</span>
                  <span style={{ fontSize: 12, color: '#a0aec0' }}>Users with preferences</span>
                </div>
              </div>
              <div className="analytics-grid">
                <div className="analytics-panel">
                  <BarChart title="📺 Top Content Types" entries={analytics.topContentTypes} />
                  <BarChart title="🎭 Top Genres" entries={analytics.topGenres} />
                  <BarChart title="🏷️ Top Content Interests" entries={analytics.topContentInterests} />
                </div>
                <div className="analytics-panel">
                  <h4 style={{ color: '#e2e8f0', marginBottom: 12 }}>📅 Viewing Frequency</h4>
                  {Object.entries(analytics.viewingFrequencyDistribution ?? {}).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ color: '#e2e8f0' }}>{k}</span><Badge text={String(v)} color="#2d7dd2" />
                    </div>
                  ))}
                  <h4 style={{ color: '#e2e8f0', margin: '20px 0 12px' }}>🎂 Age Distribution</h4>
                  {Object.entries(analytics.ageRangeDistribution ?? {}).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ color: '#e2e8f0' }}>{k}</span><Badge text={String(v)} color="#38a169" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* AUDIT */}
      {tab === 'audit' && (
        <div className="admin-content">
          {logs.length === 0 ? <div className="admin-empty">No audit log entries.</div> : (
            <table className="admin-table">
              <thead><tr><th>Admin</th><th>Action</th><th>Target</th><th>Details</th><th>When</th></tr></thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td><strong>{l.adminUsername}</strong></td>
                    <td><Badge text={l.action} color="#4a5568" /></td>
                    <td style={{ color: '#a0aec0', fontSize: 13 }}>{l.targetType} #{l.targetId}</td>
                    <td style={{ fontSize: 12, color: '#718096' }}>{l.details || '—'}</td>
                    <td style={{ fontSize: 12, color: '#718096', whiteSpace: 'nowrap' }}>{timeAgo(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};