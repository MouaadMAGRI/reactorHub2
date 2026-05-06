package com.example.reactorHub2.controller;


import com.example.reactorHub2.dto.AdminStatsDTO;
import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.dto.UserDTO;
import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.model.AuditLog;
import com.example.reactorHub2.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyAuthority('ROLE_ADMIN','ROLE_MODERATOR')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDTO> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/users")
    public ResponseEntity<PageResponse<UserDTO>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getAllUsers(page, size));
    }

    @PostMapping("/users/{userId}/ban")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> banUser(@PathVariable Long userId,
                                         @RequestBody Map<String, String> body,
                                         Principal principal) {
        adminService.banUser(userId, body.getOrDefault("reason", "Violation"), principal.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/users/{userId}/unban")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> unbanUser(@PathVariable Long userId, Principal principal) {
        adminService.unbanUser(userId, principal.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/videos/flagged")
    public ResponseEntity<PageResponse<VideoResponseDTO>> getFlaggedVideos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getFlaggedVideos(page, size));
    }

    @DeleteMapping("/videos/{videoId}")
    public ResponseEntity<Void> deleteVideo(@PathVariable Long videoId,
                                             @RequestBody(required = false) Map<String, String> body,
                                             Principal principal) {
        String reason = body != null ? body.getOrDefault("reason", "Policy violation") : "Policy violation";
        adminService.deleteVideoAdmin(videoId, reason, principal.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/videos/{videoId}/flag")
    public ResponseEntity<Void> flagVideo(@PathVariable Long videoId,
                                           @RequestBody Map<String, String> body,
                                           Principal principal) {
        adminService.flagVideo(videoId, body.getOrDefault("reason", "Flagged"), principal.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reactors/{userId}/approve")
    public ResponseEntity<Void> approveReactor(@PathVariable Long userId, Principal principal) {
        adminService.approveReactor(userId, principal.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reactors/{userId}/reject")
    public ResponseEntity<Void> rejectReactor(@PathVariable Long userId,
                                               @RequestBody Map<String, String> body,
                                               Principal principal) {
        adminService.rejectReactor(userId, body.getOrDefault("note", ""), principal.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<PageResponse<AuditLog>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.getAuditLogs(page, size));
    }
}