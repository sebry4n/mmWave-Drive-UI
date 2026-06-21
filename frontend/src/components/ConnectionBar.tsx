import { useState } from 'react'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface ConnectionBarProps {
  status: ConnectionStatus
  onConnect: (url: string) => void
  onDisconnect: () => void
}

const STATUS_CONFIG: Record<ConnectionStatus, { label: string; dotClass: string; color: string }> = {
  disconnected: { label: 'Disconnected', dotClass: 'status-dot--disconnected', color: 'var(--status-disconnected)' },
  connecting: { label: 'Connecting…', dotClass: 'status-dot--disconnected', color: 'var(--status-disconnected)' },
  connected: { label: 'Connected', dotClass: 'status-dot--connected', color: 'var(--status-connected)' },
  error: { label: 'Error', dotClass: 'status-dot--error', color: 'var(--status-error)' },
}

export default function ConnectionBar({ status, onConnect, onDisconnect }: ConnectionBarProps) {
  const [url, setUrl] = useState('ws://192.168.1.50:9090')
  const cfg = STATUS_CONFIG[status]
  const isConnected = status === 'connected'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isConnected) {
      onDisconnect()
    } else {
      onConnect(url)
    }
  }

  return (
    <header className="connection-bar">
      <div className="connection-bar__brand">
        <div>
          <div className="connection-bar__logo">mmWave Drive</div>
          <div className="connection-bar__subtitle">Drowsiness Detection System</div>
        </div>
      </div>

      <form className="connection-bar__controls" onSubmit={handleSubmit}>
        <input
          id="ws-url-input"
          type="text"
          className="connection-bar__input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="ws://<ROS2_IP>:9090"
          disabled={isConnected}
        />
        <button
          id="connect-btn"
          type="submit"
          className={`connection-bar__btn ${isConnected ? 'connection-bar__btn--disconnect' : ''}`}
        >
          {isConnected ? 'Disconnect' : status === 'connecting' ? 'Connecting…' : 'Connect'}
        </button>
        <div className="connection-bar__status">
          <span className={`status-dot ${cfg.dotClass}`} />
          <span style={{ color: cfg.color }}>{cfg.label}</span>
        </div>
      </form>
    </header>
  )
}
