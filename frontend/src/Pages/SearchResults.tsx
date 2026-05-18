import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { User, Video, PageResponse } from '../types';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import apiClient from '../Services/apiClient';
import './Home.css';
import './SearchResults.css';

export const SearchResults = () => {
  const [params] = useSearchParams();
  const q = params.get('q') || '';

  const [videos, setVideos] = useState<Video[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchResults = async () => {
      const normalized = q.trim().replace(/^[@#]/, '');
      if (!normalized) {
        setVideos([]);
        setUsers([]);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [videoRes, userRes] = await Promise.allSettled([
          apiClient.get<PageResponse<Video>>('/api/videos/search', { params: { q: normalized } }),
          apiClient.get<PageResponse<User>>('/api/users/search', { params: { q: normalized } }),
        ]);

        if (!isMounted) return;

        if (videoRes.status === 'fulfilled') {
          setVideos(videoRes.value.data.content);
        } else {
          setVideos([]);
        }

        if (userRes.status === 'fulfilled') {
          setUsers(userRes.value.data.content);
        } else {
          setUsers([]);
        }

        if (videoRes.status === 'rejected' && userRes.status === 'rejected') {
          setError('Search failed. Please try again later.');
        }
      } catch {
        if (isMounted) setError('Search failed. Please try again later.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchResults();

    return () => {
      isMounted = false;
    };
  }, [q]);

  if (loading) return <Loading fullPage />;
  if (error && videos.length === 0 && users.length === 0) return <ErrorMessage message={error} />;

  return (
    <div className="home search-results">
      <section className="home__section">
        <div className="home__section-header">
          <h2 className="home__section-title">
            Results for <span style={{ color: 'var(--accent)' }}>{q}</span>
            <span
              style={{
                color: 'var(--text-muted)',
                fontWeight: 400,
                fontSize: '16px',
                marginLeft: '8px'
              }}
            >
              ({users.length + videos.length} found)
            </span>
          </h2>
        </div>

        {error && (videos.length > 0 || users.length > 0) && (
          <div className="home__empty" style={{ marginBottom: '16px' }}>
            <p>{error}</p>
          </div>
        )}

        {users.length > 0 && (
          <section className="home__section">
            <div className="home__section-header">
              <h3 className="home__section-title">People</h3>
            </div>
            <div className="people-results">
              {users.map(user => (
                <Link key={user.id} to={`/profile/${user.id}`} className="user-card">
                  <div className="user-card__avatar">
                    {user.avatarUrl ? <img src={user.avatarUrl} alt={user.displayName || user.username} /> : <span>{user.username.charAt(0).toUpperCase()}</span>}
                  </div>
                  <div className="user-card__details">
                    <div className="user-card__name">{user.displayName || user.username}</div>
                    <div className="user-card__username">@{user.username}</div>
                    {user.bio && <div className="user-card__bio">{user.bio}</div>}
                    <div className="user-card__meta">
                      <span>{user.followerCount.toLocaleString()} followers</span>
                      <span>{user.totalViews.toLocaleString()} views</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {videos.length > 0 ? (
          <div className="video-grid">
            {videos.map(v => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          users.length === 0 && (
            <div className="home__empty">
              <p>No results for "{q}"</p>
            </div>
          )
        )}
      </section>
    </div>
  );
};