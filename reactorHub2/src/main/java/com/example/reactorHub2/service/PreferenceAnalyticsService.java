package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.ContentPreferenceAnalyticsDTO;
import com.example.reactorHub2.dto.ContentPreferenceAnalyticsDTO.PreferenceEntry;
import com.example.reactorHub2.dto.UserPreferencesDTO;
import com.example.reactorHub2.model.UserPreferences;
import com.example.reactorHub2.repository.UserPreferencesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PreferenceAnalyticsService {

    private final UserPreferencesRepository preferencesRepository;

    public ContentPreferenceAnalyticsDTO getAggregatedAnalytics() {
        List<UserPreferences> all = preferencesRepository.findAllWithContentPreferences();
        long total = all.size();

        return ContentPreferenceAnalyticsDTO.builder()
            .totalUsersWithPreferences(total)
            .topContentTypes(top5(all, this::splitContentTypes))
            .topGenres(top5(all, this::splitGenres))
            .topContentInterests(top5(all, this::splitContentInterests))
            .ageRangeDistribution(distribution(all, UserPreferences::getAgeRange))
            .viewingFrequencyDistribution(distribution(all, UserPreferences::getViewingFrequency))
            .build();
    }

    public UserPreferencesDTO getUserPreferences(Long userId) {
        return preferencesRepository.findByUserId(userId)
            .map(p -> UserPreferencesDTO.builder()
                .userId(p.getUser().getId())
                .username(p.getUser().getUsername())
                .favoriteContentTypes(splitToList(p.getFavoriteContentTypes()))
                .genrePreferences(splitToList(p.getGenrePreferences()))
                .contentInterests(splitToList(p.getContentInterests()))
                .ageRange(p.getAgeRange())
                .viewingFrequency(p.getViewingFrequency())
                .build())
            .orElse(null);
    }

    @FunctionalInterface
    private interface FieldExtractor {
        List<String> extract(UserPreferences p);
    }

    private List<PreferenceEntry> top5(List<UserPreferences> prefs, FieldExtractor extractor) {
        long total = prefs.size();
        Map<String, Long> freq = new HashMap<>();
        for (UserPreferences p : prefs) {
            for (String val : extractor.extract(p)) {
                freq.merge(val.trim().toUpperCase(), 1L, Long::sum);
            }
        }
        return freq.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(5)
            .map(e -> new PreferenceEntry(
                e.getKey(),
                e.getValue(),
                total == 0 ? 0 : Math.round((e.getValue() * 1000.0 / total)) / 10.0))
            .collect(Collectors.toList());
    }

    private Map<String, Long> distribution(List<UserPreferences> prefs,
                                            java.util.function.Function<UserPreferences, String> getter) {
        Map<String, Long> map = new LinkedHashMap<>();
        for (UserPreferences p : prefs) {
            String val = getter.apply(p);
            if (val != null && !val.isBlank()) {
                map.merge(val.trim(), 1L, Long::sum);
            }
        }
        return map.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                (a, b) -> a, LinkedHashMap::new));
    }

    private List<String> splitContentTypes(UserPreferences p) { return splitToList(p.getFavoriteContentTypes()); }
    private List<String> splitGenres(UserPreferences p) { return splitToList(p.getGenrePreferences()); }
    private List<String> splitContentInterests(UserPreferences p) { return splitToList(p.getContentInterests()); }

    private List<String> splitToList(String s) {
        if (s == null || s.isBlank()) return Collections.emptyList();
        return Arrays.asList(s.split(","));
    }
}