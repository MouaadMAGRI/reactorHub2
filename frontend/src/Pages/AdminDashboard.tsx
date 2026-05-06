import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { AdminStats, Video, User, PageResponse, AuditLog } from '../types';
import { Loading, ErrorMessage } from '../Components';
import apiClient from '../Services/apiClient';
import { useAuth } from '../Hooks';
import { formatCount, timeAgo } from '../Utils/Constants';
import './AdminDashboard.css';

type Tab = 'overview' | 'users' | 'flagged' | 'audit';

export const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();

  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [flagged, setFlagged] = useState<Video[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ----------------------------
  // DATA LOADERS (stable with useCallback)
  // ----------------------------
  const loadStats = useCallback(async () => {
    const { data } = await apiClient.get<AdminStats>('/api/admin/stats');
    setStats(data);
  }, []);

  const loadUsers = useCallback(async () => {
    const { data } = await apiClient.get<PageResponse<User>>('/api/admin/users');
    setUsers(data.content);
  }, []);

  const loadFlagged = useCallback(async () => {
    const { data } = await apiClient.get<PageResponse<Video>>('/api/admin/videos/flagged');
    setFlagged(data.content);
  }, []);

  const loadLogs = useCallback(async () => {
    const { data } = await apiClient.get<PageResponse<AuditLog>>('/api/admin/audit-logs');
    setLogs(data.content);
  }, []);

  // ----------------------------
  // MAIN EFFECT
  // ----------------------------
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);

      try {
        await Promise.all([
          loadStats(),
          loadUsers(),
          loadFlagged(),
          loadLogs()
        ]);
      } catch {
        setError('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [loadStats, loadUsers, loadFlagged, loadLogs]);

  // ----------------------------
  // ACTIONS
  // ----------------------------
  const banUser = async (userId: number, reason: string) => {
    await apiClient.post(`/api/admin/users/${userId}/ban`, { reason });
    setUsers(u => u.map(x => x.id === userId ? { ...x, banned: true } : x));
  };

  const unbanUser = async (userId: number) => {
    await apiClient.post(`/api/admin/users/${userId}/unban`);
    setUsers(u => u.map(x => x.id === userId ? { ...x, banned: false } : x));
  };

  const deleteVideo = async (videoId: number) => {
    if (!confirm('Delete this video?')) return;

    await apiClient.delete(`/api/admin/videos/${videoId}`, {
      data: { reason: 'Admin moderation' }
    });

    setFlagged(v => v.filter(x => x.id !== videoId));
  };

  // ----------------------------
  // GUARD AFTER HOOKS (IMPORTANT FIX)
  // ----------------------------
  if (!isAdmin) return <Navigate to="/" replace />;
  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} />;

  // ----------------------------
  // UI CONFIG
  // ----------------------------
  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '⊞' },
    { id: 'users', label: `Users (${users.length})`, icon: '👥' },
    { id: 'flagged', label: `Flagged (${flagged.length})`, icon: '🚩' },
    { id: 'audit', label: 'Audit Log', icon: '📋' },
  ];

  return (
    <div className="admin">

      <div className="admin-header">
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-sub">
            Signed in as <strong>{user?.username}</strong> · {user?.role}
          </p>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`admin-tab ${tab === t.id ? 'admin-tab--active' : ''}`}
            onClick={() => setTab(t.id)}
          >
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
              { label: 'Admins', value: stats.totalAdmins, icon: '⚡' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <span>{s.icon}</span>
                <span>{formatCount(s.value)}</span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="admin-content">
          <table className="admin-table">
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.banned ? 'Banned' : 'Active'}</td>
                  <td>
                    {u.banned ? (
                      <button onClick={() => unbanUser(u.id)}>Unban</button>
                    ) : (
                      <button onClick={() => banUser(u.id, 'Policy violation')}>Ban</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FLAGGED */}
      {tab === 'flagged' && (
        <div className="admin-content">
          {flagged.map(v => (
            <div key={v.id}>
              <span>{v.title}</span>
              <button onClick={() => deleteVideo(v.id)}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {/* AUDIT */}
      {tab === 'audit' && (
        <div className="admin-content">
          {logs.map(l => (
            <div key={l.id}>
              {l.adminUsername} - {l.action} - {timeAgo(l.createdAt)}
            </div>
          ))}
        </div>
      )}

    </div>
  );
};