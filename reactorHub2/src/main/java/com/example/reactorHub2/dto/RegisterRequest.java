package com.example.reactorHub2.dto;

import com.example.reactorHub2.model.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class RegisterRequest {

    @NotBlank @Size(min = 3, max = 50)
    private String username;

    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 6)
    private String password;

    private String displayName;

    private Role role = Role.ROLE_USER;

    // Reactor-specific
    private String specialty;
    private String streamingExperience;
    private String equipmentDetails;
    private List<String> portfolioLinks;
    private String bio;

    // Regular user preferences
    private List<String> favoriteContentTypes;
    private List<String> genrePreferences;
    private List<String> contentInterests;
    private String ageRange;
    private String viewingFrequency;
}