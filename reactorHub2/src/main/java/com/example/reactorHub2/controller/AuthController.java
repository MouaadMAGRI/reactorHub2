package com.example.reactorHub2.controller;

import com.example.reactorHub2.dto.AuthResponse;
import com.example.reactorHub2.dto.LoginRequest;
import com.example.reactorHub2.dto.RegisterRequest;
import com.example.reactorHub2.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<String> me(java.security.Principal principal) {
        return ResponseEntity.ok(principal.getName());
    }
}