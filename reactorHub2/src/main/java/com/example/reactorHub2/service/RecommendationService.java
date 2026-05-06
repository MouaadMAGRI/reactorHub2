package com.example.reactorHub2.service;



import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.repository.FollowRepository;
import com.example.reactorHub2.repository.LikeRepository;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final FollowRepository followRepository;
    private final LikeRepository likeRepository;

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getRecommendations(String username, int page, int size) {
        User user = userRepository.findByUsername(username).orElse(null);

        if (user == null) {
            return getTrending(page, size);
        }

        List<Long> followingIds = followRepository.findFollowingIds(user.getId());

        if (followingIds.isEmpty()) {
            return getTrending(page, size);
        }

        PageRequest pageable = PageRequest.of(page, size);
        List<VideoResponseDTO> videos = videoRepository
            .findByUploaderIdIn(followingIds, pageable)
            .stream()
            .map(v -> {
                boolean liked = likeRepository.existsByUserIdAndVideoId(user.getId(), v.getId());
                String avatarUrl = v.getUploader().getProfile() != null ? v.getUploader().getProfile().getAvatarUrl() : null;
                return VideoResponseDTO.builder()
                    .id(v.getId())
                    .title(v.getTitle())
                    .thumbnailUrl(v.getThumbnailUrl())
                    .videoUrl(v.getVideoUrl())
                    .viewCount(v.getViewCount())
                    .likeCount(v.getLikeCount())
                    .commentCount(v.getCommentCount())
                    .contentType(v.getContentType())
                    .durationSeconds(v.getDurationSeconds())
                    .createdAt(v.getCreatedAt())
                    .uploaderId(v.getUploader().getId())
                    .uploaderUsername(v.getUploader().getUsername())
                    .uploaderAvatarUrl(avatarUrl)
                    .likedByCurrentUser(liked)
                    .build();
            }).toList();

        return PageResponse.<VideoResponseDTO>builder()
            .content(videos)
            .page(page)
            .size(size)
            .totalElements(videos.size())
            .totalPages(1)
            .first(page == 0)
            .last(true)
            .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getTrending(int page, int size) {
        var trending = videoRepository.findTrendingVideos(PageRequest.of(page, size));
        return PageResponse.<VideoResponseDTO>builder()
            .content(trending.getContent().stream().map(v -> VideoResponseDTO.builder()
                .id(v.getId())
                .title(v.getTitle())
                .thumbnailUrl(v.getThumbnailUrl())
                .videoUrl(v.getVideoUrl())
                .viewCount(v.getViewCount())
                .likeCount(v.getLikeCount())
                .commentCount(v.getCommentCount())
                .contentType(v.getContentType())
                .durationSeconds(v.getDurationSeconds())
                .createdAt(v.getCreatedAt())
                .uploaderId(v.getUploader().getId())
                .uploaderUsername(v.getUploader().getUsername())
                .build()).toList())
            .page(trending.getNumber())
            .size(trending.getSize())
            .totalElements(trending.getTotalElements())
            .totalPages(trending.getTotalPages())
            .first(trending.isFirst())
            .last(trending.isLast())
            .build();
    }
}
