import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { attivaAggiornamentoAutomatico } from './lib/aggiornaApp.js'

import './fonts.js'
import './index.css'

attivaAggiornamentoAutomatico()

// HashRouter: massima compatibilità con GitHub Pages (nessun rewrite lato server).
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </HashRouter>
  </React.StrictMode>,
)
