package com.example.reactorHub2.controller;



import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.service.LikeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;

    @PostMapping("/videos/{videoId}")
    public ResponseEntity<Map<String, Object>> toggleLike(@PathVariable Long videoId, Principal principal) {
        return ResponseEntity.ok(likeService.toggleLike(videoId, principal.getName()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<VideoResponseDTO>> getUserLikes(@PathVariable Long userId, Principal principal) {
        return ResponseEntity.ok(likeService.getUserLikes(userId, principal != null ? principal.getName() : null));
    }
}
