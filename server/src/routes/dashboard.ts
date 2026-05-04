import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  const [total, inProgress, inReview, done, recentTasks] = await Promise.all([
    prisma.task.count(),
    prisma.task.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { status: 'IN_REVIEW' } }),
    prisma.task.count({ where: { status: 'DONE' } }),
    prisma.task.findMany({
      take: 8,
      orderBy: { updatedAt: 'desc' },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        createdBy: { select: { id: true, name: true } },
      },
    }),
  ])

  // Weekly velocity: tasks completed per day last 7 days
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const completedRecently = await prisma.task.findMany({
    where: { status: 'DONE', updatedAt: { gte: sevenDaysAgo } },
    select: { updatedAt: true },
  })

  const velocityMap: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    velocityMap[key] = 0
  }
  completedRecently.forEach(t => {
    const key = t.updatedAt.toISOString().slice(0, 10)
    if (key in velocityMap) velocityMap[key]++
  })

  const velocity = Object.entries(velocityMap).map(([date, count]) => ({ date, count }))

  res.json({ total, inProgress, inReview, done, recentTasks, velocity })
})

export default router
