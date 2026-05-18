package com.example.reactorHub2.service;

import com.example.reactorHub2.dto.VideoResponseDTO;
import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.Like;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.model.Video;
import com.example.reactorHub2.repository.LikeRepository;
import com.example.reactorHub2.repository.UserRepository;
import com.example.reactorHub2.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LikeService {

    private final LikeRepository likeRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final VideoService videoService;

    @Transactional
    public Map<String, Object> toggleLike(Long videoId, String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Video video = videoRepository.findById(videoId)
            .orElseThrow(() -> new ResourceNotFoundException("Video not found"));

        boolean liked;
        if (likeRepository.existsByUserIdAndVideoId(user.getId(), videoId)) {
            likeRepository.deleteByUserIdAndVideoId(user.getId(), videoId);
            video.setLikeCount(Math.max(0, video.getLikeCount() - 1));
            liked = false;
        } else {
            Like like = Like.builder().user(user).video(video).build();
            likeRepository.save(like);
            video.setLikeCount(video.getLikeCount() + 1);
            liked = true;
        }

        videoRepository.save(video);
        return Map.of("liked", liked, "likeCount", video.getLikeCount());
    }

    @Transactional(readOnly = true)
    public List<VideoResponseDTO> getUserLikes(Long userId, String currentUsername) {
        List<Like> likes = likeRepository.findByUserId(userId);
        Long currentUserId = currentUsername != null
            ? userRepository.findByUsername(currentUsername).map(User::getId).orElse(null)
            : null;

        return likes.stream()
            .map(like -> videoService.toResponseDTO(like.getVideo(), currentUserId))
            .collect(Collectors.toList());
    }
}