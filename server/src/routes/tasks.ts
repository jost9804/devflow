import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true, role: true, title: true, avatar: true } },
  createdBy: { select: { id: true, name: true, email: true, role: true, title: true } },
  project: true,
  comments: {
    include: { author: { select: { id: true, name: true, role: true, avatar: true } } },
    orderBy: { createdAt: 'asc' as const },
  },
}

router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { status, assigneeId, technology, priority, search } = req.query as Record<string, string>
  const where: any = {}
  if (status) where.status = status
  if (assigneeId) where.assigneeId = assigneeId
  if (technology) where.technology = technology
  if (priority) where.priority = priority
  if (search) where.title = { contains: search }

  const tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: { createdAt: 'desc' },
  })
  res.json(tasks)
})

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { title, description, acceptanceCriteria, technicalNotes, status, priority, technology,
    estimatedHours, storyPoints, isAIGenerated, projectId, assigneeId, dueDate } = req.body

  if (!title || !description || !acceptanceCriteria || !projectId) {
    res.status(400).json({ error: 'Missing required fields' })
    return
  }

  const task = await prisma.task.create({
    data: {
      title, description, acceptanceCriteria,
      technicalNotes: technicalNotes || null,
      status: status || 'BACKLOG',
      priority: priority || 'MEDIUM',
      technology: technology || 'REACT',
      estimatedHours: estimatedHours || 4,
      storyPoints: storyPoints || 3,
      isAIGenerated: isAIGenerated || false,
      projectId,
      assigneeId: assigneeId || null,
      createdById: req.user!.id,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
    include: taskInclude,
  })

  if (assigneeId && assigneeId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        type: 'TASK_ASSIGNED',
        message: `You were assigned to: ${title}`,
        taskId: task.id,
        userId: assigneeId,
      },
    })
  }

  res.status(201).json(task)
})

router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const task = await prisma.task.findUnique({
    where: { id },
    include: taskInclude,
  })
  if (!task) {
    res.status(404).json({ error: 'Task not found' })
    return
  }
  res.json(task)
})

router.patch('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const { title, description, acceptanceCriteria, technicalNotes, status,
    priority, technology, estimatedHours, storyPoints, assigneeId, dueDate } = req.body

  const existing = await prisma.task.findUnique({ where: { id } })
  if (!existing) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(acceptanceCriteria !== undefined && { acceptanceCriteria }),
      ...(technicalNotes !== undefined && { technicalNotes }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(technology !== undefined && { technology }),
      ...(estimatedHours !== undefined && { estimatedHours }),
      ...(storyPoints !== undefined && { storyPoints }),
      ...(assigneeId !== undefined && { assigneeId: assigneeId || null }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
    },
    include: taskInclude,
  })

  if (assigneeId && assigneeId !== existing.assigneeId && assigneeId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        type: 'TASK_ASSIGNED',
        message: `You were assigned to: ${task.title}`,
        taskId: task.id,
        userId: assigneeId,
      },
    })
  }

  res.json(task)
})

router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  await prisma.task.delete({ where: { id } })
  res.status(204).send()
})

router.post('/:id/comments', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const { content } = req.body
  if (!content?.trim()) {
    res.status(400).json({ error: 'Comment content required' })
    return
  }
  const comment = await prisma.comment.create({
    data: { content, taskId: id, authorId: req.user!.id },
    include: { author: { select: { id: true, name: true, role: true, avatar: true } } },
  })
  res.status(201).json(comment)
})

export default router
