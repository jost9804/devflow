import { cn, PRIORITY_COLORS } from '@/lib/utils'
import type { Priority } from '@/types'

interface Props {
  priority: Priority
  size?: 'sm' | 'md'
}

export function PriorityBadge({ priority, size = 'sm' }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border font-medium',
        size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1',
        PRIORITY_COLORS[priority]
      )}
    >
      <span className="w-1 h-1 rounded-full bg-current" />
      {priority}
    </span>
  )
}
