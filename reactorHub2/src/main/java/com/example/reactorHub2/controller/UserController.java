package com.example.reactorHub2.controller;

import com.example.reactorHub2.dto.UserDTO;
import com.example.reactorHub2.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}/profile")
    public ResponseEntity<UserDTO> getProfile(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(userService.getUserProfile(id, principal != null ? principal.getName() : null));
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<UserDTO> getByUsername(@PathVariable String username, Principal principal) {
        return ResponseEntity.ok(userService.getUserByUsername(username, principal != null ? principal.getName() : null));
    }

    @PutMapping("/me")
    public ResponseEntity<UserDTO> updateProfile(@RequestBody Map<String, String> updates, Principal principal) {
        return ResponseEntity.ok(userService.updateProfile(principal.getName(), updates));
    }
}