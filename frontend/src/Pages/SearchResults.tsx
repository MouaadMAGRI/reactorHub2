import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Video, PageResponse } from '../types';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import apiClient from '../Services/apiClient';
import './Home.css';

export const SearchResults = () => {
  const [params] = useSearchParams();
  const q = params.get('q') || '';

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchResults = async () => {
      if (!q) {
        setVideos([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<PageResponse<Video>>(
          '/api/videos/search',
          { params: { q } }
        );

        if (isMounted) {
          setVideos(res.data.content);
        }
      } catch {
        if (isMounted) {
          setError('Search failed');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchResults();

    return () => {
      isMounted = false;
    };
  }, [q]);

  // ----------------------------
  // UI STATES
  // ----------------------------
  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="home">
      <section className="home__section">
        <div className="home__section-header">
          <h2 className="home__section-title">
            Results for{" "}
            <span style={{ color: 'var(--accent)' }}>{q}</span>
            <span
              style={{
                color: 'var(--text-muted)',
                fontWeight: 400,
                fontSize: '16px',
                marginLeft: '8px'
              }}
            >
              ({videos.length} found)
            </span>
          </h2>
        </div>

        {videos.length === 0 ? (
          <div className="home__empty">
            <p>No results for "{q}"</p>
          </div>
        ) : (
          <div className="video-grid">
            {videos.map(v => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};