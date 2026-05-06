import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../Services/apiClient';
import { Video } from '../types';
import './Upload.css';

export const Upload = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', videoUrl: '', thumbnailUrl: '',
    durationSeconds: 0, contentType: 'VIDEO', tags: '', published: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        durationSeconds: Number(form.durationSeconds),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      };
      const { data } = await apiClient.post<Video>('/api/videos', payload);
      navigate(`/watch/${data.id}`);
    } catch (err: unknown | void ) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">
      <h1 className="upload-title">Upload Video</h1>
      <p className="upload-sub">Share your content with the ReactorHub community</p>

      {error && <div className="auth-error">{error}</div>}

      <form className="upload-form" onSubmit={submit}>
        <div className="form-grid">
          <div className="field">
            <label>Title <span className="required">*</span></label>
            <input type="text" value={form.title} onChange={set('title')} placeholder="Give your video a great title" required />
          </div>

          <div className="field">
            <label>Video URL <span className="required">*</span></label>
            <input type="url" value={form.videoUrl} onChange={set('videoUrl')} placeholder="https://..." required />
          </div>

          <div className="field">
            <label>Thumbnail URL</label>
            <input type="url" value={form.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="https://..." />
          </div>

          <div className="field">
            <label>Content Type</label>
            <select value={form.contentType} onChange={set('contentType')}>
              <option value="VIDEO">Video</option>
              <option value="REACTION">Reaction</option>
              <option value="CLIP">Clip</option>
              <option value="LIVE_STREAM">Live Stream</option>
            </select>
          </div>

          <div className="field">
            <label>Duration (seconds)</label>
            <input type="number" value={form.durationSeconds} onChange={set('durationSeconds')} min={0} />
          </div>

          <div className="field">
            <label>Tags (comma-separated)</label>
            <input type="text" value={form.tags} onChange={set('tags')} placeholder="react, tutorial, coding" />
          </div>

          <div className="field field--full">
            <label>Description</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Describe your video..." rows={4} />
          </div>

          <div className="field field--checkbox">
            <label className="checkbox-label">
              <input type="checkbox" checked={form.published} onChange={set('published')} />
              <span>Publish immediately</span>
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary upload-submit" disabled={loading}>
          {loading
            ? <><span className="loading__spinner loading__spinner--sm"/>Uploading...</>
            : <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                Publish Video
              </>
          }
        </button>
      </form>
    </div>
  );
};