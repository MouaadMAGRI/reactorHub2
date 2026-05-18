import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Video, Comment, PageResponse } from '../types';
import { Loading, ErrorMessage, VideoCard } from '../Components';
import apiClient from '../Services/apiClient';
import { formatCount, timeAgo, resolveMediaUrl } from '../Utils/Constants';
import { useAuth } from '../Hooks';
import './VideoDetail.css';

export const VideoDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [video, setVideo] = useState<Video | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [related, setRelated] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [liking, setLiking] = useState(false);
  const [videoLoadError, setVideoLoadError] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [vidRes, commRes, relRes] = await Promise.all([
          apiClient.get<Video>(`/api/videos/${id}`),
          apiClient.get<PageResponse<Comment>>(`/api/content/videos/${id}/comments`),
          apiClient.get<PageResponse<Video>>('/api/videos/trending', { params: { page: 0, size: 8 } }),
        ]);
        setVideo(vidRes.data);
        setComments(commRes.data.content);
        setRelated(relRes.data.content.filter(v => v.id !== Number(id)));
      } catch {
        setError('Video not found or unavailable.');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const toggleLike: () => Promise<void> = async () => {
    if (!user || !video || liking) return;
    setLiking(true);
    try {
      const { data } = await apiClient.post<{ liked: boolean; likeCount: number }>(`/api/likes/videos/${video.id}`);
      setVideo(v => v ? { ...v, likedByCurrentUser: data.liked, likeCount: data.likeCount } : v);
    } finally {
      setLiking(false);
    }
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;
    try {
      const { data } = await apiClient.post<Comment>(`/api/content/videos/${id}/comments`, { content: commentText });
      setComments(c => [data, ...c]);
      setCommentText('');
    } catch { /* noop */ }
  };

  if (loading) return <Loading fullPage />;
  if (error || !video) return <ErrorMessage message={error || 'Video not found'} />;

  const videoSrc = resolveMediaUrl(video.videoUrl);
  const posterSrc = resolveMediaUrl(video.thumbnailUrl);

  return (
    <div className="video-detail">
      <div className="video-detail__main">
        <div className="video-player">
          {videoSrc ? (
            <video
              src={videoSrc}
              controls
              playsInline
              preload="metadata"
              poster={posterSrc}
              className="video-player__video"
              onError={() => setVideoLoadError(true)}
            />
          ) : (
            <div className="video-player__error">Video source is invalid or unavailable.</div>
          )}
          {videoLoadError && (
            <div className="video-player__error">Unable to load this video. Please verify the URL or try a different source.</div>
          )}
        </div>

        <div className="video-info">
          <div className="video-info__tags">
            {video.tags?.map(tag => <span key={tag} className="tag">#{tag}</span>)}
          </div>
          <h1 className="video-info__title">{video.title}</h1>

          <div className="video-info__meta">
            <div className="video-info__stats">
              <span>{formatCount(video.viewCount)} views</span>
              <span className="dot">·</span>
              <span>{timeAgo(video.createdAt)}</span>
            </div>
            <div className="video-info__actions">
              <button
                className={`action-btn ${video.likedByCurrentUser ? 'action-btn--active' : ''}`}
                onClick={toggleLike}
                disabled={!user || liking}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={video.likedByCurrentUser ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                {formatCount(video.likeCount)}
              </button>
              <button className="action-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                Share
              </button>
            </div>
          </div>

          <div className="video-channel">
            <Link to={`/channel/${video.uploaderId}`} className="channel-avatar">
              {video.uploaderAvatarUrl
                ? <img src={video.uploaderAvatarUrl} alt={video.uploaderUsername} />
                : video.uploaderUsername.charAt(0).toUpperCase()
              }
            </Link>
            <div className="channel-info">
              <Link to={`/channel/${video.uploaderId}`} className="channel-name">
                {video.uploaderUsername}
              </Link>
              <span className="channel-type">{video.contentType.toLowerCase()}</span>
            </div>
          </div>

          {video.description && (
            <div className="video-description">
              <p>{video.description}</p>
            </div>
          )}
        </div>

        <div className="comments-section">
          <h3 className="comments-title">{formatCount(video.commentCount)} Comments</h3>

          {user && (
            <form className="comment-form" onSubmit={postComment}>
              <div className="comment-avatar">{user.username.charAt(0).toUpperCase()}</div>
              <div className="comment-input-wrap">
                <textarea
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  rows={2}
                />
                <div className="comment-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setCommentText('')} style={{ fontSize: '13px', padding: '7px 14px' }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={!commentText.trim()} style={{ fontSize: '13px', padding: '7px 16px' }}>Comment</button>
                </div>
              </div>
            </form>
          )}

          <div className="comments-list">
            {comments.map(c => (
              <div key={c.id} className="comment">
                <div className="comment__avatar">{c.username.charAt(0).toUpperCase()}</div>
                <div className="comment__body">
                  <div className="comment__header">
                    <span className="comment__username">{c.username}</span>
                    <span className="comment__time">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="comment__text">{c.content}</p>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="comments-empty">No comments yet. Be the first!</p>
            )}
          </div>
        </div>
      </div>

      <aside className="video-detail__sidebar">
        <h3 className="sidebar-title">Related Videos</h3>
        <div className="related-list">
          {related.map(v => <VideoCard key={v.id} video={v} layout="list" />)}
        </div>
      </aside>
    </div>
  );
};