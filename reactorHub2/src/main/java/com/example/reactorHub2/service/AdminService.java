package com.example.reactorHub2.service;



import com.example.reactorHub2.dto.AdminStatsDTO;
import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.UserDTO;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.AuditLog;
import com.example.reactorHub2.model.ReactorProfile;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.Video;
import com.example.reactorHub2.model.enums.Role;
import com.example.reactorHub2.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final ContentRepository contentRepository;
    private final ReactorProfileRepository reactorProfileRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public AdminStatsDTO getStats() {
        return AdminStatsDTO.builder()
            .totalUsers(userRepository.count())
            .totalVideos(videoRepository.countByDeletedFalse())
            .bannedUsers(userRepository.countByBanned(true))
            .flaggedVideos(videoRepository.countByFlaggedTrueAndDeletedFalse())
            .pendingReports(contentRepository.countByResolved(false))
            .pendingVerifications(reactorProfileRepository.countByVerificationStatus(ReactorProfile.VerificationStatus.PENDING))
            .totalAdmins(userRepository.countByRole(Role.ROLE_ADMIN))
            .verifiedCreators(userRepository.countByVerified(true))
            .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDTO> getAllUsers(int page, int size) {
        Page<User> users = userRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.<UserDTO>builder()
            .content(users.getContent().stream().map(u -> userService.toDTO(u, null)).toList())
            .page(users.getNumber())
            .size(users.getSize())
            .totalElements(users.getTotalElements())
            .totalPages(users.getTotalPages())
            .first(users.isFirst())
            .last(users.isLast())
            .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoResponseDTO> getFlaggedVideos(int page, int size) {
        var videos = videoRepository.findByFlaggedTrueAndDeletedFalse(PageRequest.of(page, size));
        return PageResponse.<VideoResponseDTO>builder()
            .content(videos.getContent().stream().map(v -> VideoResponseDTO.builder()
                .id(v.getId())
                .title(v.getTitle())
                .thumbnailUrl(v.getThumbnailUrl())
                .videoUrl(v.getVideoUrl())
                .flagged(v.isFlagged())
                .flagReason(v.getFlagReason() != null ? v.getFlagReason() : null)
                .viewCount(v.getViewCount())
                .uploaderId(v.getUploader().getId())
                .uploaderUsername(v.getUploader().getUsername())
                .createdAt(v.getCreatedAt())
                .build()).toList())
            .page(videos.getNumber()).size(videos.getSize())
            .totalElements(videos.getTotalElements()).totalPages(videos.getTotalPages())
            .first(videos.isFirst()).last(videos.isLast())
            .build();
    }

    @Transactional
    public void banUser(Long userId, String reason, String adminUsername) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setBanned(true);
        user.setBanReason(reason);
        userRepository.save(user);
        logAction(adminUsername, "BAN_USER", "USER", userId, "Banned for: " + reason);
    }

    @Transactional
    public void unbanUser(Long userId, String adminUsername) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setBanned(false);
        user.setBanReason(null);
        userRepository.save(user);
        logAction(adminUsername, "UNBAN_USER", "USER", userId, "User unbanned");
    }

    @Transactional
    public void deleteVideoAdmin(Long videoId, String reason, String adminUsername) {
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        video.setDeleted(true);
        video.setFlagReason(reason);
        videoRepository.save(video);
        logAction(adminUsername, "DELETE_VIDEO", "VIDEO", videoId, "Deleted for: " + reason);
    }

    @Transactional
    public void flagVideo(Long videoId, String reason, String adminUsername) {
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));
        video.setFlagged(true);
        video.setFlagReason(reason);
        videoRepository.save(video);
        logAction(adminUsername, "FLAG_VIDEO", "VIDEO", videoId, "Flagged for: " + reason);
    }

    @Transactional
    public void approveReactor(Long userId, String adminUsername) {
        ReactorProfile profile = reactorProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Reactor profile not found"));
        profile.setVerificationStatus(ReactorProfile.VerificationStatus.APPROVED);

        User user = profile.getUser();
        user.setVerified(true);
        userRepository.save(user);
        reactorProfileRepository.save(profile);

        logAction(adminUsername, "APPROVE_REACTOR", "USER", userId, "Reactor account approved");
    }

    @Transactional
    public void rejectReactor(Long userId, String note, String adminUsername) {
        ReactorProfile profile = reactorProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Reactor profile not found"));
        profile.setVerificationStatus(ReactorProfile.VerificationStatus.REJECTED);
        profile.setVerificationNote(note);
        reactorProfileRepository.save(profile);
        logAction(adminUsername, "REJECT_REACTOR", "USER", userId, "Rejected: " + note);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLog> getAuditLogs(int page, int size) {
        var logs = auditLogRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PageResponse.<AuditLog>builder()
            .content(logs.getContent())
            .page(logs.getNumber()).size(logs.getSize())
            .totalElements(logs.getTotalElements()).totalPages(logs.getTotalPages())
            .first(logs.isFirst()).last(logs.isLast())
            .build();
    }

    private void logAction(String adminUsername, String action, String targetType, Long targetId, String details) {
        userRepository.findByUsername(adminUsername).ifPresent(admin -> {
            AuditLog log = AuditLog.builder()
                .adminId(admin.getId())
                .adminUsername(adminUsername)
                .action(action)
                .targetType(targetType)
                .targetId(targetId)
                .details(details)
                .build();
            auditLogRepository.save(log);
        });
    }
}
