package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.ReactorProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReactorProfileRepository extends JpaRepository<ReactorProfile, Long> {
    Optional<ReactorProfile> findByUserId(Long userId);
    Page<ReactorProfile> findByVerificationStatus(ReactorProfile.VerificationStatus status, Pageable pageable);
    long countByVerificationStatus(ReactorProfile.VerificationStatus status);
}