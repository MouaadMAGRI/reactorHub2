import { useEffect, useState } from 'react';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import { Video, PageResponse } from '../types';
import apiClient from '../Services/apiClient';
import './Home.css';

export const Home = () => {
  const [trending, setTrending] = useState<Video[]>([]);
  const [latest, setLatest] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [trendRes, latestRes] = await Promise.all([
        apiClient.get<PageResponse<Video>>('/api/videos/trending', { params: { page: 0, size: 8 } }),
        apiClient.get<PageResponse<Video>>('/api/videos', { params: { page: 0, size: 16 } }),
      ]);
      setTrending(trendRes.data.content);
      setLatest(latestRes.data.content);
    } catch {
      setError('Failed to load videos. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const run = async () => {
    await load();
  };

  run();
}, []);

  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  return (
    <div className="home">
      {trending.length > 0 && (
        <section className="home__section">
          <div className="home__section-header">
            <h2 className="home__section-title">
              <span className="accent-dot">⚡</span> Trending Now
            </h2>
          </div>
          <div className="video-grid">
            {trending.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 50}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="home__section">
        <div className="home__section-header">
          <h2 className="home__section-title">Latest Videos</h2>
        </div>
        {latest.length === 0 ? (
          <div className="home__empty">
            <p>No videos yet. Be the first to upload!</p>
          </div>
        ) : (
          <div className="video-grid">
            {latest.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 40}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};