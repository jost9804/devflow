import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, title: true, avatar: true },
  })
  res.json(users)
})

router.get('/:id/stats', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const [total, inProgress, done, assigned] = await Promise.all([
    prisma.task.count({ where: { createdById: id } }),
    prisma.task.count({ where: { assigneeId: id, status: 'IN_PROGRESS' } }),
    prisma.task.count({ where: { assigneeId: id, status: 'DONE' } }),
    prisma.task.count({ where: { assigneeId: id } }),
  ])
  res.json({ total, inProgress, done, assigned })
})

export default router
