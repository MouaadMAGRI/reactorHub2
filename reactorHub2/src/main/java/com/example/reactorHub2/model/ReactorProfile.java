package com.example.reactorHub2.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "reactor_profiles")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ReactorProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "verification_status")
    @Enumerated(EnumType.STRING)
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    @Column(name = "verification_note", columnDefinition = "TEXT")
    private String verificationNote;

    @Column(name = "specialty")
    private String specialty;

    @Column(name = "streaming_experience", columnDefinition = "TEXT")
    private String streamingExperience;

    @Column(name = "equipment_details", columnDefinition = "TEXT")
    private String equipmentDetails;

    @Column(name = "portfolio_links", columnDefinition = "TEXT")
    private String portfolioLinks;

    @Column(name = "bio", columnDefinition = "TEXT")
    private String bio;

    @Column(name = "social_links", columnDefinition = "TEXT")
    private String socialLinks;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public enum VerificationStatus {
        PENDING, APPROVED, REJECTED
    }
}