export interface User {
  id: number;
  username: string;
  email: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN' | 'ROLE_MODERATOR' | 'ROLE_REACTOR';
  active: boolean;
  verified: boolean;
  banned: boolean;
  banReason?: string;
  createdAt: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  website?: string;
  location?: string;
  subscriberCount: number;
  totalViews: number;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface Video {
  id: number;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  contentType: 'VIDEO' | 'REACTION' | 'CLIP' | 'LIVE_STREAM';
  viewCount: number;
  likeCount: number;
  commentCount: number;
  published: boolean;
  flagged: boolean;
  flagReason?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  uploaderId: number;
  uploaderUsername: string;
  uploaderAvatarUrl?: string;
  likedByCurrentUser: boolean;
}

export interface Comment {
  id: number;
  content: string;
  userId: number;
  username: string;
  userAvatarUrl?: string;
  videoId: number;
  parentId?: number;
  likeCount: number;
  replyCount: number;
  createdAt: string;
  replies?: Comment[];
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: number;
  username: string;
  email: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN' | 'ROLE_MODERATOR' | 'ROLE_REACTOR';
  verified: boolean;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
}

export interface AdminStats {
  totalUsers: number;
  totalVideos: number;
  bannedUsers: number;
  flaggedVideos: number;
  pendingReports: number;
  pendingVerifications: number;
  totalAdmins: number;
  verifiedCreators: number;
}

export interface AuditLog {
  id: number;
  adminId: number;
  adminUsername: string;
  action: string;
  targetType: string;
  targetId: number;
  details: string;
  createdAt: string;
}

export interface ReactorProfile {
  userId: number;
  username: string;
  email: string;
  displayName?: string;
  specialty?: string;
  streamingExperience?: string;
  equipmentDetails?: string;
  portfolioLinks?: string[];
  bio?: string;
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  verificationNote?: string;
  createdAt: string;
}

export interface PreferenceEntry {
  label: string;
  count: number;
  percentage: number;
}

export interface ContentPreferenceAnalytics {
  topContentTypes: PreferenceEntry[];
  topGenres: PreferenceEntry[];
  topContentInterests: PreferenceEntry[];
  ageRangeDistribution: Record<string, number>;
  viewingFrequencyDistribution: Record<string, number>;
  totalUsersWithPreferences: number;
}