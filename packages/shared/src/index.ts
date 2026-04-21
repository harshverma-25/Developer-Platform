// ========================
// Shared Types — Developer Platform
// ========================

// --- User ---
export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'developer' | 'admin';
  avatar?: string;
  googleId?: string;
  createdAt: string;
}

// --- Resume Post ---
export interface IResumePost {
  _id: string;
  user: IUser;
  pdfUrl: string;
  caption?: string;
  atsScore?: number;
  aiFeedback?: string;
  aiKeywords?: string[];
  aiIssues?: string[];
  likes: string[];       // array of userIds
  upvotes: string[];     // array of userIds
  comments: IComment[];
  createdAt: string;
}

// --- Comment ---
export interface IComment {
  _id: string;
  user: IUser;
  text: string;
  createdAt: string;
}

// --- Interview ---
export interface IInterview {
  _id: string;
  title: string;
  description?: string;
  interviewer: IUser;
  time: string;
  duration: number;      // minutes
  maxStudents: number;
  applicants: IApplicant[];
  status: 'upcoming' | 'live' | 'completed';
  livekitRoom?: string;
  createdAt: string;
}

// --- Interview Applicant ---
export interface IApplicant {
  user: IUser;
  resumeUrl: string;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: string;
}

// --- API Response wrapper ---
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// --- Pagination ---
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// --- Auth ---
export interface AuthPayload {
  userId: string;
  email: string;
  role: IUser['role'];
}

export interface LoginResponse {
  token: string;
  user: IUser;
}
