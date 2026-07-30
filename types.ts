export type UserRole = "student" | "admin" | "superadmin";

export interface User {
  id: string;
  username: string;
  email?: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
  completedLessons: string[];
  exp: number;
  level: number;
}

export interface Lesson {
  id: string;
  title: string;
  module: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  shortDesc: string;
  fullContent: string; // Markdown supported
  codeTemplate: string;
  codeLanguage: string;
  expectedOutput?: string;
  points: number;
  quiz: QuizQuestion[];
  videoUrl?: string;
  imageUrl?: string;
  linkUrl?: string;
  linkTitle?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct answer
  explanation: string;
}

export interface UserProgress {
  userId: string;
  lessonId: string;
  completed: boolean;
  codeSubmitted?: string;
  completedAt?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  text: string;
  timestamp: string;
}

export interface ExhibitionItem {
  id: string;
  type: "video" | "picture" | "note";
  title: string;
  url?: string;
  content?: string;
  createdAt: string;
}

