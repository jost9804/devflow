export type Role = 'ADMIN' | 'SENIOR' | 'JUNIOR'
export type TaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type Technology = 'REACT' | 'ANGULAR' | 'BOTH' | 'NODE' | 'GENERAL'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  title: string
  avatar?: string
}

export interface Project {
  id: string
  name: string
  description?: string
  techStack?: string
  githubRepo?: string
  color: string
  createdAt: string
  _count?: { tasks: number }
  tasks?: Task[]
}

export interface GitHubCommit {
  sha: string
  message: string
  author: string
  date: string
  url: string
}

export interface Comment {
  id: string
  content: string
  taskId: string
  authorId: string
  author?: Pick<User, 'id' | 'name' | 'role' | 'avatar'>
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  acceptanceCriteria: string
  technicalNotes?: string
  status: TaskStatus
  priority: Priority
  technology: Technology
  estimatedHours: number
  storyPoints: number
  isAIGenerated: boolean
  projectId: string
  project?: Project
  assigneeId?: string
  assignee?: User
  createdById: string
  createdBy?: User
  comments?: Comment[]
  createdAt: string
  updatedAt: string
  dueDate?: string
}

export interface Notification {
  id: string
  type: string
  message: string
  read: boolean
  taskId?: string
  task?: { id: string; title: string }
  userId: string
  createdAt: string
}

export interface DashboardData {
  total: number
  inProgress: number
  inReview: number
  done: number
  recentTasks: Task[]
  velocity: { date: string; count: number }[]
}

export interface GenerateTaskInput {
  technology: 'REACT' | 'ANGULAR'
  difficulty: 'junior' | 'mid' | 'senior'
  category: 'component' | 'page' | 'feature' | 'optimization' | 'testing'
  context?: string
  projectId: string
}

export interface GeneratedTask {
  title: string
  description: string
  acceptanceCriteria: string
  technicalNotes?: string
  estimatedHours: number
  storyPoints: number
  priority: Priority
  technology: Technology
}
