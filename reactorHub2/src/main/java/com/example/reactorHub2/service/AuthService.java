package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.AuthResponse;
import com.example.reactorHub2.dto.LoginRequest;
import com.example.reactorHub2.dto.RegisterRequest;
import com.example.reactorHub2.model.ReactorProfile;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.UserPreferences;
import com.example.reactorHub2.model.UserProfile;
import com.example.reactorHub2.model.enums.Role;
import com.example.reactorHub2.repository.ReactorProfileRepository;
import com.example.reactorHub2.repository.UserPreferencesRepository;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ReactorProfileRepository reactorProfileRepository;
    private final UserPreferencesRepository userPreferencesRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername()))
            throw new IllegalArgumentException("Username already taken");
        if (userRepository.existsByEmail(request.getEmail()))
            throw new IllegalArgumentException("Email already registered");

        Role role = request.getRole() == Role.ROLE_REACTOR ? Role.ROLE_REACTOR : Role.ROLE_USER;

        if (role == Role.ROLE_REACTOR && (request.getSpecialty() == null || request.getSpecialty().isBlank()))
            throw new IllegalArgumentException("Reactor registration requires a content specialty");

        User user = User.builder()
            .username(request.getUsername())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .role(role)
            .active(true)
            .verified(false)
            .build();

        UserProfile profile = UserProfile.builder()
            .user(user)
            .displayName(request.getDisplayName() != null ? request.getDisplayName() : request.getUsername())
            .bio(request.getBio())
            .build();

        user.setProfile(profile);
        userRepository.save(user);

        if (role == Role.ROLE_REACTOR) {
            String portfolioLinks = request.getPortfolioLinks() != null
                ? String.join(",", request.getPortfolioLinks()) : null;

            ReactorProfile reactorProfile = ReactorProfile.builder()
                .user(user)
                .verificationStatus(ReactorProfile.VerificationStatus.PENDING)
                .specialty(request.getSpecialty())
                .streamingExperience(request.getStreamingExperience())
                .equipmentDetails(request.getEquipmentDetails())
                .portfolioLinks(portfolioLinks)
                .bio(request.getBio())
                .build();
            reactorProfileRepository.save(reactorProfile);
        } else {
            boolean hasPrefs = request.getFavoriteContentTypes() != null
                || request.getGenrePreferences() != null
                || request.getContentInterests() != null;

            if (hasPrefs) {
                UserPreferences prefs = UserPreferences.builder()
                    .user(user)
                    .favoriteContentTypes(joinList(request.getFavoriteContentTypes()))
                    .genrePreferences(joinList(request.getGenrePreferences()))
                    .contentInterests(joinList(request.getContentInterests()))
                    .ageRange(request.getAgeRange())
                    .viewingFrequency(request.getViewingFrequency())
                    .build();
                userPreferencesRepository.save(prefs);
            }

            user.setVerified(true);
            userRepository.save(user);
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtUtil.generateToken(userDetails);

        return AuthResponse.builder()
            .token(token)
            .userId(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .role(user.getRole())
            .verified(user.isVerified())
            .build();
    }

    public AuthResponse login(LoginRequest request) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.isBanned())
            throw new IllegalArgumentException("Account is banned: " + user.getBanReason());

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());

        String token = user.getRole() == Role.ROLE_ADMIN
            ? jwtUtil.generateAdminToken(userDetails)
            : jwtUtil.generateToken(userDetails);

        return AuthResponse.builder()
            .token(token)
            .userId(user.getId())
            .username(user.getUsername())
            .email(user.getEmail())
            .role(user.getRole())
            .verified(user.isVerified())
            .build();
    }

    private String joinList(List<String> list) {
        return (list == null || list.isEmpty()) ? null : String.join(",", list);
    }
}