package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    Page<User> findByRole(Role role, Pageable pageable);
    Page<User> findByBanned(boolean banned, Pageable pageable);
    Page<User> findByVerified(boolean verified, Pageable pageable);

    @Query("SELECT DISTINCT u FROM User u LEFT JOIN u.profile p WHERE LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.displayName) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<User> searchUsers(String query, Pageable pageable);

    long countByRole(Role role);
    long countByBanned(boolean banned);
    long countByVerified(boolean verified);
}