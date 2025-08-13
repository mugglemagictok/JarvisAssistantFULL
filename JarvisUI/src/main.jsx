import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import App from './ui/App.jsx'
import Avatar from './ui/Avatar.jsx'
import Logs from './ui/Logs.jsx'
import './ui/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/avatar" element={<Avatar />} />
        <Route path="/logs" element={<Logs />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>,
)
