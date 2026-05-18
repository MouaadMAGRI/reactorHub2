package com.example.reactorHub2.controller;

import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.VideoDTO;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.service.VideoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<PageResponse<VideoResponseDTO>> getAllVideos(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sort) {
        return ResponseEntity.ok(videoService.getAllVideos(page, size, sort));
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

    @GetMapping("/subscriptions")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PageResponse<VideoResponseDTO>> subscriptions(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        return ResponseEntity.ok(videoService.getSubscriptionVideos(user.getId(), page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VideoResponseDTO> getVideo(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(videoService.getVideo(id, principal != null ? principal.getName() : null));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PageResponse<VideoResponseDTO>> getUserVideos(
        @PathVariable Long userId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(videoService.getUserVideos(userId, page, size));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MODERATOR') or hasAuthority('ROLE_REACTOR')")
    public ResponseEntity<VideoResponseDTO> createVideo(@Valid @RequestBody VideoDTO dto, Principal principal) {
        return ResponseEntity.ok(videoService.createVideo(dto, principal.getName()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MODERATOR','ROLE_REACTOR')")
    public ResponseEntity<VideoResponseDTO> updateVideo(@PathVariable Long id,
    @Valid @RequestBody VideoDTO dto,
    Principal principal) {
        return ResponseEntity.ok(videoService.updateVideo(id, dto, principal.getName()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteVideo(@PathVariable Long id, Principal principal) {
        videoService.deleteVideo(id, principal.getName());
        return ResponseEntity.noContent().build();
    }
}