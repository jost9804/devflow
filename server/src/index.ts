import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import authRouter from './routes/auth'
import tasksRouter from './routes/tasks'
import usersRouter from './routes/users'
import notificationsRouter from './routes/notifications'
import dashboardRouter from './routes/dashboard'
import generateRouter from './routes/generate'
import projectsRouter from './routes/projects'

const app = express()
const PORT = process.env.PORT || 4000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL, credentials: true }))
app.use(express.json())

app.use('/api/auth', authRouter)
app.use('/api/tasks', tasksRouter)
app.use('/api/users', usersRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/generate', generateRouter)
app.use('/api/projects', projectsRouter)

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => {
  console.log(`SprintBoard API running on port ${PORT}`)
})
