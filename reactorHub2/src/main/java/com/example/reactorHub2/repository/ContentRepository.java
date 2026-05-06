package com.example.reactorHub2.repository;

import com.example.reactorHub2.model.Content;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContentRepository extends JpaRepository<Content, Long> {
    Page<Content> findByResolved(boolean resolved, Pageable pageable);
    long countByResolved(boolean resolved);
}