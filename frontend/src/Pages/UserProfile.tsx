import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { User, Video, PageResponse } from '../types';
import { Loading, ErrorMessage, VideoCard } from '../Components';
import apiClient from '../Services/apiClient';
import { formatCount } from '../Utils/Constants';
import { useAuth } from '../Hooks';
import './UserProfile.css';

export const UserProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, videoRes] = await Promise.all([
          apiClient.get<User>(`/api/users/${id}/profile`),
          apiClient.get<PageResponse<Video>>(`/api/videos/user/${id}`),
        ]);
        setProfile(profileRes.data);
        setFollowing(profileRes.data.isFollowing);
        setFollowerCount(profileRes.data.followerCount);
        setVideos(videoRes.data.content);
      } catch {
        setError('Profile not found.');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const toggleFollow = async () => {
    if (!currentUser || !profile) return;
    try {
      const { data } = await apiClient.post<{ following: boolean; followerCount: number }>(`/api/follows/${profile.id}`);
      setFollowing(data.following);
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
        {!isOwn && currentUser && (
          <button
            className={`btn ${following ? 'btn-ghost' : 'btn-primary'} follow-btn`}
            onClick={toggleFollow}
          >
            {following ? 'Unfollow' : 'Follow'}
          </button>
        )}
      </div>

      <div className="profile-content">
        <h2 className="profile-section-title">Videos <span>({videos.length})</span></h2>
        {videos.length === 0 ? (
          <div className="home__empty"><p>No videos yet.</p></div>
        ) : (
          <div className="video-grid">
            {videos.map(v => <VideoCard key={v.id} video={v} />)}
          </div>
        )}
      </div>
    </div>
  );
};