package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.*;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.*;
import com.example.reactorHub2.model.enums.Role;
import com.example.reactorHub2.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final CommentRepository commentRepository;
    private final AuditLogRepository auditLogRepository;
    private final ReactorProfileRepository reactorProfileRepository;
    private final FollowRepository followRepository;

    public AdminStatsDTO getStats() {
        return AdminStatsDTO.builder()
            .totalUsers(userRepository.count())
            .totalVideos(videoRepository.countByDeletedFalse())
            .bannedUsers(userRepository.countByBanned(true))
            .flaggedVideos(videoRepository.countByFlaggedTrueAndDeletedFalse())
            .pendingReports(0L)
            .pendingVerifications(reactorProfileRepository.countByVerificationStatus(
                ReactorProfile.VerificationStatus.PENDING))
            .totalAdmins(userRepository.countByRole(Role.ROLE_ADMIN))
            .verifiedCreators(userRepository.countByVerified(true))
            .build();
    }

    public PageResponse<UserDTO> getAllUsers(int page, int size, String roleFilter) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> result;
        if (roleFilter != null && !roleFilter.isBlank()) {
            try {
                result = userRepository.findByRole(Role.valueOf(roleFilter), pageable);
            } catch (IllegalArgumentException e) {
                result = userRepository.findAll(pageable);
            }
        } else {
            result = userRepository.findAll(pageable);
        }
        return toPageResponse(result, this::toUserDTO);
    }

    @Transactional
    public void banUser(Long userId, String reason, String adminUsername) {
        User user = findUser(userId);
        if (user.getRole() == Role.ROLE_ADMIN)
            throw new IllegalArgumentException("Cannot ban an admin");
        user.setBanned(true);
        user.setBanReason(reason);
        userRepository.save(user);
        log(adminUsername, "BAN_USER", "USER", userId, "Reason: " + reason);
    }

    @Transactional
    public void unbanUser(Long userId, String adminUsername) {
        User user = findUser(userId);
        user.setBanned(false);
        user.setBanReason(null);
        userRepository.save(user);
        log(adminUsername, "UNBAN_USER", "USER", userId, null);
    }

    public PageResponse<VideoResponseDTO> getFlaggedVideos(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return toPageResponse(videoRepository.findByFlaggedTrueAndDeletedFalse(pageable), this::toVideoDTO);
    }

    @Transactional
    public void deleteVideoAdmin(Long videoId, String reason, String adminUsername) {
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        video.setDeleted(true);
        videoRepository.save(video);
        log(adminUsername, "DELETE_VIDEO", "VIDEO", videoId, "Reason: " + reason);
    }

    @Transactional
    public void flagVideo(Long videoId, String reason, String adminUsername) {
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        video.setFlagged(true);
        video.setFlagReason(reason);
        videoRepository.save(video);
        log(adminUsername, "FLAG_VIDEO", "VIDEO", videoId, "Reason: " + reason);
    }

    @Transactional
    public void deleteCommentAdmin(Long commentId, String adminUsername) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
        comment.setDeleted(true);
        commentRepository.save(comment);
        log(adminUsername, "DELETE_COMMENT", "COMMENT", commentId, null);
    }

    public PageResponse<ReactorProfileDTO> getPendingReactors(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").ascending());
        return toPageResponse(reactorProfileRepository
            .findByVerificationStatus(ReactorProfile.VerificationStatus.PENDING, pageable), this::toReactorProfileDTO);
    }

    @Transactional
    public void approveReactor(Long userId, String adminUsername) {
        User user = findUser(userId);
        ReactorProfile profile = reactorProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Reactor profile not found"));
        profile.setVerificationStatus(ReactorProfile.VerificationStatus.APPROVED);
        reactorProfileRepository.save(profile);
        user.setVerified(true);
        userRepository.save(user);
        log(adminUsername, "APPROVE_REACTOR", "USER", userId, null);
    }

    @Transactional
    public void rejectReactor(Long userId, String note, String adminUsername) {
        User user = findUser(userId);
        ReactorProfile profile = reactorProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Reactor profile not found"));
        profile.setVerificationStatus(ReactorProfile.VerificationStatus.REJECTED);
        profile.setVerificationNote(note);
        reactorProfileRepository.save(profile);
        user.setVerified(false);
        userRepository.save(user);
        log(adminUsername, "REJECT_REACTOR", "USER", userId, "Note: " + note);
    }

    public PageResponse<AuditLog> getAuditLogs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return toPageResponse(auditLogRepository.findAll(pageable));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private User findUser(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private void log(String adminUsername, String action, String targetType, Long targetId, String details) {
        User admin = userRepository.findByUsername(adminUsername).orElse(null);
        auditLogRepository.save(AuditLog.builder()
            .adminId(admin != null ? admin.getId() : 0L)
            .adminUsername(adminUsername)
            .action(action)
            .targetType(targetType)
            .targetId(targetId)
            .details(details)
            .build());
    }

    private UserDTO toUserDTO(User u) {
        return UserDTO.builder()
            .id(u.getId())
            .username(u.getUsername())
            .email(u.getEmail())
            .role(u.getRole())
            .active(u.isActive())
            .verified(u.isVerified())
            .banned(u.isBanned())
            .banReason(u.getBanReason())
            .createdAt(u.getCreatedAt())
            .displayName(u.getProfile() != null ? u.getProfile().getDisplayName() : null)
            .bio(u.getProfile() != null ? u.getProfile().getBio() : null)
            .avatarUrl(u.getProfile() != null ? u.getProfile().getAvatarUrl() : null)
            .subscriberCount(u.getProfile() != null ? u.getProfile().getSubscriberCount() : 0)
            .totalViews(u.getProfile() != null ? u.getProfile().getTotalViews() : 0)
            .followerCount(followRepository.countByFolloweeId(u.getId()))
            .followingCount(followRepository.countByFollowerId(u.getId()))
            .isFollowing(false)
            .build();
    }

    private VideoResponseDTO toVideoDTO(Video v) {
        return VideoResponseDTO.builder()
            .id(v.getId())
            .title(v.getTitle())
            .description(v.getDescription())
            .videoUrl(v.getVideoUrl())
            .thumbnailUrl(v.getThumbnailUrl())
            .durationSeconds(v.getDurationSeconds())
            .contentType(v.getContentType())
            .viewCount(v.getViewCount())
            .likeCount(v.getLikeCount())
            .commentCount(v.getCommentCount())
            .published(v.isPublished())
            .flagged(v.isFlagged())
            .flagReason(v.getFlagReason())
            .tags(v.getTags())
            .createdAt(v.getCreatedAt())
            .updatedAt(v.getUpdatedAt())
            .uploaderId(v.getUploader().getId())
            .uploaderUsername(v.getUploader().getUsername())
            .uploaderAvatarUrl(v.getUploader().getProfile() != null
                ? v.getUploader().getProfile().getAvatarUrl() : null)
            .likedByCurrentUser(false)
            .build();
    }

    private ReactorProfileDTO toReactorProfileDTO(ReactorProfile rp) {
        List<String> links = rp.getPortfolioLinks() != null
            ? Arrays.asList(rp.getPortfolioLinks().split(",")) : List.of();
        return ReactorProfileDTO.builder()
            .userId(rp.getUser().getId())
            .username(rp.getUser().getUsername())
            .email(rp.getUser().getEmail())
            .displayName(rp.getUser().getProfile() != null ? rp.getUser().getProfile().getDisplayName() : null)
            .specialty(rp.getSpecialty())
            .streamingExperience(rp.getStreamingExperience())
            .equipmentDetails(rp.getEquipmentDetails())
            .portfolioLinks(links)
            .bio(rp.getBio())
            .verificationStatus(rp.getVerificationStatus().name())
            .verificationNote(rp.getVerificationNote())
            .createdAt(rp.getCreatedAt())
            .build();
    }

    private <S, T> PageResponse<T> toPageResponse(Page<S> page, Function<? super S, ? extends T> mapper) {
        List<T> content = page.getContent().stream()
            .map(mapper)
            .collect(Collectors.toList());
        return PageResponse.<T>builder()
            .content(content)
            .page(page.getNumber())
            .size(page.getSize())
            .totalElements(page.getTotalElements())
            .totalPages(page.getTotalPages())
            .last(page.isLast())
            .first(page.isFirst())
            .build();
    }

    private <T> PageResponse<T> toPageResponse(Page<T> page) {
        return PageResponse.<T>builder()
            .content(page.getContent())
            .page(page.getNumber())
            .size(page.getSize())
            .totalElements(page.getTotalElements())
            .totalPages(page.getTotalPages())
            .last(page.isLast())
            .first(page.isFirst())
            .build();
    }
}