import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import API_BASE from './api.js'

// Render backend uyuyorsa sayfa açılır açılmaz uyandırmaya başla (cevabı beklenmez).
if (API_BASE) {
    try { fetch(`${API_BASE}/healthz`, { cache: 'no-store' }).catch(() => {}); } catch (e) { /* yoksay */ }
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)
