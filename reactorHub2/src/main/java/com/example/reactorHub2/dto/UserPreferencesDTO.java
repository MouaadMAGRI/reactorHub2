package com.example.reactorHub2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserPreferencesDTO {
    private Long userId;
    private String username;
    private List<String> favoriteContentTypes;
    private List<String> genrePreferences;
    private List<String> contentInterests;
    private String ageRange;
    private String viewingFrequency;
}