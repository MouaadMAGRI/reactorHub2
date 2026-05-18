package com.example.reactorHub2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ContentPreferenceAnalyticsDTO {

    private List<PreferenceEntry> topContentTypes;
    private List<PreferenceEntry> topGenres;
    private List<PreferenceEntry> topContentInterests;
    private Map<String, Long> ageRangeDistribution;
    private Map<String, Long> viewingFrequencyDistribution;
    private long totalUsersWithPreferences;

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class PreferenceEntry {
        private String label;
        private long count;
        private double percentage;
    }
}