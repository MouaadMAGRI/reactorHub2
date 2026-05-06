package com.example.reactorHub2.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CommentDTO {
    private Long id;
    private String content;
    private Long userId;
    private String username;
    private String userAvatarUrl;
    private Long videoId;
    private Long parentId;
    private long likeCount;
    private int replyCount;
    private LocalDateTime createdAt;
    private List<CommentDTO> replies;
}