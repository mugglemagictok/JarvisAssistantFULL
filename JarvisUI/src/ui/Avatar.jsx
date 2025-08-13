import React, { useEffect, useRef } from 'react'

export default function Avatar() {
  const vidRef = useRef(null)

  useEffect(() => {
    const handler = () => {
      if (vidRef.current) {
        vidRef.current.currentTime = 0
        vidRef.current.play()
      }
    }
    window.jarvis?.onRestartVideo?.(handler)
    return () => {}
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <video
        ref={vidRef}
        src={'./Standard_Mode_Jarvis_Interface__Phase1__Assemb.mp4'}
        autoPlay
        loop
        muted
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>
  )
}
