import React, { useEffect, useState } from 'react'

export default function Logs() {
  const [text, setText] = useState('Loading logs...')

  useEffect(() => {
    window.jarvis?.onLogData?.((data) => setText(data))
    window.jarvis?.requestLogStream?.()
  }, [])

  return (
    <div style={{ padding: 16, height: '100%', boxSizing: 'border-box' }}>
      <h2>Jarvis Python Logs</h2>
      <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace', height: '90%', overflowY: 'auto', background: '#111', border: '1px solid #222', borderRadius: 8, padding: 12 }}>
        {text}
      </div>
      <div style={{ marginTop: 12, color: 'rgba(255,255,255,0.6)' }}>
        Log path watched: <code>/Users/andrebaker/Desktop/JarvisAssistant/scripts/jarvis.log</code>
      </div>
    </div>
  )
}
