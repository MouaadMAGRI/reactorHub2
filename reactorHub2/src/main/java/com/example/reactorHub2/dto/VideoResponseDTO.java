package com.example.reactorHub2.dto;


import com.example.reactorHub2.model.enums.ContentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
 
import java.time.LocalDateTime;
import java.util.List;
 
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class VideoResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private int durationSeconds;
    private ContentType contentType;
    private long viewCount;
    private long likeCount;
    private long commentCount;
    private boolean published;
    private boolean flagged;
    private String flagReason;
    private List<String> tags;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long uploaderId;
    private String uploaderUsername;
    private String uploaderAvatarUrl;
    private boolean likedByCurrentUser;
}