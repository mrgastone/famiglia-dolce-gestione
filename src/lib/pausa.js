// Pause delle colazioni (vacanze) con i dati di src/data/pausa.json.
// Per una nuova pausa: aggiungere una voce in "pause" (date locali, estremi inclusi).
import dati from '../data/pausa.json'
import { pausaDel, giorniFuoriPausa, dataDiChiave } from './calendarioPausa.js'

const PAUSE = dati.pause ?? []

export { giornoDiRipresa, lunediDi } from './calendarioPausa.js'

// La pausa in corso in quella data (null se si fanno le colazioni).
export function pausaIl(data = new Date()) {
  return pausaDel(data, PAUSE)
}

// Le chiavi giorno della settimana che inizia `lunedi` che non sono in pausa.
export function giorniAttivi(lunedi, chiavi) {
  return giorniFuoriPausa(lunedi, chiavi, PAUSE)
}

// La prima pausa che tocca almeno uno dei giorni indicati (per i messaggi nella Spesa).
export function pausaTra(lunedi, chiavi) {
  for (const g of chiavi) {
    const p = pausaDel(dataDiChiave(lunedi, g), PAUSE)
    if (p) return p
  }
  return null
}

// "28/12" — data breve senza anno, per i testi.
export function giornoMese(iso) {
  const [, m, d] = String(iso).split('-')
  return `${d}/${m}`
}
