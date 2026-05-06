package com.example.reactorHub2.dto;



import com.example.reactorHub2.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private Role role;
    private boolean active;
    private boolean verified;
    private boolean banned;
    private String banReason;
    private LocalDateTime createdAt;
    private String displayName;
    private String bio;
    private String avatarUrl;
    private String bannerUrl;
    private long subscriberCount;
    private long totalViews;
    private long followerCount;
    private long followingCount;
    private boolean isFollowing;
}
