package com.example.reactorHub2.dto;



import com.example.reactorHub2.model.enums.ContentType;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class VideoDTO {
    @NotBlank
    private String title;
    private String description;
    @NotBlank
    private String videoUrl;
    private String thumbnailUrl;
    private int durationSeconds;
    private ContentType contentType;
    private List<String> tags;
    private boolean published = true;
}