package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoDTO;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.Video;
import com.example.reactorHub2.model.enums.Role;
import com.example.reactorHub2.repository.LikeRepository;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final LikeRepository likeRepository;

    @Transactional
    public VideoResponseDTO createVideo(VideoDTO dto, String username) {
        User uploader = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (uploader.getRole() == Role.ROLE_USER ||
            (uploader.getRole() == Role.ROLE_REACTOR && !uploader.isVerified())) {
            throw new AccessDeniedException("Reactor accounts must be approved by an admin before uploading videos");
        }

        Video video = Video.builder()
            .title(dto.getTitle())
            .description(dto.getDescription())
            .videoUrl(dto.getVideoUrl())
            .thumbnailUrl(dto.getThumbnailUrl())
            .durationSeconds(dto.getDurationSeconds())
            .contentType(dto.getContentType())
            .tags(dto.getTags())
            .published(dto.isPublished())
            .uploader(uploader)
            .build();

        return toResponseDTO(videoRepository.save(video), null);
    }

    @Transactional(readOnly = true)
    public VideoResponseDTO getVideo(Long id, String currentUsername) {
        Video video = videoRepository.findById(id)
            .filter(v -> !v.isDeleted())
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        video.setViewCount(video.getViewCount() + 1);
        videoRepository.save(video);

        Long currentUserId = currentUsername != null
            ? userRepository.findByUsername(currentUsername).map(User::getId).orElse(null)
            : null;

        return toResponseDTO(video, currentUserId);
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getAllVideos(int page, int size, String sort) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, sort));
        Page<Video> videos = videoRepository.findByDeletedFalseAndPublishedTrue(pageable);
        return toPageResponse(videos, null);
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> searchVideos(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return toPageResponse(videoRepository.searchVideos(normalizeSearchQuery(query), pageable), null);
    }

    private String normalizeSearchQuery(String query) {
        return query == null ? "" : query.trim().replaceFirst("^[#@]", "");
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getTrendingVideos(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return toPageResponse(videoRepository.findTrendingVideos(pageable), null);
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getUserVideos(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return toPageResponse(videoRepository.findByUploaderIdAndDeletedFalse(userId, pageable), null);
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getSubscriptionVideos(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return toPageResponse(videoRepository.findVideosFromFollowing(userId, pageable), userId);
    }

    @Transactional
    public VideoResponseDTO updateVideo(Long id, VideoDTO dto, String username) {
        Video video = videoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        if (!video.getUploader().getUsername().equals(username)) {
            throw new AccessDeniedException("Not authorized");
        }

        video.setTitle(dto.getTitle());
        video.setDescription(dto.getDescription());
        video.setThumbnailUrl(dto.getThumbnailUrl());
        video.setTags(dto.getTags());
        video.setPublished(dto.isPublished());

        return toResponseDTO(videoRepository.save(video), null);
    }

    @Transactional
    public void deleteVideo(Long id, String username) {
        Video video = videoRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        if (!video.getUploader().getUsername().equals(username)) {
            throw new AccessDeniedException("Not authorized");
        }

        video.setDeleted(true);
        videoRepository.save(video);
    }

    public VideoResponseDTO toResponseDTO(Video video, Long currentUserId) {
        boolean liked = currentUserId != null && likeRepository.existsByUserIdAndVideoId(currentUserId, video.getId());
        String avatarUrl = video.getUploader().getProfile() != null
            ? video.getUploader().getProfile().getAvatarUrl() : null;

        return VideoResponseDTO.builder()
            .id(video.getId())
            .title(video.getTitle())
            .description(video.getDescription())
            .videoUrl(video.getVideoUrl())
            .thumbnailUrl(video.getThumbnailUrl())
            .durationSeconds(video.getDurationSeconds())
            .contentType(video.getContentType())
            .viewCount(video.getViewCount())
            .likeCount(video.getLikeCount())
            .commentCount(video.getCommentCount())
            .published(video.isPublished())
            .flagged(video.isFlagged())
            .tags(video.getTags())
            .createdAt(video.getCreatedAt())
            .updatedAt(video.getUpdatedAt())
            .uploaderId(video.getUploader().getId())
            .uploaderUsername(video.getUploader().getUsername())
            .uploaderAvatarUrl(avatarUrl)
            .likedByCurrentUser(liked)
            .build();
    }

    private PageResponse<VideoResponseDTO> toPageResponse(Page<Video> page, Long currentUserId) {
        return PageResponse.<VideoResponseDTO>builder()
            .content(page.getContent().stream().map(v -> toResponseDTO(v, currentUserId)).toList())
            .page(page.getNumber())
            .size(page.getSize())
            .totalElements(page.getTotalElements())
            .totalPages(page.getTotalPages())
            .last(page.isLast())
            .first(page.isFirst())
            .build();
    }
}