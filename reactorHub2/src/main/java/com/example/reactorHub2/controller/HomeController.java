package com.example.reactorHub2.controller;


import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.service.RecommendationService;
import com.example.reactorHub2.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {

    private final VideoService videoService;
    private final RecommendationService recommendationService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHomeFeed(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Principal principal) {
        Map<String, Object> feed = new HashMap<>();

        // Trending section
        PageResponse<VideoResponseDTO> trending = recommendationService.getTrending(0, 8);
        feed.put("trending", trending);

        // Recommended/latest
        String username = principal != null ? principal.getName() : null;
        PageResponse<VideoResponseDTO> recommended = recommendationService.getRecommendations(username, page, size);
        feed.put("recommended", recommended);

        // Latest
        PageResponse<VideoResponseDTO> latest = videoService.getAllVideos(0, 8, "createdAt");
        feed.put("latest", latest);

        return ResponseEntity.ok(feed);
    }
}
