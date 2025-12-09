
export interface User {
  id: string;
  uuid?: string;
  name: string;
  avatar: string;
  bio?: string;
  stats?: {
    wins: number;
    challenges: number;
    reputation: number;
    xp?: number;
    streak?: number;
  };
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  timestamp: number;
  likes: number; // New
  likedByMe: boolean; // New
  replies?: Comment[]; // New
}

export interface Submission {
  id: string;
  challengeId: string;
  user: User;
  mediaUrl: string; // Image placeholder for video
  description: string;
  votes: number;
  timestamp: number;
}

export type PostType = 'regular' | 'challenge';

export interface Challenge {
  id: string;
  type: PostType; // New field to distinguish post types
  title: string;
  description: string;
  category: string;
  creator: User;
  mediaUrl: string; // Image placeholder for video
  tags: string[];
  // Challenge specific fields (optional for regular posts)
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Pro';
  status?: 'Active' | 'Completed';
  participantsCount?: number;
  submissions?: Submission[];
  timestamp: number;
  likes?: number; // For regular posts
  likedByMe?: boolean; // Track if current user liked it
  comments?: Comment[]; // List of comments
  durationDays?: number; // Duration of the challenge in days
  visibility?: 'public' | 'friends'; // Visibility setting
}

export type ViewState = 'feed' | 'search' | 'hub' | 'settings' | 'create' | 'duel';

export interface AIJudgeResult {
  winnerId: string;
  commentary: string;
  scoreA: number;
  scoreB: number;
  reasoning: string;
}

export type NotificationType = 'challenge' | 'comment' | 'like' | 'mention';

export interface Notification {
  id: string;
  type: NotificationType;
  actor: User; // Who performed the action
  message: string;
  targetId?: string; // ID of the challenge/post
  timestamp: number;
  read: boolean;
}