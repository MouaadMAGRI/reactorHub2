package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoRepository extends JpaRepository<Video, Long> {

    Page<Video> findByDeletedFalseAndPublishedTrue(Pageable pageable);

    Page<Video> findByUploaderIdAndDeletedFalse(Long uploaderId, Pageable pageable);

    Page<Video> findByFlaggedTrueAndDeletedFalse(Pageable pageable);

    @Query("SELECT v FROM Video v WHERE (v.title LIKE %:query% OR v.description LIKE %:query%) AND v.deleted = false AND v.published = true")
    Page<Video> searchVideos(@Param("query") String query, Pageable pageable);

    @Query("SELECT v FROM Video v WHERE v.deleted = false AND v.published = true ORDER BY v.viewCount DESC")
    Page<Video> findTrendingVideos(Pageable pageable);

    @Query("SELECT v FROM Video v JOIN Follow f ON v.uploader.id = f.followee.id WHERE f.follower.id = :userId AND v.deleted = false AND v.published = true ORDER BY v.createdAt DESC")
    Page<Video> findVideosFromFollowing(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT v FROM Video v WHERE v.uploader.id IN :uploaderIds AND v.deleted = false AND v.published = true ORDER BY v.createdAt DESC")
    List<Video> findByUploaderIdIn(@Param("uploaderIds") List<Long> uploaderIds, Pageable pageable);

    long countByDeletedFalse();
    long countByFlaggedTrueAndDeletedFalse();
}