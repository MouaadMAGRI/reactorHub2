package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPreferencesRepository extends JpaRepository<UserPreferences, Long> {

    Optional<UserPreferences> findByUserId(Long userId);

    @Query("SELECT p FROM UserPreferences p WHERE p.favoriteContentTypes IS NOT NULL")
    List<UserPreferences> findAllWithContentPreferences();
}