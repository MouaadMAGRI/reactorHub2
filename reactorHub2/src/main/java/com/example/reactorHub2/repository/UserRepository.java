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

    @Query("SELECT u FROM User u WHERE u.username LIKE %:query% OR u.email LIKE %:query%")
    Page<User> searchUsers(String query, Pageable pageable);

    long countByRole(Role role);
    long countByBanned(boolean banned);
    long countByVerified(boolean verified);
}