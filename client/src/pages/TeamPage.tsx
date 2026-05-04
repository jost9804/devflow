import { useQuery } from '@tanstack/react-query'
import { CheckSquare, Clock, Layers, User as UserIcon } from 'lucide-react'
import api from '@/lib/api'
import type { User } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'

interface UserStats {
  total: number
  inProgress: number
  done: number
  assigned: number
}

function TeamMemberCard({ user }: { user: User }) {
  const { data: stats } = useQuery<UserStats>({
    queryKey: ['user-stats', user.id],
    queryFn: async () => (await api.get(`/api/users/${user.id}/stats`)).data,
  })

  return (
    <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-2xl font-bold">
          {user.name[0]}
        </div>
        <div>
          <h3 className="text-base font-semibold text-zinc-100">{user.name}</h3>
          <p className="text-sm text-zinc-400">{user.title}</p>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
            user.role === 'ADMIN' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-zinc-700/60 text-zinc-400'
          }`}>
            {user.role}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Assigned', value: stats?.assigned, icon: UserIcon, color: 'text-indigo-400' },
          { label: 'In Progress', value: stats?.inProgress, icon: Clock, color: 'text-blue-400' },
          { label: 'Completed', value: stats?.done, icon: CheckSquare, color: 'text-green-400' },
          { label: 'Created', value: stats?.total, icon: Layers, color: 'text-zinc-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#1a1a1d] rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className={`w-3 h-3 ${color}`} />
              <span className="text-[10px] text-zinc-500">{label}</span>
            </div>
            {value === undefined ? (
              <Skeleton className="h-6 w-8 bg-[#2a2a2d]" />
            ) : (
              <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
            )}
          </div>
        ))}
      </div>

      {/* Contact */}
      <div className="mt-4 pt-4 border-t border-[#2a2a2d]">
        <p className="text-xs text-zinc-500">{user.email}</p>
      </div>
    </div>
  )
}

export function TeamPage() {
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/api/users')).data,
  })

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-zinc-100">Team</h2>
        <p className="text-sm text-zinc-500 mt-1">{users.length} members · SprintBoard</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
          {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64 bg-[#1a1a1d] rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
          {users.map(u => <TeamMemberCard key={u.id} user={u} />)}
        </div>
      )}
    </div>
  )
}
