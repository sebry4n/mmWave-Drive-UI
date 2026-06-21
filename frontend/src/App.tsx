import { useCallback, useEffect, useRef, useState } from 'react'
import ConnectionBar from './components/ConnectionBar'
import InferencePanel from './components/InferencePanel'
import VitalCard from './components/VitalCard'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

const MAX_HISTORY = 60

function pushToHistory(prev: number[], val: number): number[] {
  const next = [...prev, val]
  return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next
}

// Simple rosbridge v2 protocol helpers
function rosbridgeSubscribe(ws: WebSocket, topic: string, type: string) {
  ws.send(JSON.stringify({
    op: 'subscribe',
    id: `sub_${topic}`,
    topic,
    type,
  }))
}

function rosbridgeUnsubscribe(ws: WebSocket, topic: string) {
  ws.send(JSON.stringify({
    op: 'unsubscribe',
    id: `sub_${topic}`,
    topic,
  }))
}

export default function App() {
  const wsRef = useRef<WebSocket | null>(null)
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')

  // Vital signs state
  const [hrTi, setHrTi] = useState<number | null>(null)
  const [brTi, setBrTi] = useState<number | null>(null)
  const [hrSs, setHrSs] = useState<number | null>(null)
  const [brSs, setBrSs] = useState<number | null>(null)

  const [hrTiHistory, setHrTiHistory] = useState<number[]>([])
  const [brTiHistory, setBrTiHistory] = useState<number[]>([])
  const [hrSsHistory, setHrSsHistory] = useState<number[]>([])
  const [brSsHistory, setBrSsHistory] = useState<number[]>([])

  // Inference state
  const [inference, setInference] = useState<string | null>(null)
  const [inferenceUpdated, setInferenceUpdated] = useState<number | null>(null)

  const connect = useCallback((url: string) => {
    if (wsRef.current) {
      wsRef.current.close()
    }

    setStatus('connecting')
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      setStatus('connected')

      // Subscribe to all topics
      rosbridgeSubscribe(ws, '/mmwave_ti/heart_rate', 'std_msgs/Float32')
      rosbridgeSubscribe(ws, '/mmwave_ti/breath_rate', 'std_msgs/Float32')
      rosbridgeSubscribe(ws, '/mmwave_ss', 'geometry_msgs/PointStamped')
      rosbridgeSubscribe(ws, '/detection_inference', 'std_msgs/String')
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.op !== 'publish') return

        const topic = data.topic as string
        const msg = data.msg

        switch (topic) {
          case '/mmwave_ti/heart_rate': {
            const v = parseFloat(msg.data)
            if (!isNaN(v)) {
              setHrTi(v)
              setHrTiHistory(prev => pushToHistory(prev, v))
            }
            break
          }
          case '/mmwave_ti/breath_rate': {
            const v = parseFloat(msg.data)
            if (!isNaN(v)) {
              setBrTi(v)
              setBrTiHistory(prev => pushToHistory(prev, v))
            }
            break
          }
          case '/mmwave_ss': {
            const hr = parseFloat(msg.point?.x)
            const br = parseFloat(msg.point?.y)
            if (!isNaN(hr)) {
              setHrSs(hr)
              setHrSsHistory(prev => pushToHistory(prev, hr))
            }
            if (!isNaN(br)) {
              setBrSs(br)
              setBrSsHistory(prev => pushToHistory(prev, br))
            }
            break
          }
          case '/detection_inference': {
            setInference(msg.data as string)
            setInferenceUpdated(Date.now())
            break
          }
        }
      } catch (e) {
        console.error('Failed to parse rosbridge message:', e)
      }
    }

    ws.onerror = (err) => {
      console.error('WebSocket error:', err)
      setStatus('error')
    }

    ws.onclose = () => {
      setStatus('disconnected')
    }
  }, [])

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      const ws = wsRef.current
      // Unsubscribe before closing
      rosbridgeUnsubscribe(ws, '/mmwave_ti/heart_rate')
      rosbridgeUnsubscribe(ws, '/mmwave_ti/breath_rate')
      rosbridgeUnsubscribe(ws, '/mmwave_ss')
      rosbridgeUnsubscribe(ws, '/detection_inference')
      ws.close()
      wsRef.current = null
    }
    setStatus('disconnected')
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      wsRef.current?.close()
    }
  }, [])

  // Tick "last updated" display
  const [, setTick] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="app">
      <ConnectionBar status={status} onConnect={connect} onDisconnect={disconnect} />

      <InferencePanel value={inference} lastUpdated={inferenceUpdated} />

      <div className="section-label">
        <span className="section-label__icon">❤️</span>
        <span className="section-label__text">Heart Rate Monitoring</span>
      </div>
      <div className="vitals-grid">
        <VitalCard
          title="Heart Rate"
          sensor="TI mmWave Sensor"
          value={hrTi}
          unit="BPM"
          history={hrTiHistory}
          color="#ff4d6a"
          colorSecondary="#ff7a5c"
          type="heart"
        />
        <VitalCard
          title="Heart Rate"
          sensor="SS mmWave Sensor"
          value={hrSs}
          unit="BPM"
          history={hrSsHistory}
          color="#ff6b8a"
          colorSecondary="#ff9a6c"
          type="heart"
        />
      </div>

      <div className="section-label">
        <span className="section-label__icon">🫁</span>
        <span className="section-label__text">Breath Rate Monitoring</span>
      </div>
      <div className="vitals-grid">
        <VitalCard
          title="Breath Rate"
          sensor="TI mmWave Sensor"
          value={brTi}
          unit="BPM"
          history={brTiHistory}
          color="#00d4ff"
          colorSecondary="#00f0b5"
          type="breath"
        />
        <VitalCard
          title="Breath Rate"
          sensor="SS mmWave Sensor"
          value={brSs}
          unit="BPM"
          history={brSsHistory}
          color="#22d3ee"
          colorSecondary="#34d399"
          type="breath"
        />
      </div>

      <footer className="footer">
        mmWave Drive · Drowsiness Detection System · Connected via rosbridge
      </footer>
    </div>
  )
}
