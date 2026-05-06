package com.example.reactorHub2.controller;


import com.example.reactorHub2.dto.CommentDTO;
import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.service.ContentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/content")
@RequiredArgsConstructor
public class ContentController {

    private final ContentService contentService;

    @PostMapping("/videos/{videoId}/comments")
    public ResponseEntity<CommentDTO> addComment(
            @PathVariable Long videoId,
            @RequestBody Map<String, Object> body,
            Principal principal) {
        String content = (String) body.get("content");
        Long parentId = body.get("parentId") != null ? Long.valueOf(body.get("parentId").toString()) : null;
        return ResponseEntity.ok(contentService.addComment(videoId, content, parentId, principal.getName()));
    }

    @GetMapping("/videos/{videoId}/comments")
    public ResponseEntity<PageResponse<CommentDTO>> getComments(
            @PathVariable Long videoId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(contentService.getVideoComments(videoId, page, size));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long commentId, Principal principal) {
        contentService.deleteComment(commentId, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
