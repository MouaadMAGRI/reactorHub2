package com.example.reactorHub2.service;

import com.example.reactorHub2.exception.ResourceNotFoundException;
import com.example.reactorHub2.model.Follow;
import com.example.reactorHub2.model.User;
import com.example.reactorHub2.repository.FollowRepository;
import com.example.reactorHub2.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class FollowService {

    private final FollowRepository followRepository;
    private final UserRepository userRepository;

    @Transactional
    public Map<String, Object> toggleFollow(Long targetUserId, String currentUsername) {
        User follower = userRepository.findByUsername(currentUsername)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        User followee = userRepository.findById(targetUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Target user not found"));

        if (follower.getId().equals(targetUserId)) {
            throw new IllegalArgumentException("Cannot follow yourself");
        }

        boolean following;
        if (followRepository.existsByFollowerIdAndFolloweeId(follower.getId(), targetUserId)) {
            followRepository.deleteByFollowerIdAndFolloweeId(follower.getId(), targetUserId);
            following = false;
        } else {
            Follow follow = Follow.builder().follower(follower).followee(followee).build();
            followRepository.save(follow);
            following = true;
        }

        long followerCount = followRepository.countByFolloweeId(targetUserId);
        return Map.of("following", following, "followerCount", followerCount);
    }
}