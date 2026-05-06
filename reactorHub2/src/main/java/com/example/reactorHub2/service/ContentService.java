package com.example.reactorHub2.service;


import com.example.reactorHub2.dto.CommentDTO;
import com.example.reactorHub2.dto.PageResponse;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.Comment;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.Video;
import com.example.reactorHub2.repository.CommentRepository;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContentService {

    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;

    @Transactional
    public CommentDTO addComment(Long videoId, String content, Long parentId, String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        Comment parent = null;
        if (parentId != null) {
            parent = commentRepository.findById(parentId).orElse(null);
        }

        Comment comment = Comment.builder()
            .content(content)
            .user(user)
            .video(video)
            .parent(parent)
            .build();

        comment = commentRepository.save(comment);
        video.setCommentCount(video.getCommentCount() + 1);
        videoRepository.save(video);

        return toDTO(comment);
    }

    @Transactional(readOnly = true)
    public PageResponse<CommentDTO> getVideoComments(Long videoId, int page, int size) {
        Page<Comment> comments = commentRepository.findByVideoIdAndParentIsNullAndDeletedFalse(
            videoId, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))
        );
        return PageResponse.<CommentDTO>builder()
            .content(comments.getContent().stream().map(this::toDTO).toList())
            .page(comments.getNumber())
            .size(comments.getSize())
            .totalElements(comments.getTotalElements())
            .totalPages(comments.getTotalPages())
            .last(comments.isLast())
            .first(comments.isFirst())
            .build();
    }

    @Transactional
    public void deleteComment(Long commentId, String username) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));

        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!comment.getUser().getId().equals(user.getId())
            && !user.getRole().name().contains("ADMIN")) {
            throw new AccessDeniedException("Not authorized");
        }

        comment.setDeleted(true);
        commentRepository.save(comment);
    }

    private CommentDTO toDTO(Comment comment) {
        String avatarUrl = comment.getUser().getProfile() != null
            ? comment.getUser().getProfile().getAvatarUrl() : null;
        return CommentDTO.builder()
            .id(comment.getId())
            .content(comment.getContent())
            .userId(comment.getUser().getId())
            .username(comment.getUser().getUsername())
            .userAvatarUrl(avatarUrl)
            .videoId(comment.getVideo().getId())
            .parentId(comment.getParent() != null ? comment.getParent().getId() : null)
            .likeCount(comment.getLikeCount())
            .createdAt(comment.getCreatedAt())
            .build();
    }
}
