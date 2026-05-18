package com.example.reactorHub2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReactorProfileDTO {
    private Long userId;
    private String username;
    private String email;
    private String displayName;
    private String specialty;
    private String streamingExperience;
    private String equipmentDetails;
    private List<String> portfolioLinks;
    private String bio;
    private String verificationStatus;
    private String verificationNote;
    private LocalDateTime createdAt;
}