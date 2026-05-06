package com.example.reactorHub2.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AdminStatsDTO {
    private long totalUsers;
    private long totalVideos;
    private long bannedUsers;
    private long flaggedVideos;
    private long pendingReports;
    private long pendingVerifications;
    private long totalAdmins;
    private long verifiedCreators;
}
