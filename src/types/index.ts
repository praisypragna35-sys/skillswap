export type Role = "learner" | "tutor" | "swapper"

export type AuthStatus = "pending" | "verified" | "rejected"

export interface Certification {
  id: string
  title: string
  issuer: string
  fileUrl: string
}

export interface Skill {
  id: string
  name: string
  category: string
  certifications: Certification[]
  demoVideoUrl: string
  githubLinks: string[]
  pastWorkLinks: string[]
  authStatus: AuthStatus
}

export function emptySkill(name: string): Skill {
  return {
    id: "",
    name,
    category: "",
    certifications: [],
    demoVideoUrl: "",
    githubLinks: [],
    pastWorkLinks: [],
    authStatus: "pending",
  }
}

export function isSkillVerified(s: Skill): boolean {
  return s.authStatus === "verified"
}

export interface Review {
  id: string
  fromUserId: string
  fromUserName: string
  rating: number
  comment: string
  createdAt: string
}

export interface User {
  id: string
  email: string
  password: string
  name: string
  bio: string
  role: Role
  avatar: string
  skills: Skill[]
  skillsWanted: Skill[]
  rating: number
  reviewCount: number
  reviews: Review[]
  creditPoints: number
  createdAt: string
}

export interface ConnectionRequest {
  id: string
  fromUserId: string
  toUserId: string
  message: string
  status: "pending" | "accepted" | "declined"
  createdAt: string
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  text: string
  createdAt: string
}

export interface Conversation {
  id: string
  participants: string[]
  lastMessage: string
  lastMessageAt: string
}

export interface Session {
  id: string
  tutorId: string
  learnerId: string
  status: "scheduled" | "completed" | "cancelled"
  completedAt?: string
  pointsAwarded: number
}

export interface Notification {
  id: string
  userId: string
  type: "request" | "accept" | "message" | "session" | "review"
  message: string
  read: boolean
  link: string
  createdAt: string
}

export interface Resource {
  id: string
  userId: string
  title: string
  type: "link" | "video" | "pdf" | "note"
  url: string
  description: string
  createdAt: string
}
