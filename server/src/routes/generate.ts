import { Router, Response } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'
import { generateTasks } from '../lib/gemini'
import { prisma } from '../lib/prisma'

const router = Router()

router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { technology, difficulty, category, context, projectId } = req.body

  if (!technology || !difficulty || !category || !projectId) {
    res.status(400).json({ error: 'technology, difficulty, category y projectId son requeridos' })
    return
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado' })
    return
  }

  const existingTasks = await prisma.task.findMany({
    where: { projectId },
    select: { title: true, status: true },
    orderBy: { createdAt: 'asc' },
  })

  try {
    const tasks = await generateTasks({
      technology,
      difficulty,
      category,
      context,
      project: {
        name: project.name,
        description: project.description,
        techStack: project.techStack,
      },
      existingTasks,
    })
    res.json(tasks)
  } catch (err: any) {
    console.error('Gemini error:', err.message)
    if (err.message.includes('GEMINI_API_KEY')) {
      res.status(503).json({ error: 'Servicio de IA no configurado. Agrega GEMINI_API_KEY en .env' })
    } else {
      res.status(500).json({ error: 'Error al generar las tareas. Intenta de nuevo.' })
    }
  }
})

export default router
