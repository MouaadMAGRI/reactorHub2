import { useEffect, useState } from 'react';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import { Video, PageResponse } from '../types';
import apiClient from '../Services/apiClient';
import './Trending.css';

type Filter = 'all' | 'reaction' | 'clip' | 'live_stream';

export const Trending = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState<Filter>('all');

  const loadTrending = async (pageNum = 0, selectedFilter: Filter = 'all') => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, unknown> = { page: pageNum, size: 24 };
      if (selectedFilter !== 'all') {
        params.contentType = selectedFilter.toUpperCase().replace('_', '_');
      }

      const { data } = await apiClient.get<PageResponse<Video>>(
        '/api/videos/trending',
        { params }
      );
      setVideos(data.content);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch {
      setError('Failed to load trending videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrending(0, filter);
  }, []);

  const handleFilterChange = (newFilter: Filter) => {
    setFilter(newFilter);
    loadTrending(0, newFilter);
  };

  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} onRetry={() => loadTrending(page, filter)} />;

  return (
    <div className="trending">
      <div className="trending__header">
        <div>
          <h1 className="trending__title">
            <span className="accent-dot">🔥</span> Trending Now
          </h1>
          <p className="trending__subtitle">Hottest content right now</p>
        </div>
      </div>

      <div className="trending__filters">
        {(['all', 'reaction', 'clip', 'live_stream'] as const).map(f => (
          <button
            key={f}
            onClick={() => handleFilterChange(f)}
            className={`trending__filter-btn ${filter === f ? 'trending__filter-btn--active' : ''}`}
          >
            {f === 'all' && 'All'}
            {f === 'reaction' && '⚡ Reactions'}
            {f === 'clip' && '✂️ Clips'}
            {f === 'live_stream' && '🔴 Live'}
          </button>
        ))}
      </div>

      {videos.length === 0 ? (
        <div className="trending__empty">
          <div className="empty-icon">🎬</div>
          <h3>No videos found</h3>
          <p>Try a different filter or check back later</p>
        </div>
      ) : (
        <>
          <div className="video-grid">
            {videos.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 25}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 0}
                onClick={() => loadTrending(page - 1, filter)}
                className="pagination__btn"
              >
                ← Previous
              </button>
              <span className="pagination__info">
                Page {page + 1} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => loadTrending(page + 1, filter)}
                className="pagination__btn"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
