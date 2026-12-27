// Aggiornamento automatico delle app installate (PWA su iPhone/iPad).
//
// Problema: il service worker serve dalla cache la versione già scaricata. Quella nuova
// si installa in sottofondo (skipWaiting + clientsClaim, da `registerType: 'autoUpdate'`),
// ma la pagina aperta continua a usare il vecchio codice. Su iOS "uscire e rientrare"
// spesso riprende l'app sospesa senza ricaricarla, quindi le modifiche non si vedono.
//
// Soluzione: ogni volta che l'app torna in primo piano (e ogni 30 minuti) si chiede al
// browser di cercare una nuova versione; quando il nuovo service worker prende il
// controllo, la pagina si ricarica da sola. Se l'utente sta compilando un modulo,
// la ricarica aspetta il prossimo ritorno in primo piano, per non perdere i dati.

const OGNI_MS = 30 * 60 * 1000

function staCompilando() {
  if (document.querySelector('input[type="file"]')) return true // modulo spesa aperto
  const ignora = ['hidden', 'file', 'checkbox', 'radio', 'button', 'submit']
  return [...document.querySelectorAll('input, textarea')].some(
    (el) => !ignora.includes(el.type) && el.value && el.value.trim() !== '',
  )
}

export function attivaAggiornamentoAutomatico() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  // al primo avvio in assoluto non c'è un controller: niente ricarica inutile
  const avevaController = !!navigator.serviceWorker.controller
  let daRicaricare = false
  let ricaricato = false

  function ricarica() {
    if (ricaricato) return
    ricaricato = true
    window.location.reload()
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!avevaController) return
    if (staCompilando()) daRicaricare = true
    else ricarica()
  })

  function controlla() {
    navigator.serviceWorker
      .getRegistration()
      .then((r) => r?.update())
      .catch(() => {})
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    if (daRicaricare && !staCompilando()) ricarica()
    else controlla()
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) controlla() // ritorno dalla cache "indietro/avanti" di Safari
  })
  setInterval(controlla, OGNI_MS)
}
