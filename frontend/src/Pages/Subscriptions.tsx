import { useEffect, useState } from 'react';
import { VideoCard, Loading, ErrorMessage } from '../Components';
import { Video, PageResponse } from '../types';
import apiClient from '../Services/apiClient';
import { useAuth } from '../Hooks';
import { Navigate } from 'react-router-dom';
import './Subscriptions.css';

export const Subscriptions = () => {
  const { isAuthenticated } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadSubscriptionVideos = async (pageNum = 0) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<PageResponse<Video>>(
        '/api/videos/subscriptions',
        { params: { page: pageNum, size: 20 } }
      );
      setVideos(data.content);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch (err: any) {
      const message = err?.response?.status === 401 
        ? 'Please log in to view subscriptions'
        : err?.response?.status === 403
        ? 'You do not have permission to view this'
        : 'Failed to load subscription videos';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    loadSubscriptionVideos(0);
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (loading) return <Loading fullPage />;
  if (error) return <ErrorMessage message={error} onRetry={() => loadSubscriptionVideos(0)} />;

  return (
    <div className="subscriptions">
      <div className="subscriptions__header">
        <h1 className="subscriptions__title">
          <span className="accent-dot">📺</span> Subscriptions
        </h1>
        <p className="subscriptions__subtitle">
          Videos from channels you follow
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="subscriptions__empty">
          <div className="empty-icon">📭</div>
          <h3>No new videos yet</h3>
          <p>Subscribe to channels to see their latest videos here</p>
        </div>
      ) : (
        <>
          <div className="video-grid">
            {videos.map((v, i) => (
              <div key={v.id} style={{ animationDelay: `${i * 30}ms` }} className="grid-item-animate">
                <VideoCard video={v} />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 0}
                onClick={() => loadSubscriptionVideos(page - 1)}
                className="pagination__btn"
              >
                ← Previous
              </button>
              <span className="pagination__info">
                Page {page + 1} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => loadSubscriptionVideos(page + 1)}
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
