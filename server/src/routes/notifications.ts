import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user!.id },
    include: { task: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
  res.json(notifications)
})

router.patch('/:id/read', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  await prisma.notification.update({
    where: { id },
    data: { read: true },
  })
  res.json({ ok: true })
})

router.patch('/read-all', requireAuth, async (req: AuthRequest, res: Response) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.id, read: false },
    data: { read: true },
  })
  res.json({ ok: true })
})

export default router
