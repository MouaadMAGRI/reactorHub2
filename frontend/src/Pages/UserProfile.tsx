import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { User, Video, PageResponse } from '../types';
import { Loading, ErrorMessage, VideoCard } from '../Components';
import apiClient from '../Services/apiClient';
import { formatCount } from '../Utils/Constants';
import { useAuth } from '../Hooks';
import './UserProfile.css';

export const UserProfile = () => {
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const [followingUsers, setFollowingUsers] = useState<User[]>([]);
  const [likes, setLikes] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [followerCount, setFollowerCount] = useState(0);
  const [activeTab, setActiveTab] = useState('videos');
  const [editForm, setEditForm] = useState({
    displayName: '',
    bio: '',
    avatarUrl: '',
    bannerUrl: '',
    website: '',
    location: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, videoRes] = await Promise.all([
          apiClient.get<User>(`/api/users/${id}/profile`),
          apiClient.get<PageResponse<Video>>(`/api/videos/user/${id}`),
        ]);
        setProfile(profileRes.data);
        if(profileRes.data.isFollowing) {
          setIsFollowing(true);
        }
        
        setFollowerCount(profileRes.data.followerCount);
        setVideos(videoRes.data.content);
        
        // Initialize edit form
        if (profileRes.data) {
          setEditForm({
            displayName: profileRes.data.displayName || '',
            bio: profileRes.data.bio || '',
            avatarUrl: profileRes.data.avatarUrl || '',
            bannerUrl: profileRes.data.bannerUrl || '',
            website: profileRes.data.website || '',
            location: profileRes.data.location || ''
          });
        }
      } catch {
        setError('Profile not found.');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const loadTabData = async (tab: string) => {
    if (tab === 'followers' && followers.length === 0) {
      try {
        const res = await apiClient.get<User[]>(`/api/follows/followers/${id}`);
        setFollowers(res.data);
      } catch { /* noop */ }
    } else if (tab === 'following' && followingUsers.length === 0) {
      try {
        const res = await apiClient.get<User[]>(`/api/follows/following/${id}`);
        setFollowingUsers(res.data);
      } catch { /* noop */ }
    } else if (tab === 'likes' && likes.length === 0) {
      try {
        const res = await apiClient.get<Video[]>(`/api/likes/user/${id}`);
        setLikes(res.data);
      } catch { /* noop */ }
    }
  };

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  const saveProfile = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      const { data } = await apiClient.put<User>(`/api/users/me`, editForm);
      setProfile(data);
      setActiveTab('videos'); // Switch back to videos tab
    } catch { /* noop */ }
    setSaving(false);
  };

  const toggleFollow = async () => {
    if (!currentUser || !profile) return;
    try {
      const { data } = await apiClient.post<{ following: boolean; followerCount: number }>(`/api/follows/${profile.id}`);
      if(data.following){
        setIsFollowing(true);
      } else {
        setIsFollowing(false);
      }
      setFollowerCount(data.followerCount);
    } catch { /* noop */ }
  };

  if (loading) return <Loading fullPage />;
  if (error || !profile) return <ErrorMessage message={error || 'Profile not found'} />;

  const isOwn = currentUser?.userId === profile.id;

  return (
    <div className="profile">
      <div className="profile-banner" style={profile.bannerUrl ? { backgroundImage: `url(${profile.bannerUrl})` } : {}}>
        <div className="profile-banner__overlay" />
      </div>

      <div className="profile-header">
        <div className="profile-avatar">
          {profile.avatarUrl
            ? <img src={profile.avatarUrl} alt={profile.displayName} />
            : <span>{profile.username.charAt(0).toUpperCase()}</span>
          }
        </div>
        <div className="profile-info">
          <div className="profile-name-row">
            <h1 className="profile-name">{profile.displayName || profile.username}</h1>
            {profile.verified && <span className="tag badge-verified">✓ Verified</span>}
            {profile.role === 'ROLE_ADMIN' && <span className="tag badge-admin">⚡ Admin</span>}
            {profile.role === 'ROLE_MODERATOR' && <span className="tag badge-moderator">📹 Moderator</span>}
            {profile.role === 'ROLE_REACTOR' && profile.verified && <span className="tag badge-creator">🔥 Reactor</span>}
            {profile.role === 'ROLE_REACTOR' && !profile.verified && <span className="tag badge-pending">⌛ Reactor pending</span>}
          </div>
          <span className="profile-username">@{profile.username}</span>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-value">{formatCount(followerCount)}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="stat">
              <span className="stat-value">{formatCount(profile.followingCount)}</span>
              <span className="stat-label">Following</span>
            </div>
            <div className="stat">
              <span className="stat-value">{formatCount(profile.totalViews)}</span>
              <span className="stat-label">Total Views</span>
            </div>
          </div>
        </div>
        {isOwn && (
          <button className="btn btn-ghost edit-btn" onClick={() => setActiveTab('edit')}>
            Edit Profile
          </button>
        )}
        {!isOwn && currentUser && (
          <button
            className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary'} follow-btn`}
            onClick={toggleFollow}
          >
            {true === isFollowing ? 'Unfollow' : 'Follow'}
            
            
          </button>
        )}
      </div>

      <div className="profile-content">
        <div className="profile-tabs">
          <button
            className={`profile-tab ${activeTab === 'videos' ? 'active' : ''}`}
            onClick={() => setActiveTab('videos')}
          >
            Videos ({videos.length})
          </button>
          <button
            className={`profile-tab ${activeTab === 'followers' ? 'active' : ''}`}
            onClick={() => setActiveTab('followers')}
          >
            Followers ({followerCount})
          </button>
          <button
            className={`profile-tab ${activeTab === 'following' ? 'active' : ''}`}
            onClick={() => setActiveTab('following')}
          >
            Following ({profile?.followingCount || 0})
          </button>
          {isOwn && (
            <>
              <button
                className={`profile-tab ${activeTab === 'likes' ? 'active' : ''}`}
                onClick={() => setActiveTab('likes')}
              >
                Likes ({likes.length})
              </button>
              <button
                className={`profile-tab ${activeTab === 'edit' ? 'active' : ''}`}
                onClick={() => setActiveTab('edit')}
              >
                Edit Profile
              </button>
            </>
          )}
        </div>

        <div className="profile-tab-content">
          {activeTab === 'videos' && (
            <>
              {videos.length === 0 ? (
                <div className="home__empty"><p>No videos yet.</p></div>
              ) : (
                <div className="video-grid">
                  {videos.map(v => <VideoCard key={v.id} video={v} />)}
                </div>
              )}
            </>
          )}

          {activeTab === 'followers' && (
            <>
              {followers.length === 0 ? (
                <div className="home__empty"><p>No followers yet.</p></div>
              ) : (
                <div className="user-list">
                  {followers.map(user => (
                    <div key={user.id} className="user-item">
                      <div className="user-avatar">
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt={user.displayName || user.username} />
                        ) : (
                          <span>{user.username.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="user-info">
                        <div className="user-name">{user.displayName || user.username}</div>
                        <a
                          className="user-username video-card__channel"
                          href={`/channel/${user.id}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          @{user.username}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'following' && (
            <>
              {followingUsers.length === 0 ? (
                <div className="home__empty"><p>Not following anyone yet.</p></div>
              ) : (
                <div className="user-list">
                  {followingUsers.map(user => (
                    <div key={user.id} className="user-item">
                      <div className="user-avatar">
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt={user.displayName || user.username} />
                        ) : (
                          <span>{user.username.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="user-info">
                        <div className="user-name">{user.displayName || user.username}</div>
                        <a
                          className="user-username video-card__channel"
                          href={`/channel/${user.id}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          @{user.username}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'likes' && isOwn && (
            <>
              {likes.length === 0 ? (
                <div className="home__empty"><p>No liked videos yet.</p></div>
              ) : (
                <div className="video-grid">
                  {likes.map(v => <VideoCard key={v.id} video={v} />)}
                </div>
              )}
            </>
          )}

          {activeTab === 'edit' && isOwn && (
            <div className="edit-profile-form">
              <div className="form-grid">
                <div className="field">
                  <label>Display Name</label>
                  <input
                    type="text"
                    value={editForm.displayName}
                    onChange={e => setEditForm(f => ({ ...f, displayName: e.target.value }))}
                    placeholder="Your display name"
                  />
                </div>
                <div className="field">
                  <label>Avatar URL</label>
                  <input
                    type="url"
                    value={editForm.avatarUrl}
                    onChange={e => setEditForm(f => ({ ...f, avatarUrl: e.target.value }))}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
                <div className="field">
                  <label>Banner URL</label>
                  <input
                    type="url"
                    value={editForm.bannerUrl}
                    onChange={e => setEditForm(f => ({ ...f, bannerUrl: e.target.value }))}
                    placeholder="https://example.com/banner.jpg"
                  />
                </div>
                <div className="field">
                  <label>Website</label>
                  <input
                    type="url"
                    value={editForm.website}
                    onChange={e => setEditForm(f => ({ ...f, website: e.target.value }))}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="Your location"
                  />
                </div>
                <div className="field field-full">
                  <label>Bio</label>
                  <textarea
                    value={editForm.bio}
                    onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                    placeholder="Tell us about yourself"
                    rows={3}
                  />
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-ghost" onClick={() => setActiveTab('videos')}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};