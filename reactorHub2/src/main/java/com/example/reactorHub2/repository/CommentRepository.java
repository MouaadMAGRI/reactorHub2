package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    Page<Comment> findByVideoIdAndParentIsNullAndDeletedFalse(Long videoId, Pageable pageable);
    Page<Comment> findByParentIdAndDeletedFalse(Long parentId, Pageable pageable);
    long countByVideoIdAndDeletedFalse(Long videoId);
}