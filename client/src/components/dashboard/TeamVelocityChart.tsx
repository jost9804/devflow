import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

interface Props {
  data: { date: string; count: number }[]
}

export function TeamVelocityChart({ data }: Props) {
  const formatted = data.map(d => ({
    ...d,
    label: format(new Date(d.date + 'T12:00:00'), 'EEE'),
  }))

  return (
    <div className="bg-[#111113] border border-[#2a2a2d] rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-300 mb-4">Weekly Velocity</h3>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={formatted} barSize={24}>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#71717a' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide allowDecimals={false} />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            contentStyle={{ background: '#18181b', border: '1px solid #2a2a2d', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#a1a1aa' }}
            itemStyle={{ color: '#818cf8' }}
          />
          <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Completed" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
