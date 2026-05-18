import { Link } from 'react-router-dom';
import { Video } from '../types';
import { formatCount, formatDuration, timeAgo, resolveMediaUrl } from '../Utils/Constants';
import './VideoCard.css';

interface VideoCardProps {
  video: Video;
  layout?: 'grid' | 'list';
}

export const VideoCard = ({ video, layout = 'grid' }: VideoCardProps) => {
  const thumbnail = resolveMediaUrl(video.thumbnailUrl) || `https://picsum.photos/seed/${video.id}/480/270`;

  return (
    <Link to={`/watch/${video.id}`} className={`video-card video-card--${layout}`}>
      <div className="video-card__thumb">
        <img src={thumbnail} alt={video.title} loading="lazy" />
        {video.durationSeconds > 0 && (
          <span className="video-card__duration">{formatDuration(video.durationSeconds)}</span>
        )}
        {video.contentType !== 'VIDEO' && (
          <span className="video-card__type-badge">{video.contentType.toLowerCase()}</span>
        )}
        <div className="video-card__overlay">
          <div className="play-icon">▶</div>
        </div>
      </div>
      <div className="video-card__info">
        <div className="video-card__avatar">
          {video.uploaderAvatarUrl
            ? <img src={video.uploaderAvatarUrl} alt={video.uploaderUsername} />
            : <span>{video.uploaderUsername.charAt(0).toUpperCase()}</span>
          }
        </div>
        <div className="video-card__meta">
          <h3 className="video-card__title">{video.title}</h3>
          <Link
            to={`/channel/${video.uploaderId}`}
            className="video-card__channel"
            onClick={e => e.stopPropagation()}
          >
            {video.uploaderUsername}
          </Link>
          <div className="video-card__stats">
            <span>{formatCount(video.viewCount)} views</span>
            <span className="dot">·</span>
            <span>{timeAgo(video.createdAt)}</span>
          </div>
        </div>
      </div>
      {video.likeCount > 0 && (
        <div className="video-card__likes">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          {formatCount(video.likeCount)}
        </div>
      )}
    </Link>
  );
};