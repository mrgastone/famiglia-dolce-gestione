import prodotti from '../data/prodotti.json'
import profili from '../data/profili.json'
import spesa from '../data/spesa.json'
import { porzioniProfilo } from './profilo.js'
import { menuAttivo } from './menuAttivo.js'
import { prossimoLunedi } from './sceltaMenu.js'
import { settimanaDelCiclo } from './settimana.js'
import { giorniAttivi, pausaTra, lunediDi } from './pausa.js'

// Quante porzioni preparare per ogni profilo (David è condiviso con Lena → 2).
// La spesa conta le quantità di quel profilo moltiplicate per queste porzioni.
const PORZIONI = Object.fromEntries(profili.map((p) => [p.id, porzioniProfilo(p)]))

// Margine di sicurezza sulle quantità: +20%, perché lo stesso cibo viene usato
// anche durante il giorno o per altre preparazioni.
export const MARGINE_PERCENTO = 20

// La spesa si fa in tre punti con ritmi diversi (nomi e accesso per città in spesa.json):
//  - specialita_di_parma: uova, latticini e dispensa → un'unica lista su tutti i 7 giorni.
//  - montagnola: frutta/verdura FRESCA → due giri (freschezza).
//  - mezza_rosetta: pane (+ latte/acqua dove previsto) → lista breve.
// I prodotti sono instradati al negozio giusto dal campo "fornitore" in prodotti.json.
const TUTTI_GIORNI = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']

// La frutta è deperibile: due giri dal fruttivendolo per non tenerla troppo.
//  - MARTEDÌ  → colazioni di mercoledì, giovedì e venerdì
//  - VENERDÌ  → colazioni di sabato, domenica, lunedì E martedì (copre fino al giro successivo)
// Insieme coprono tutti e 7 i giorni della settimana.
export const GIRI_FRUTTA = ['martedi', 'venerdi']
// Il venerdì compra per sabato e domenica di QUESTA settimana e per lunedì e martedì
// della settimana DOPO (`giorniSettimanaDopo`).
const INFO_FRUTTA = {
  martedi: { nome: 'Martedì', giorni: ['mer', 'gio', 'ven'], copre: 'mercoledì, giovedì e venerdì' },
  venerdi: {
    nome: 'Venerdì',
    giorni: ['sab', 'dom'],
    giorniSettimanaDopo: ['lun', 'mar'],
    copre: 'sabato, domenica, lunedì e martedì',
  },
}
export function infoFrutta(giro) {
  return INFO_FRUTTA[giro]
}

// Da quale menù e settimana prendere lunedì/martedì del giro del venerdì.
//  - Settimana mostrata = quella in corso → si guarda il calendario: la settimana dopo può
//    essere già il MESE DOPO (es. venerdì 27/11 compra per lunedì 30/11 col menù di dicembre).
//  - Altra settimana → la successiva del ciclo (1→2, 2→3, 3→4, 4→1) nello stesso menù.
function settimanaDopo(settimana, oggi) {
  if (settimana === settimanaDelCiclo(oggi)) {
    const lunedi = prossimoLunedi(oggi)
    return { colazioni: menuAttivo(lunedi).colazioni, settimana: settimanaDelCiclo(lunedi) }
  }
  return { colazioni: menuAttivo(oggi).colazioni, settimana: (settimana % 4) + 1 }
}

// Somma le quantità usate per prodotto, per entrambi i profili, su una lista di fonti
// [{ colazioni, settimana, giorni }]. Gli ingredienti sono annidati dentro le preparazioni.
function totali(fonti) {
  const somma = {}
  for (const { colazioni, settimana, giorni } of fonti) {
    aggiungi(somma, colazioni?.[String(settimana)] ?? {}, giorni)
  }
  return somma
}

// Pause vacanze (src/data/pausa.json): nella settimana IN CORSO i giorni di pausa non si
// contano (niente colazioni → niente spesa). Le altre settimane del ciclo restano intere.
function inCorso(settimana, oggi) {
  return settimana === settimanaDelCiclo(oggi)
}

function totaliPerGiorni(settimana, giorni, oggi = new Date()) {
  const daContare = inCorso(settimana, oggi) ? giorniAttivi(lunediDi(oggi), giorni) : giorni
  return totali([{ colazioni: menuAttivo(oggi).colazioni, settimana, giorni: daContare }])
}

function aggiungi(somma, dati, giorni) {
  for (const g of giorni) {
    const giorno = dati[g]
    if (!giorno) continue
    // Itera per chiave profilo (flavio/david) per applicare le porzioni: David è
    // condiviso con Lena → le sue quantità contano doppio nella spesa.
    for (const [pid, colazione] of Object.entries(giorno)) {
      const porzioni = PORZIONI[pid] ?? 1
      for (const prep of colazione.preparazioni ?? []) {
        for (const ing of prep.ingredienti ?? []) {
          if (!ing.prodotto) continue
          // Liquidi in ml, uova a numero, tutto il resto in grammi. L'acqua di
          // cottura non ha `prodotto` (è di rubinetto) → non entra nella spesa.
          const q = ing.g ?? ing.ml ?? ing.n
          if (!q) continue
          somma[ing.prodotto] = (somma[ing.prodotto] ?? 0) + q * porzioni
        }
      }
    }
  }
}

function formattaMisura(valore, unita) {
  if (unita === 'ml') {
    return valore >= 1000 ? `${(valore / 1000).toFixed(valore % 1000 ? 1 : 0)} L` : `${valore} ml`
  }
  return valore >= 1000 ? `${(valore / 1000).toFixed(valore % 1000 ? 1 : 0)} kg` : `${valore} g`
}

function linkAmazon(query) {
  return `https://www.amazon.it/s?k=${encodeURIComponent(query)}`
}

// +20% con aritmetica intera (evita imprecisioni tipo 100*1.2 = 120.00000000000001)
function conMargine(q) {
  return Math.ceil((q * (100 + MARGINE_PERCENTO)) / 100)
}

function rigaProdotto(key, qUsata) {
  const p = prodotti[key] ?? {
    nome: key,
    fornitore: 'online',
    confezione: null,
    unita: 'g',
    scadenza: '',
    ricerca: key,
  }

  // Prodotti già disponibili (es. olio EVO in cantina): non si comprano.
  if (p.giaDisponibile) {
    return {
      key,
      nome: p.nome,
      fornitore: p.fornitore,
      scadenza: p.scadenza,
      unita: p.unita,
      quantita: 'Già in cantina',
      giaDisponibile: true,
      amazon: null,
    }
  }

  const qConMargine = conMargine(qUsata)
  const aNumero = p.unita === 'uova' || p.unita === 'pezzi'

  let quantita
  if (aNumero) {
    const confezioni = p.confezione ? Math.max(1, Math.ceil(qConMargine / p.confezione)) : null
    quantita = confezioni
      ? `N°${qConMargine} · ${confezioni} ${confezioni > 1 ? 'confezioni' : 'confezione'} da ${p.confezione}`
      : `N°${qConMargine}`
  } else if (p.confezione) {
    const confezioni = Math.max(1, Math.ceil(qConMargine / p.confezione))
    quantita = `${confezioni} × ${formattaMisura(p.confezione, p.unita)} (servono ~${formattaMisura(qConMargine, p.unita)})`
  } else {
    quantita = formattaMisura(qConMargine, p.unita)
  }

  return {
    key,
    nome: p.nome,
    fornitore: p.fornitore,
    scadenza: p.scadenza,
    unita: p.unita,
    quantita,
    giaDisponibile: false,
    amazon: linkAmazon(p.ricerca ?? p.nome),
  }
}

function righeDa(somma, filtro) {
  return Object.entries(somma)
    .map(([key, q]) => rigaProdotto(key, q))
    .filter(filtro)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'it'))
}

// Supermercato MPREIS (una volta a settimana): fornitore specialita_di_parma, su tutti i 7 giorni.
export function spesaSupermercato(settimana, oggi = new Date()) {
  const somma = totaliPerGiorni(settimana, TUTTI_GIORNI, oggi)
  return righeDa(somma, (r) => r.fornitore === 'specialita_di_parma')
}

// Prodotti difficili da reperire → Amazon: fornitore online, su tutti i 7 giorni.
export function spesaOnline(settimana, oggi = new Date()) {
  const somma = totaliPerGiorni(settimana, TUTTI_GIORNI, oggi)
  return righeDa(somma, (r) => r.fornitore === 'online')
}

// Alimentari sotto casa (a piedi): fornitore mezza_rosetta ESCLUSO il pane (regola fissa),
// su tutti i 7 giorni → tipicamente il latte fresco.
export function spesaAlimentari(settimana, oggi = new Date()) {
  const somma = totaliPerGiorni(settimana, TUTTI_GIORNI, oggi)
  return righeDa(somma, (r) => r.fornitore === 'mezza_rosetta' && !r.key.startsWith('pane'))
}

// Frutta e verdura dal fruttivendolo (bus 165): fornitore montagnola, per giro (inizio/fine).
export function spesaFrutta(settimana, giro, oggi = new Date()) {
  const info = INFO_FRUTTA[giro]
  if (!info) return []
  const corrente = inCorso(settimana, oggi)
  const fonti = [{
    colazioni: menuAttivo(oggi).colazioni,
    settimana,
    giorni: corrente ? giorniAttivi(lunediDi(oggi), info.giorni) : info.giorni,
  }]
  if (info.giorniSettimanaDopo) {
    fonti.push({
      ...settimanaDopo(settimana, oggi),
      giorni: corrente ? giorniAttivi(prossimoLunedi(oggi), info.giorniSettimanaDopo) : info.giorniSettimanaDopo,
    })
  }
  return righeDa(totali(fonti), (r) => r.fornitore === 'montagnola')
}

// Pausa che svuota TUTTO un giro di frutta della settimana in corso (→ "niente da comprare").
export function pausaDelGiro(settimana, giro, oggi = new Date()) {
  const info = INFO_FRUTTA[giro]
  if (!info || !inCorso(settimana, oggi)) return null
  const lunedi = lunediDi(oggi)
  const restano = giorniAttivi(lunedi, info.giorni).length +
    (info.giorniSettimanaDopo ? giorniAttivi(prossimoLunedi(oggi), info.giorniSettimanaDopo).length : 0)
  if (restano) return null
  return pausaTra(lunedi, info.giorni) ?? pausaTra(prossimoLunedi(oggi), info.giorniSettimanaDopo ?? [])
}

// Pausa che tocca la spesa della settimana in corso (i suoi 7 giorni o il lunedì/martedì
// comprati il venerdì): per il messaggio in cima alla Spesa.
export function pausaDellaSettimana(settimana, oggi = new Date()) {
  if (!inCorso(settimana, oggi)) return null
  return pausaTra(lunediDi(oggi), TUTTI_GIORNI) ?? pausaTra(prossimoLunedi(oggi), ['lun', 'mar'])
}

// Testo pronto per WhatsApp con la lista frutta/verdura di un giro, da inviare a chi ci va.
export function testoFrutta(settimana, giro) {
  const info = INFO_FRUTTA[giro]
  const righe = spesaFrutta(settimana, giro)
  if (!righe.length) return ''
  const lista = righe.map((r) => `- ${r.nome}: ${r.quantita}`).join('\n')
  const negozio = [spesa.montagnola?.nome, spesa.montagnola?.modalita].filter(Boolean).join(' · ')
  return `🍑 Frutta e verdura — ${info.nome} (Settimana ${settimana})\n(${negozio}. Per le colazioni di ${info.copre}. Quantità con +${MARGINE_PERCENTO}%.)\n\n${lista}\n\nGrazie! 🙂`
}
