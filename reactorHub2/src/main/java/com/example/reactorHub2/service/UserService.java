package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.UserDTO;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.UserProfile;
import com.example.reactorHub2.repository.FollowRepository;
import com.example.reactorHub2.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final FollowRepository followRepository;

    @Transactional(readOnly = true)
    public UserDTO getUserProfile(Long userId, String currentUsername) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Long currentUserId = currentUsername != null
            ? userRepository.findByUsername(currentUsername).map(User::getId).orElse(null)
            : null;

        return toDTO(user, currentUserId);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserByUsername(String username, String currentUsername) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Long currentUserId = currentUsername != null
            ? userRepository.findByUsername(currentUsername).map(User::getId).orElse(null)
            : null;

        return toDTO(user, currentUserId);
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDTO> searchUsers(String query, int page, int size, String currentUsername) {
        Pageable pageable = PageRequest.of(page, size);
        Page<User> results = userRepository.searchUsers(normalizeSearchQuery(query), pageable);
        return toPageResponse(results, currentUsername);
    }

    private PageResponse<UserDTO> toPageResponse(Page<User> users, String currentUsername) {
        Long currentUserId = currentUsername != null
            ? userRepository.findByUsername(currentUsername).map(User::getId).orElse(null)
            : null;
        PageResponse<UserDTO> response = new PageResponse<>();
        response.setContent(users.stream().map(user -> toDTO(user, currentUserId)).collect(Collectors.toList()));
        response.setPage(users.getNumber());
        response.setSize(users.getSize());
        response.setTotalElements(users.getTotalElements());
        response.setTotalPages(users.getTotalPages());
        response.setFirst(users.isFirst());
        response.setLast(users.isLast());
        return response;
    }

    private String normalizeSearchQuery(String query) {
        return query == null ? "" : query.trim().replaceFirst("^[#@]", "");
    }

    @Transactional
    public UserDTO updateProfile(String username, Map<String, String> updates) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserProfile profile = user.getProfile();
        if (profile == null) {
            profile = new UserProfile();
            profile.setUser(user);
        }

        if (updates.containsKey("displayName")) profile.setDisplayName(updates.get("displayName"));
        if (updates.containsKey("bio")) profile.setBio(updates.get("bio"));
        if (updates.containsKey("avatarUrl")) profile.setAvatarUrl(updates.get("avatarUrl"));
        if (updates.containsKey("bannerUrl")) profile.setBannerUrl(updates.get("bannerUrl"));
        if (updates.containsKey("website")) profile.setWebsite(updates.get("website"));
        if (updates.containsKey("location")) profile.setLocation(updates.get("location"));

        user.setProfile(profile);
        userRepository.save(user);

        return toDTO(user, user.getId());
    }

    public UserDTO toDTO(User user, Long currentUserId) {
        UserProfile profile = user.getProfile();
        long followerCount = followRepository.countByFolloweeId(user.getId());
        long followingCount = followRepository.countByFollowerId(user.getId());
        boolean isFollowing = currentUserId != null
            && followRepository.existsByFollowerIdAndFolloweeId(currentUserId, user.getId());

        return UserDTO.builder()
            .id(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .role(user.getRole())
            .active(user.isActive())
            .verified(user.isVerified())
            .banned(user.isBanned())
            .banReason(user.getBanReason())
            .createdAt(user.getCreatedAt())
            .displayName(profile != null ? profile.getDisplayName() : user.getUsername())
            .bio(profile != null ? profile.getBio() : null)
            .avatarUrl(profile != null ? profile.getAvatarUrl() : null)
            .bannerUrl(profile != null ? profile.getBannerUrl() : null)
            .subscriberCount(profile != null ? profile.getSubscriberCount() : 0)
            .totalViews(profile != null ? profile.getTotalViews() : 0)
            .followerCount(followerCount)
            .followingCount(followingCount)
            .isFollowing(isFollowing)
            .build();
    }
}