import { useState, useCallback } from 'react';
import apiClient from '../Services/apiClient';
import { Video, PageResponse } from '../types/index';

export const useVideos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });

  const fetchVideos = useCallback(async (page = 0, size = 20) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<PageResponse<Video>>('/api/videos', { params: { page, size } });
      setVideos(data.content);
      setPagination({ page: data.page, totalPages: data.totalPages, totalElements: data.totalElements });
    } catch {
      setError('Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTrending = useCallback(async (page = 0, size = 20) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<PageResponse<Video>>('/api/videos/trending', { params: { page, size } });
      setVideos(data.content);
      setPagination({ page: data.page, totalPages: data.totalPages, totalElements: data.totalElements });
    } catch {
      setError('Failed to fetch trending');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchVideos = useCallback(async (q: string, page = 0, size = 20) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get<PageResponse<Video>>('/api/videos/search', { params: { q, page, size } });
      setVideos(data.content);
      setPagination({ page: data.page, totalPages: data.totalPages, totalElements: data.totalElements });
    } catch {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  return { videos, loading, error, pagination, fetchVideos, fetchTrending, searchVideos };
};