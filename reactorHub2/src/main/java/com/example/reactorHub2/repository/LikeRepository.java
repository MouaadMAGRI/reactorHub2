package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.Like;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByUserIdAndVideoId(Long userId, Long videoId);
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);
    long countByVideoId(Long videoId);
    void deleteByUserIdAndVideoId(Long userId, Long videoId);
    List<Like> findByUserId(Long userId);
    Page<Like> findByUserId(Long userId, Pageable pageable);
}