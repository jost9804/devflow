import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatDistanceToNow, format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function timeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatDate(date: string) {
  return format(new Date(date), 'MMM d, yyyy')
}

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  MEDIUM: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  HIGH: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/30',
}

export const STATUS_COLORS: Record<string, string> = {
  BACKLOG: 'bg-zinc-500/20 text-zinc-400',
  IN_PROGRESS: 'bg-blue-500/20 text-blue-400',
  IN_REVIEW: 'bg-amber-500/20 text-amber-400',
  DONE: 'bg-green-500/20 text-green-400',
}

export const STATUS_LABELS: Record<string, string> = {
  BACKLOG: 'Backlog',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
}

export const TECH_COLORS: Record<string, string> = {
  REACT: 'bg-cyan-500/20 text-cyan-400',
  ANGULAR: 'bg-red-500/20 text-red-400',
  BOTH: 'bg-purple-500/20 text-purple-400',
  NODE: 'bg-green-500/20 text-green-400',
  GENERAL: 'bg-zinc-500/20 text-zinc-400',
}

