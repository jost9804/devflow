import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Sparkles, Loader2, Check, RefreshCw, Layers, ChevronRight } from 'lucide-react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import api from '@/lib/api'
import type { GenerateTaskInput, GeneratedTask, User, Project } from '@/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { PriorityBadge } from '@/components/tasks/PriorityBadge'

const TECH_OPTIONS = ['REACT', 'ANGULAR'] as const
const DIFFICULTY_OPTIONS = [
  { value: 'junior', label: 'Junior', desc: '2-4 h' },
  { value: 'mid', label: 'Mid', desc: '4-8 h' },
  { value: 'senior', label: 'Senior', desc: '8-16 h' },
] as const
const CATEGORY_OPTIONS = [
  { value: 'component', label: 'Componente' },
  { value: 'page', label: 'Página' },
  { value: 'feature', label: 'Feature' },
  { value: 'optimization', label: 'Optimización' },
  { value: 'testing', label: 'Testing' },
] as const

export function GeneratePage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [searchParams] = useSearchParams()
  const preselectedProjectId = searchParams.get('projectId') ?? ''

  const [selectedProjectId, setSelectedProjectId] = useState(preselectedProjectId)
  const [form, setForm] = useState<Omit<GenerateTaskInput, 'projectId'>>({
    technology: 'REACT',
    difficulty: 'mid',
    category: 'component',
    context: '',
  })
  const [generated, setGenerated] = useState<GeneratedTask[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [assigneeId, setAssigneeId] = useState('')

  const { data: projects = [], isLoading: projectsLoading } = useQuery<(Project & { _count: { tasks: number } })[]>({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/api/projects')).data,
  })

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/api/users')).data,
  })

  const selectedProject = projects.find(p => p.id === selectedProjectId)

  const generate = useMutation({
    mutationFn: () => api.post('/api/generate', { ...form, projectId: selectedProjectId }),
    onSuccess: ({ data }) => {
      setGenerated(data)
      setSelected(null)
    },
  })

  const saveTask = useMutation({
    mutationFn: (task: GeneratedTask) =>
      api.post('/api/tasks', {
        ...task,
        isAIGenerated: true,
        projectId: selectedProjectId,
        assigneeId: assigneeId || undefined,
        status: 'BACKLOG',
      }),
    onSuccess: ({ data }) => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      navigate(`/tasks/${data.id}`)
    },
  })

  if (!projectsLoading && projects.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Layers className="w-12 h-12 text-zinc-600 mb-4" />
        <h2 className="text-base font-semibold text-zinc-300 mb-1">Sin proyectos creados</h2>
        <p className="text-sm text-zinc-500 mb-4">Primero crea un proyecto para poder generar tareas asociadas a él.</p>
        <Link to="/projects">
          <Button className="bg-indigo-500 hover:bg-indigo-600 text-white gap-2">
            <Layers className="w-4 h-4" />
            Ir a Proyectos
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-zinc-100">Generar tareas con IA</h2>
        <p className="text-sm text-zinc-500 mt-1">Gemini genera 3 tickets realistas en orden lógico de desarrollo. Elige el mejor.</p>
      </div>

      {/* Project selector */}
      <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-4 mb-5">
        <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2.5">
          Proyecto *
        </label>
        {projectsLoading ? (
          <div className="h-9 bg-[#1a1a1d] animate-pulse rounded-md" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {projects.map(p => (
              <button
                key={p.id}
                onClick={() => { setSelectedProjectId(p.id); setGenerated([]); setSelected(null) }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all border ${
                  selectedProjectId === p.id
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                    : 'border-[#2a2a2d] bg-[#1a1a1d] text-zinc-400 hover:text-zinc-200 hover:border-[#3a3a3d]'
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                <span className="font-medium">{p.name}</span>
                <span className="text-[10px] text-zinc-500">{p._count.tasks} tareas</span>
                {selectedProjectId === p.id && <Check className="w-3.5 h-3.5 text-indigo-400" />}
              </button>
            ))}
            <Link
              to="/projects"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-dashed border-[#2a2a2d] text-zinc-600 hover:text-zinc-400 hover:border-[#3a3a3d] transition-colors"
            >
              Nuevo proyecto
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
        {selectedProject && (
          <p className="mt-2 text-xs text-zinc-500">
            {selectedProject.description && <span className="text-zinc-400">{selectedProject.description} · </span>}
            {selectedProject.techStack && <span>{selectedProject.techStack}</span>}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5 space-y-5 h-fit">
          <div>
            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2">Tecnología</label>
            <div className="flex gap-2">
              {TECH_OPTIONS.map(t => (
                <button
                  key={t}
                  onClick={() => setForm(f => ({ ...f, technology: t }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    form.technology === t
                      ? t === 'REACT' ? 'bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/30' : 'bg-red-500/20 text-red-400 ring-1 ring-red-500/30'
                      : 'bg-[#1a1a1d] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2">Dificultad</label>
            <div className="space-y-1.5">
              {DIFFICULTY_OPTIONS.map(d => (
                <button
                  key={d.value}
                  onClick={() => setForm(f => ({ ...f, difficulty: d.value }))}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    form.difficulty === d.value
                      ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30'
                      : 'bg-[#1a1a1d] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className="font-medium">{d.label}</span>
                  <span className="text-[11px] text-zinc-500">{d.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2">Categoría</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_OPTIONS.map(c => (
                <button
                  key={c.value}
                  onClick={() => setForm(f => ({ ...f, category: c.value }))}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    form.category === c.value
                      ? 'bg-indigo-500/20 text-indigo-400 ring-1 ring-indigo-500/30'
                      : 'bg-[#1a1a1d] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2">Contexto adicional (opcional)</label>
            <Textarea
              value={form.context}
              onChange={e => setForm(f => ({ ...f, context: e.target.value }))}
              placeholder="Ej. 'Panel de inventario con filtros por categoría y exportación a CSV'"
              className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 text-sm resize-none h-20"
            />
          </div>

          <div>
            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide block mb-2">Asignar a</label>
            <select
              value={assigneeId}
              onChange={e => setAssigneeId(e.target.value)}
              className="w-full bg-[#1a1a1d] border border-[#2a2a2d] rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
            >
              <option value="">Sin asignar</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>

          <Button
            onClick={() => generate.mutate()}
            disabled={generate.isPending || !selectedProjectId}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white gap-2 disabled:opacity-40"
          >
            {generate.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Gemini pensando...</>
            ) : (
              <><Sparkles className="w-4 h-4" />Generar 3 tareas</>
            )}
          </Button>
          {!selectedProjectId && (
            <p className="text-[11px] text-zinc-600 text-center -mt-3">Selecciona un proyecto primero</p>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-4">
          {generated.length === 0 && !generate.isPending && (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-600 border border-dashed border-[#2a2a2d] rounded-xl">
              <Sparkles className="w-8 h-8 mb-3" />
              <p className="text-sm">
                {selectedProjectId ? 'Configura las opciones y haz clic en Generar' : 'Selecciona un proyecto para comenzar'}
              </p>
            </div>
          )}

          {generate.isPending && (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
              <Loader2 className="w-8 h-8 animate-spin mb-3 text-indigo-400" />
              <p className="text-sm">Generando 3 opciones de tarea...</p>
              {selectedProject && (
                <p className="text-xs text-zinc-600 mt-1">Proyecto: {selectedProject.name}</p>
              )}
            </div>
          )}

          {generated.map((task, i) => (
            <div
              key={i}
              onClick={() => setSelected(i)}
              className={`bg-[#111113] border rounded-xl p-5 cursor-pointer transition-all ${
                selected === i
                  ? 'border-indigo-500/60 ring-1 ring-indigo-500/30'
                  : 'border-[#2a2a2d] hover:border-[#3a3a3d]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-sm font-semibold text-zinc-200 leading-snug">{task.title}</h3>
                <div className="flex items-center gap-1.5 shrink-0">
                  <PriorityBadge priority={task.priority} />
                  <span className="text-[10px] text-zinc-500 bg-zinc-700/50 px-1.5 py-0.5 rounded">{task.estimatedHours}h</span>
                  {selected === i && <Check className="w-4 h-4 text-indigo-400" />}
                </div>
              </div>
              <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">{task.description}</p>
              {selected === i && (
                <div className="mt-4 pt-4 border-t border-[#2a2a2d]">
                  <p className="text-[10px] text-zinc-500 font-semibold uppercase mb-2">Criterios de aceptación</p>
                  <p className="text-xs text-zinc-400 whitespace-pre-line">{task.acceptanceCriteria}</p>
                  {task.technicalNotes && (
                    <>
                      <p className="text-[10px] text-zinc-500 font-semibold uppercase mt-3 mb-1">Notas técnicas</p>
                      <p className="text-xs text-zinc-400">{task.technicalNotes}</p>
                    </>
                  )}
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={e => { e.stopPropagation(); saveTask.mutate(task) }}
                      disabled={saveTask.isPending}
                      size="sm"
                      className="bg-indigo-500 hover:bg-indigo-600 text-white gap-1.5"
                    >
                      {saveTask.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      Usar esta tarea
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={e => { e.stopPropagation(); generate.mutate() }}
                      disabled={generate.isPending}
                      className="text-zinc-400 hover:text-zinc-200 gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Regenerar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
