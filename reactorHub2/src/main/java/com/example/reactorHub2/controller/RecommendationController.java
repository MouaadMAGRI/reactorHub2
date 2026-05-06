package com.example.reactorHub2.controller;


import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping
    public ResponseEntity<PageResponse<VideoResponseDTO>> getRecommendations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Principal principal) {
        String username = principal != null ? principal.getName() : null;
        return ResponseEntity.ok(recommendationService.getRecommendations(username, page, size));
    }

    @GetMapping("/trending")
    public ResponseEntity<PageResponse<VideoResponseDTO>> getTrending(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(recommendationService.getTrending(page, size));
    }
}
