import React from 'react'
import ReactDOM from 'react-dom/client'
import Cassa from './Cassa.jsx'
import { AuthProvider, GateLogin } from './Auth.jsx'
import { attivaAggiornamentoAutomatico } from '../lib/aggiornaApp.js'
import '../fonts.js'
import '../index.css'

// l'app installata sul telefono si aggiorna da sola quando torna in primo piano
attivaAggiornamentoAutomatico()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <GateLogin>
        <Cassa />
      </GateLogin>
    </AuthProvider>
  </React.StrictMode>,
)

// Service worker per il guscio offline. Registrazione manuale perché questa è
// la seconda app (il plugin inietta l'auto-registrazione solo in index.html).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {})
  })
}
