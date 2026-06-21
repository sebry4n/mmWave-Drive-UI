import { useMemo } from 'react'

interface InferencePanelProps {
  value: string | null
  lastUpdated: number | null
}

type InferenceLevel = 'alert' | 'warning' | 'drowsy' | 'unknown'

function classifyInference(raw: string | null): InferenceLevel {
  if (!raw) return 'unknown'
  const lower = raw.toLowerCase().trim()
  if (lower === 'alert' || lower === 'awake' || lower === '0' || lower === 'normal') return 'alert'
  if (lower === 'warning' || lower === 'microsleep' || lower === '1') return 'warning'
  if (lower === 'drowsy' || lower === 'sleeping' || lower === '2' || lower === 'sleep') return 'drowsy'
  return 'unknown'
}

const LEVEL_CONFIG: Record<InferenceLevel, { icon: string; label: string; description: string }> = {
  alert: {
    icon: '✅',
    label: 'ALERT',
    description: 'Driver is fully attentive',
  },
  warning: {
    icon: '⚠️',
    label: 'WARNING',
    description: 'Signs of drowsiness detected',
  },
  drowsy: {
    icon: '🚨',
    label: 'DROWSY',
    description: 'Immediate attention required!',
  },
  unknown: {
    icon: '🔍',
    label: 'WAITING',
    description: 'Awaiting detection data…',
  },
}

function formatTimeSince(timestamp: number | null): string {
  if (!timestamp) return 'No data yet'
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 2) return 'Just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ago`
}

export default function InferencePanel({ value, lastUpdated }: InferencePanelProps) {
  const level = useMemo(() => classifyInference(value), [value])
  const config = LEVEL_CONFIG[level]

  return (
    <div className={`inference-panel inference-panel--${level}`}>
      <div className="inference-panel__content">
        <div className="inference-panel__label">Drowsiness Detection</div>
        <div className="inference-panel__icon">{config.icon}</div>
        <div className={`inference-panel__status inference-panel__status--${level}`}>
          {config.label}
        </div>
        <div className="inference-panel__meta">
          {config.description} · Last update: {formatTimeSince(lastUpdated)}
        </div>
      </div>
    </div>
  )
}
