// Pause delle colazioni (vacanze): logica PURA, senza import di dati, così si testa con node
// (vedi scripts/test-passaggio-mese.mjs). I dati stanno in src/data/pausa.json, letti da pausa.js.
//
// Una pausa è { id, attivo, dal, fino, titolo, dove, testo } con date "AAAA-MM-GG" locali,
// estremi INCLUSI. Nei giorni di pausa non si preparano colazioni e quei giorni non entrano
// nella spesa della settimana in corso.
import { dataLocale } from './sceltaMenu.js'

const ORDINE = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']

export function isoLocale(data) {
  const p = (n) => String(n).padStart(2, '0')
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`
}

// La pausa che contiene quella data, oppure null.
export function pausaDel(data, pause = []) {
  const g = isoLocale(data)
  return pause.find((p) => p && p.attivo !== false && p.dal && p.fino && g >= p.dal && g <= p.fino) ?? null
}

// Primo giorno di colazioni dopo la pausa (il giorno dopo `fino`).
export function giornoDiRipresa(pausa) {
  const d = dataLocale(pausa.fino)
  d.setDate(d.getDate() + 1)
  return d
}

// Lunedì della settimana (lun→dom) che contiene la data, a mezzanotte locale.
export function lunediDi(data) {
  const d = new Date(data.getFullYear(), data.getMonth(), data.getDate())
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

// Data di calendario di una chiave giorno ('lun'..'dom') nella settimana che inizia `lunedi`.
export function dataDiChiave(lunedi, chiave) {
  const d = new Date(lunedi)
  d.setDate(d.getDate() + ORDINE.indexOf(chiave))
  return d
}

// Le chiavi giorno della settimana che inizia `lunedi` che NON cadono in una pausa.
export function giorniFuoriPausa(lunedi, chiavi, pause = []) {
  return chiavi.filter((g) => !pausaDel(dataDiChiave(lunedi, g), pause))
}
