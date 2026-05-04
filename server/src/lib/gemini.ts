import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

const MODELS = [
  'gemini-2.5-flash-preview-04-17',
  'gemini-2.5-flash',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash',
]

export interface GenerateInput {
  technology: 'REACT' | 'ANGULAR'
  difficulty: 'junior' | 'mid' | 'senior'
  category: 'component' | 'page' | 'feature' | 'optimization' | 'testing'
  context?: string
  project: {
    name: string
    description?: string | null
    techStack?: string | null
  }
  existingTasks: {
    title: string
    status: string
  }[]
}

function buildPrompt(input: GenerateInput): string {
  const techContext = {
    REACT: 'React 18 con TypeScript, hooks modernos (useState, useEffect, useCallback, useMemo), Context API o Zustand, TanStack Query para server state, y Tailwind CSS',
    ANGULAR: 'Angular 17+ con TypeScript, standalone components, signals, RxJS, Angular Material o PrimeNG, y arquitectura modular',
  }

  const difficultyMap = {
    junior: 'tarea de 2-4 horas, bien definida, sin ambigüedad, ideal para desarrollador junior',
    mid: 'tarea de 4-8 horas, requiere conocimiento intermedio, puede involucrar múltiples archivos',
    senior: 'tarea de 8-16 horas, requiere decisiones de arquitectura o patrones avanzados',
  }

  const categoryContext = {
    component: 'construcción de un componente reutilizable (UI component, formulario, tabla, modal, card, etc.)',
    page: 'implementación de una página o vista completa con sus subcomponentes',
    feature: 'funcionalidad completa de extremo a extremo incluyendo integración con API o estado global',
    optimization: 'mejora de rendimiento, accesibilidad, SEO o calidad del código',
    testing: 'escritura de pruebas unitarias o de integración para código existente',
  }

  const existingDone = input.existingTasks.filter(t => t.status === 'DONE')
  const existingInProgress = input.existingTasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW')
  const existingBacklog = input.existingTasks.filter(t => t.status === 'BACKLOG')

  const existingContext = input.existingTasks.length > 0 ? `
ESTADO ACTUAL DEL PROYECTO:
${existingDone.length > 0 ? `Tareas completadas:\n${existingDone.map(t => `  - ${t.title}`).join('\n')}` : ''}
${existingInProgress.length > 0 ? `En progreso:\n${existingInProgress.map(t => `  - ${t.title}`).join('\n')}` : ''}
${existingBacklog.length > 0 ? `Pendientes:\n${existingBacklog.map(t => `  - ${t.title}`).join('\n')}` : ''}

INSTRUCCIÓN CLAVE: Las nuevas tareas deben ser el SIGUIENTE PASO LÓGICO en el desarrollo. No repitas lo que ya existe. Sigue una línea de desarrollo coherente y progresiva.` : 'Este es un proyecto nuevo. Genera las primeras tareas fundamentales para iniciarlo.'

  return `Eres un Tech Lead senior en una empresa de software. Genera 3 tickets de tareas DISTINTOS, REALISTAS y en ESPAÑOL para el siguiente proyecto.

PROYECTO: ${input.project.name}
${input.project.description ? `DESCRIPCIÓN: ${input.project.description}` : ''}
${input.project.techStack ? `STACK TECNOLÓGICO: ${input.project.techStack}` : ''}
TECNOLOGÍA PRINCIPAL: ${techContext[input.technology]}
DIFICULTAD: ${difficultyMap[input.difficulty]}
CATEGORÍA: ${categoryContext[input.category]}
${input.context ? `CONTEXTO ADICIONAL: ${input.context}` : ''}
${existingContext}

REGLAS:
- Todo el contenido en español (nombres de librerías y términos técnicos estándar pueden ir en inglés)
- El título DEBE incluir el nombre del proyecto: "[${input.project.name}]" al inicio
- Las 3 tareas deben ser diferentes entre sí pero todas relacionadas al proyecto
- Deben seguir un orden lógico de desarrollo

Responde ÚNICAMENTE con un array JSON válido con exactamente 3 objetos, sin markdown, sin texto adicional:
[
  {
    "title": "[${input.project.name}] título descriptivo en español, máximo 80 caracteres en total",
    "description": "descripción técnica en español de 3-4 párrafos: qué construir, por qué es necesario para ${input.project.name}, contexto técnico",
    "acceptanceCriteria": "criterios numerados del 1 al 5 en español. Formato: 1. criterio\\n2. criterio\\n3. criterio",
    "technicalNotes": "notas técnicas en español: librerías sugeridas, patrones a aplicar, consideraciones importantes",
    "estimatedHours": 4,
    "storyPoints": 3,
    "priority": "MEDIUM",
    "technology": "${input.technology}"
  }
]

Valores válidos para priority: LOW, MEDIUM, HIGH, CRITICAL
Valores válidos para storyPoints: 1, 2, 3, 5, 8, 13`
}

async function runGeneration(prompt: string) {
  let lastError: Error | null = null
  for (const modelName of MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName })
      const result = await model.generateContent(prompt)
      const text = result.response.text().trim()
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
      const parsed = JSON.parse(cleaned)
      console.log(`Generated with model: ${modelName}`)
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch (err: any) {
      console.error(`Model ${modelName} failed:`, err.message?.slice(0, 120))
      lastError = err
      if (!err.message?.includes('429') && !err.message?.includes('quota') && !err.message?.includes('404')) {
        throw err
      }
    }
  }
  throw lastError || new Error('All models failed')
}

export async function generateTasks(input: GenerateInput) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured')
  }
  return runGeneration(buildPrompt(input))
}
