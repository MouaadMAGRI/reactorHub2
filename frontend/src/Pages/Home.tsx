import { useEffect, useState } from 'react';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import { Video, PageResponse } from '../types';
import apiClient from '../Services/apiClient';
import { useAuth } from '../Hooks';
import { Link } from 'react-router-dom';
import './Home.css';

export const Home = () => {
  const { isAuthenticated } = useAuth();
  const [featured, setFeatured] = useState<Video | null>(null);
  const [trending, setTrending] = useState<Video[]>([]);
  const [subscriptions, setSubscriptions] = useState<Video[]>([]);
  const [recommended, setRecommended] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const requests = [
        apiClient.get<PageResponse<Video>>('/api/videos/trending', { params: { page: 0, size: 12 } }),
        apiClient.get<PageResponse<Video>>('/api/videos', { params: { page: 0, size: 20 } }),
      ];

      // Add subscriptions endpoint if authenticated
      if (isAuthenticated) {
        requests.push(
          apiClient.get<PageResponse<Video>>('/api/videos/subscriptions', { params: { page: 0, size: 8 } })
        );
      }

      const results = await Promise.allSettled(requests);
      
      // Process trending
      if (results[0].status === 'fulfilled') {
        const trendRes = results[0].value;
        if (trendRes.data.content.length > 0) {
          setFeatured(trendRes.data.content[0]);
          setTrending(trendRes.data.content.slice(1, 9));
        }
      }

      // Process recommended
      if (results[1].status === 'fulfilled') {
        setRecommended(results[1].value.data.content);
      }

      // Process subscriptions (if authenticated)
      if (isAuthenticated && results[2] && results[2].status === 'fulfilled') {
        const subRes = results[2].value;
        if (subRes.data.content.length > 0) {
          setSubscriptions(subRes.data.content);
        }
      }
    } catch {
      setError('Failed to load content. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };
  const navigateToVideo = () => {
    if (featured) {
      window.location.href = `/watch/${featured.id}`;
    }
  };

  useEffect(() => {
    load();
  }, [isAuthenticated]);

  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  const categories = ['All', 'Gaming', 'Music', 'Live', 'News', 'Sports', 'Learning'];

  return (
    <div className="home">
      <div className="home__toolbar">
        <div>
          <span className="home__page-title">Home</span>
          <p className="home__subtitle">Fresh recommendations, trending videos, and the channels you love.</p>
        </div>
        <div className="home__chips">
          {categories.map(category => (
            <button key={category} className="home__chip" type="button">
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="home__hero-grid">
        {featured && (
          <Link to={`/videos/${featured.id}`} className="home__hero">
            <div className="hero__background" style={{ backgroundImage: `url(${featured.thumbnailUrl})` }} />
            <div className="hero__overlay" />
            <div className="hero__content">
              <div className="hero__badge">Featured</div>
              <h1 className="hero__title">{featured.title}</h1>
              <p className="hero__description">{featured.description || 'Top trending content'}</p>
              <div className="hero__stats">
                <span>👁️ {featured.viewCount.toLocaleString()} views</span>
                <span>❤️ {featured.likeCount.toLocaleString()} likes</span>
                <span>{featured.contentType}</span>
              </div>
              <button className="hero__button" onClick={navigateToVideo}>Watch Now</button>
            </div>
          </Link>
        )}

        <aside className="home__sidebar">
          <div className="sidebar-card">
            <div className="sidebar-card__header">
              <span>🔥</span>
              <strong>Top picks</strong>
            </div>
            <div className="sidebar-card__list">
              {trending.slice(0, 4).map(video => (
                <Link key={video.id} to={`/watch/${video.id}`} className="sidebar-card__item">
                  <img src={video.thumbnailUrl} alt={video.title} />
                  <div>
                    <p>{video.title}</p>
                    <span>{video.uploaderUsername}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {isAuthenticated && subscriptions.length > 0 && (
            <div className="sidebar-card sidebar-card--secondary">
              <div className="sidebar-card__header">
                <span>📺</span>
                <strong>Latest from subscriptions</strong>
              </div>
              <div className="sidebar-card__list">
                {subscriptions.slice(0, 3).map(video => (
                  <Link key={video.id} to={`/watch/${video.id}`} className="sidebar-card__item">
                    <img src={video.thumbnailUrl} alt={video.title} />
                    <div>
                      <p>{video.title}</p>
                      <span>{video.uploaderUsername}</span>
                    </div>
                  </Link>
                ))}
              </div>
              <Link to="/subscriptions" className="sidebar-card__more">See all subscriptions</Link>
            </div>
          )}
        </aside>
      </div>

      {isAuthenticated && subscriptions.length > 0 && (
        <section className="home__section">
          <div className="home__section-header">
            <h2 className="home__section-title">
              <span className="accent-dot">📺</span> From Your Subscriptions
            </h2>
            <Link to="/subscriptions" className="home__section-link">View all →</Link>
          </div>
          <div className="video-grid video-grid--compact">
            {subscriptions.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 30}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        </section>
      )}

      {trending.length > 0 && (
        <section className="home__section">
          <div className="home__section-header">
            <h2 className="home__section-title">
              <span className="accent-dot">🔥</span> Trending Now
            </h2>
            <Link to="/trending" className="home__section-link">View more →</Link>
          </div>
          <div className="home__row-scroll">
            {trending.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 40}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="home__section">
        <div className="home__section-header">
          <h2 className="home__section-title">
            <span className="accent-dot">✨</span> Recommended For You
          </h2>
        </div>
        {recommended.length === 0 ? (
          <div className="home__empty">
            <p>No videos yet. Be the first to upload!</p>
          </div>
        ) : (
          <div className="video-grid">
            {recommended.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 35}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};