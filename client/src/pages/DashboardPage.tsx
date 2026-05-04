import { useQuery } from '@tanstack/react-query'
import { CheckSquare, Clock, Eye, Layers } from 'lucide-react'
import api from '@/lib/api'
import type { DashboardData } from '@/types'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { TeamVelocityChart } from '@/components/dashboard/TeamVelocityChart'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { Skeleton } from '@/components/ui/skeleton'

export function DashboardPage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/api/dashboard')
      return data
    },
  })

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 bg-[#1a1a1d] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-48 bg-[#1a1a1d] rounded-xl" />
          <Skeleton className="h-48 bg-[#1a1a1d] rounded-xl lg:col-span-2" />
        </div>
      </div>
    )
  }

  if (!data) return null

  const metrics = [
    {
      title: 'Total Tasks',
      value: data.total,
      icon: Layers,
      color: 'bg-indigo-500/20 text-indigo-400',
      description: 'All tasks in the project',
    },
    {
      title: 'In Progress',
      value: data.inProgress,
      icon: Clock,
      color: 'bg-blue-500/20 text-blue-400',
      description: 'Currently being worked on',
    },
    {
      title: 'In Review',
      value: data.inReview,
      icon: Eye,
      color: 'bg-amber-500/20 text-amber-400',
      description: 'Awaiting review',
    },
    {
      title: 'Completed',
      value: data.done,
      icon: CheckSquare,
      color: 'bg-green-500/20 text-green-400',
      description: 'Tasks done this sprint',
    },
  ]

  return (
    <div className="p-6 space-y-5">
      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(m => (
          <MetricCard key={m.title} {...m} />
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TeamVelocityChart data={data.velocity} />
        <div className="lg:col-span-2">
          <RecentActivity tasks={data.recentTasks} />
        </div>
      </div>
    </div>
  )
}
