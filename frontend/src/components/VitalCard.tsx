import { useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  YAxis,
  CartesianGrid,
} from 'recharts'

interface VitalCardProps {
  title: string
  sensor: string
  value: number | null
  unit: string
  history: number[]
  color: string
  colorSecondary: string
  type: 'heart' | 'breath'
}

export default function VitalCard({
  title,
  sensor,
  value,
  unit,
  history,
  color,
  colorSecondary,
  type,
}: VitalCardProps) {
  const chartData = useMemo(
    () => history.map((v, i) => ({ index: i, value: v })),
    [history],
  )

  const gradientId = `gradient-${type}-${sensor}`.replace(/[^a-zA-Z0-9]/g, '')

  return (
    <div className={`vital-card vital-card--${type}-glow`}>
      {/* Colored accent strip */}
      <div className={`vital-card__accent vital-card__accent--${type}`} />

      {/* Header: title + value */}
      <div className="vital-card__header">
        <div className="vital-card__title-group">
          <div className="vital-card__title">{title}</div>
          <div className="vital-card__sensor">{sensor}</div>
        </div>
        <div className="vital-card__value-group">
          <div className={`vital-card__value vital-card__value--${type}`}>
            {value !== null ? value.toFixed(1) : '—'}
          </div>
          <div className="vital-card__unit">{unit}</div>
        </div>
      </div>

      {/* Real-time chart */}
      <div className="vital-card__chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <YAxis
              hide={false}
              domain={['auto', 'auto']}
              tick={{ fontSize: 10, fill: '#55556a' }}
              axisLine={false}
              tickLine={false}
              width={30}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              animationDuration={300}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
