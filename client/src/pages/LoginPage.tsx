import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import api from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/api/auth/login', { email, password })
      setAuth(data.user, data.token)
      navigate('/')
    } catch {
      setError('Invalid credentials. Try jose@sprintboard.io / admin123')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0b] px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-100">SprintBoard</h1>
          <p className="text-sm text-zinc-500 mt-1">Sign in to your workspace</p>
        </div>

        {/* Card */}
        <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Email</label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-indigo-500/40 h-9"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-400">Password</label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-[#1a1a1d] border-[#2a2a2d] text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-indigo-500/40 h-9"
                required
              />
            </div>
            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">{error}</p>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white h-9"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-[#2a2a2d] space-y-1">
            <p className="text-[11px] text-zinc-600 font-medium uppercase tracking-wide mb-2">Demo accounts</p>
            <button
              type="button"
              onClick={() => { setEmail('jose@sprintboard.io'); setPassword('admin123') }}
              className="w-full text-left px-3 py-2 rounded-md bg-[#1a1a1d] hover:bg-[#222225] transition-colors"
            >
              <p className="text-xs text-zinc-300">Jose Sierra <span className="text-indigo-400 text-[10px]">ADMIN</span></p>
              <p className="text-[10px] text-zinc-500">jose@sprintboard.io</p>
            </button>
            <button
              type="button"
              onClick={() => { setEmail('santiago@sprintboard.io'); setPassword('dev123') }}
              className="w-full text-left px-3 py-2 rounded-md bg-[#1a1a1d] hover:bg-[#222225] transition-colors"
            >
              <p className="text-xs text-zinc-300">Santiago <span className="text-zinc-400 text-[10px]">JUNIOR</span></p>
              <p className="text-[10px] text-zinc-500">santiago@sprintboard.io</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
