import React, { useEffect, useState } from 'react'

export default function App() {
  const [time, setTime] = useState('')
  const [dateStr, setDateStr] = useState('')
  const [chat, setChat] = useState([])
  const [input, setInput] = useState('')
  const [systemStats, setSystemStats] = useState({ cpu_percent: 0, memory_percent: 0, battery_percent: 'N/A' });
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // --- Time and Date Update Effect ---
    const update = () => {
      const now = new Date()
      const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true }
      const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
      setTime(now.toLocaleTimeString(undefined, timeOptions))
      setDateStr(now.toLocaleDateString(undefined, dateOptions))
    }
    update()
    const id = setInterval(update, 1000)

    // --- System Stats Listener ---
    const handleStatsUpdate = (event, stats) => {
      setSystemStats(stats);
    };
    
    if (window.ipcRenderer) {
      window.ipcRenderer.on('system-stats-update', handleStatsUpdate);
    }

    return () => {
      clearInterval(id)
      if (window.ipcRenderer) {
        window.ipcRenderer.removeListener('system-stats-update', handleStatsUpdate);
      }
    }
  }, [])

  const send = () => {
    if (!input.trim()) return
    setChat(prev => [...prev, { role: 'user', text: input }])
    
    // Send command via IPC if available
    if (window.ipcRenderer) {
      window.ipcRenderer.send('run-command', { command: 'user-chat', args: { text: input } })
    } else {
      // Fallback for testing
      setTimeout(() => {
        setChat(prev => [...prev, { role: 'assistant', text: "IPC not available - test response" }])
      }, 500)
    }
    setInput('')
  }

  const handleShortcutClick = (appName) => {
    setChat(prev => [...prev, { role: 'user', text: `Open ${appName}` }])
    if (window.ipcRenderer) {
      window.ipcRenderer.send('run-command', { command: 'open_application', args: { app_name: appName } })
    }
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundImage: "url('./JarvisShield.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: 16, background: 'rgba(0,0,0,0.35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 24, color: '#ff8800', fontWeight: 700 }}>J.A.R.V.I.S.</div>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="What can I search for you, sir?"
            style={{ background: 'rgba(0,0,0,0.6)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, padding: '10px 12px', width: 420 }}
          />
          <button className="button" onClick={send}>Send</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="button" onClick={() => window.jarvis?.openTerminal?.()}>Open Terminal</button>
          <button className="button" onClick={() => window.jarvis?.showLogs?.()}>Show Python Logs</button>
        </div>
      </div>

      {/* Main area */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 240px', height: 'calc(100% - 72px)', gap: 16, padding: 16 }}>
        {/* Left shortcuts */}
        <div>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('Steam')}>Steam</button>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('Google Chrome')}>Google</button>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('Visual Studio Code')}>VS Code</button>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('Discord')}>Discord</button>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('Spotify')}>Spotify</button>
          <button className="button sidebar-button" onClick={() => handleShortcutClick('System Preferences')}>System</button>
        </div>

        {/* Center content */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{ fontSize: 72, fontWeight: 700, color: 'white' }}>{time}</div>
          <div style={{ color: 'rgba(255,255,255,0.8)' }}>{dateStr}</div>

          <div className="overlay" style={{ width: '90%', maxWidth: 900, height: 360, padding: 16, overflow: 'hidden' }}>
            <div className="chat-history" style={{ height: '100%', overflowY: 'auto' }}>
              {chat.map((m, i) => (
                <div key={i} style={{ marginBottom: 12, color: m.role === 'user' ? '#ffd27f' : '#9fe6ff' }}>
                  <strong>{m.role === 'user' ? 'You' : 'Jarvis'}:</strong> {m.text}
                </div>
              ))}
              {chat.length === 0 && (
                <div style={{ color: 'rgba(255,255,255,0.6)' }}>
                  Awaiting your command, sir.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right side panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="overlay" style={{ padding: 16 }}>
            <h3 style={{ marginTop: 0, color: '#ff8800' }}>System Monitor</h3>
            <div style={{ color: 'white' }}>CPU: {systemStats.cpu_percent?.toFixed?.(1) || 0}%</div>
            <div style={{ color: 'white' }}>Memory: {systemStats.memory_percent?.toFixed?.(1) || 0}%</div>
            <div style={{ color: 'white' }}>Battery: {systemStats.battery_percent}%</div>
          </div>
          <div className="overlay" style={{ padding: 16 }}>
            <h3 style={{ marginTop: 0, color: '#ff8800' }}>Connection Status</h3>
            <div style={{ color: isConnected ? 'green' : 'orange' }}>
              {isConnected ? '● Connected to Backend' : '○ Backend Offline'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
