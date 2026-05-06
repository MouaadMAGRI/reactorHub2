package com.example.reactorHub2.controller;

import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoDTO;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.service.VideoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @GetMapping
    public ResponseEntity<PageResponse<VideoResponseDTO>> getAllVideos(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sort) {
        return ResponseEntity.ok(videoService.getAllVideos(page, size, sort));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VideoResponseDTO> getVideo(@PathVariable Long id, Principal principal) {
        String username = principal != null ? principal.getName() : null;
        return ResponseEntity.ok(videoService.getVideo(id, username));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<VideoResponseDTO>> search(
        @RequestParam String q,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(videoService.searchVideos(q, page, size));
    }

    @GetMapping("/trending")
    public ResponseEntity<PageResponse<VideoResponseDTO>> trending(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(videoService.getTrendingVideos(page, size));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<VideoResponseDTO>> getUserVideos(
        @PathVariable Long userId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(videoService.getUserVideos(userId, page, size));
    }

    @PostMapping
    public ResponseEntity<VideoResponseDTO> createVideo(@Valid @RequestBody VideoDTO dto, Principal principal) {
        return ResponseEntity.ok(videoService.createVideo(dto, principal.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VideoResponseDTO> updateVideo(@PathVariable Long id,
                                                         @Valid @RequestBody VideoDTO dto,
                                                         Principal principal) {
        return ResponseEntity.ok(videoService.updateVideo(id, dto, principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVideo(@PathVariable Long id, Principal principal) {
        videoService.deleteVideo(id, principal.getName());
        return ResponseEntity.noContent().build();
    }
}