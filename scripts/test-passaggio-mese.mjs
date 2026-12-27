// Test del passaggio automatico di mese, della pausa vacanze e dell'età di David (moduli puri,
// senza Vite). Le date attese vanno aggiornate a ogni nuovo mese (ora: dicembre 2026 → gennaio 2027).
// Uso:  node scripts/test-passaggio-mese.mjs
import { readFileSync } from 'node:fs'
import { scegliMenu, prossimoLunedi, dataLocale } from '../src/lib/sceltaMenu.js'
import { etaDa } from '../src/lib/profilo.js'
import { pausaDel, giornoDiRipresa, lunediDi, giorniFuoriPausa } from '../src/lib/calendarioPausa.js'

const leggi = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const base = { colazioni: leggi('../src/data/colazioni.json'), stagione: leggi('../src/data/stagione.json') }
const prossimo = {
  colazioni: leggi('../src/data/prossimo/colazioni.json'),
  stagione: leggi('../src/data/prossimo/stagione.json'),
}

let falliti = 0
function atteso(descr, valore, previsto) {
  const ok = JSON.stringify(valore) === JSON.stringify(previsto)
  if (!ok) falliti++
  console.log(`${ok ? 'OK    ' : 'FALLITO'} ${descr} → ${JSON.stringify(valore)}${ok ? '' : `  (atteso ${JSON.stringify(previsto)})`}`)
}
const giorno = (iso, ora = 12) => { const d = dataLocale(iso); d.setHours(ora); return d }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Settimana del ciclo come in src/lib/settimana.js
function settimana(oggi) {
  const m = scegliMenu(oggi, base, prossimo)
  const inizio = dataLocale(m.stagione.inizioCiclo)
  const g = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate())
  return ((Math.floor(Math.floor((g - inizio) / 86400000) / 7) % 4) + 4) % 4 + 1
}

const casi = [
  ['2026-12-21', 'Dicembre 2026 · Roma', 4],
  ['2026-12-27', 'Dicembre 2026 · Roma', 4],
  ['2026-12-28', 'Dicembre 2026 · Roma', 1],
  ['2027-01-03', 'Dicembre 2026 · Roma', 1],
  ['2027-01-04', 'Gennaio 2027 · Roma', 1],
  ['2027-01-09', 'Gennaio 2027 · Roma', 1],
  ['2027-01-11', 'Gennaio 2027 · Roma', 2],
  ['2027-01-18', 'Gennaio 2027 · Roma', 3],
  ['2027-01-20', 'Gennaio 2027 · Roma', 3],
  ['2027-01-25', 'Gennaio 2027 · Roma', 4],
  ['2027-01-31', 'Gennaio 2027 · Roma', 4],
]
for (const [d, etichetta, sett] of casi) {
  const m = scegliMenu(giorno(d), base, prossimo)
  atteso(`${d}: menù e settimana`, [m.stagione.etichetta, settimana(giorno(d))], [etichetta, sett])
}
// A cavallo della mezzanotte del cambio
atteso('03/01 ore 23:59 → ancora dicembre', scegliMenu(giorno('2027-01-03', 23), base, prossimo).stagione.mese, 'Dicembre 2026')
atteso('04/01 ore 00:00 → gennaio', scegliMenu(giorno('2027-01-04', 0), base, prossimo).stagione.mese, 'Gennaio 2027')
// Prima del cambio: anteprima disponibile; dopo: dicembre come "precedente" per l'archivio
atteso('27/12: anteprima di gennaio disponibile', scegliMenu(giorno('2026-12-27'), base, prossimo).prossimo?.stagione.mese, 'Gennaio 2027')
atteso('05/01: dicembre in archivio come mese appena finito', scegliMenu(giorno('2027-01-05'), base, prossimo).precedente?.stagione.mese, 'Dicembre 2026')
// Slot vuoto ({}): resta il menù base
atteso('prossimo vuoto → sempre base', scegliMenu(giorno('2027-01-15'), base, { colazioni: {}, stagione: {} }).stagione.mese, 'Dicembre 2026')
// Giro frutta del venerdì: il lunedì dopo
atteso('venerdì 01/01 → lunedì dopo', iso(prossimoLunedi(giorno('2027-01-01'))), '2027-01-04')
atteso('venerdì 08/01 → lunedì dopo', iso(prossimoLunedi(giorno('2027-01-08'))), '2027-01-11')
// Età di David (nato il 30/11/2022)
atteso('età 27/12/2026', etaDa('2022-11-30', giorno('2026-12-27')), '4 anni')
atteso('età 30/12/2026', etaDa('2022-11-30', giorno('2026-12-30')), '4 anni e 1 mese')
atteso('età 20/01/2027', etaDa('2022-11-30', giorno('2027-01-20')), '4 anni e 1 mese')
atteso('età 15/02/2027', etaDa('2022-11-30', giorno('2027-02-15')), '4 anni e 2 mesi')

// Pausa vacanze (src/data/pausa.json): 28/12/2026 → 08/01/2027 compresi
const pause = leggi('../src/data/pausa.json').pause
const inPausa = (d) => pausaDel(giorno(d), pause)?.id ?? null
atteso('27/12 → colazioni normali', inPausa('2026-12-27'), null)
atteso('28/12 → in pausa', inPausa('2026-12-28'), 'vacanze-dubai-2026')
atteso('04/01 → in pausa', inPausa('2027-01-04'), 'vacanze-dubai-2026')
atteso('08/01 ore 23 → ancora in pausa', pausaDel(giorno('2027-01-08', 23), pause)?.id ?? null, 'vacanze-dubai-2026')
atteso('09/01 → si riparte', inPausa('2027-01-09'), null)
atteso('ripresa = sabato 09/01', iso(giornoDiRipresa(pause[0])), '2027-01-09')
const GIRI = { martedi: [['mer', 'gio', 'ven'], []], venerdi: [['sab', 'dom'], ['lun', 'mar']] }
function giorniGiro(d, giro) {
  const g = giorno(d)
  const [questa, dopo] = GIRI[giro]
  return [...giorniFuoriPausa(lunediDi(g), questa, pause), ...giorniFuoriPausa(prossimoLunedi(g), dopo, pause).map((x) => `${x}+`)]
}
atteso('mar 29/12: giro vuoto (30/12–01/01 in pausa)', giorniGiro('2026-12-29', 'martedi'), [])
atteso('ven 01/01: giro vuoto (02–05/01 in pausa)', giorniGiro('2027-01-01', 'venerdi'), [])
atteso('mar 05/01: giro vuoto (06–08/01 in pausa)', giorniGiro('2027-01-05', 'martedi'), [])
atteso('ven 08/01: giro pieno (sab 9, dom 10, lun 11, mar 12)', giorniGiro('2027-01-08', 'venerdi'), ['sab', 'dom', 'lun+', 'mar+'])
atteso('ven 25/12: giro senza lun/mar 28–29/12', giorniGiro('2026-12-25', 'venerdi'), ['sab', 'dom'])
atteso('settimana 04–10/01: spesa settimanale solo sab e dom',
  giorniFuoriPausa(lunediDi(giorno('2027-01-06')), ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'], pause), ['sab', 'dom'])

console.log(falliti ? `\n${falliti} TEST FALLITI` : '\nTutti i test superati')
process.exit(falliti ? 1 : 0)
