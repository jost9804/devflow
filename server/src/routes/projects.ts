import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.get('/', requireAuth, async (_req: AuthRequest, res: Response) => {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { tasks: true } },
      tasks: {
        where: { status: 'DONE' },
        orderBy: { updatedAt: 'desc' },
        take: 1,
        select: { id: true, title: true, updatedAt: true },
      },
    },
  })
  res.json(projects)
})

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { name, description, techStack, githubRepo, color } = req.body
  if (!name?.trim()) {
    res.status(400).json({ error: 'El nombre del proyecto es requerido' })
    return
  }
  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      techStack: techStack?.trim() || null,
      githubRepo: githubRepo?.trim() || null,
      color: color || '#6366f1',
    },
  })
  res.status(201).json(project)
})

router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      tasks: {
        orderBy: { createdAt: 'asc' },
        include: {
          assignee: { select: { id: true, name: true, avatar: true } },
        },
      },
    },
  })
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado' })
    return
  }
  res.json(project)
})

router.patch('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  const { name, description, techStack, githubRepo, color } = req.body
  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(techStack !== undefined && { techStack }),
      ...(githubRepo !== undefined && { githubRepo }),
      ...(color !== undefined && { color }),
    },
  })
  res.json(project)
})

router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string
  await prisma.project.delete({ where: { id } })
  res.status(204).send()
})

// Últimas tareas completadas del proyecto con commits de GitHub
router.get('/:id/activity', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string

  const project = await prisma.project.findUnique({
    where: { id },
    select: { githubRepo: true, name: true },
  })
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado' })
    return
  }

  const doneTasks = await prisma.task.findMany({
    where: { projectId: id, status: 'DONE' },
    orderBy: { updatedAt: 'desc' },
    take: 5,
    select: { id: true, title: true, technology: true, updatedAt: true, assignee: { select: { name: true } } },
  })

  let commits: any[] = []
  if (project.githubRepo) {
    try {
      const match = project.githubRepo.match(/github\.com\/([^/]+\/[^/]+?)(?:\.git)?$/)
      if (match) {
        const repoPath = match[1]
        const response = await fetch(
          `https://api.github.com/repos/${repoPath}/commits?per_page=5`,
          { headers: { 'User-Agent': 'SprintBoard-App', Accept: 'application/vnd.github.v3+json' } }
        )
        if (response.ok) {
          const data = await response.json() as any[]
          commits = data.map((c: any) => ({
            sha: c.sha.slice(0, 7),
            message: c.commit.message.split('\n')[0],
            author: c.commit.author.name,
            date: c.commit.author.date,
            url: c.html_url,
          }))
        }
      }
    } catch {
      // Si falla GitHub API, continúa sin commits
    }
  }

  res.json({ doneTasks, commits })
})

export default router
