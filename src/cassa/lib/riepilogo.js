import { meseDi, nomeMese } from './soldi.js'
import { CATEGORIE, VALORE_TICKET_CENT } from '../costanti.js'

// Valore totale di una spesa: contanti + eventuali ticket Edenred usati.
export function totaleSpesaCent(m) {
  return m.importoCent + (m.ticket || 0) * VALORE_TICKET_CENT
}

// Ticket rimasti sulla carta: ricariche (entrate) meno buoni usati (uscite).
export function saldoTicket(movimenti) {
  return movimenti.reduce(
    (s, m) => s + (m.tipo === 'entrata' ? m.ticket || 0 : -(m.ticket || 0)),
    0,
  )
}

// Dati per il grafico a ciambella: ogni categoria con il valore TOTALE speso
// (contanti + ticket), perché anche i buoni sono soldi spesi.
export function datiPerCategoria(uscite) {
  return CATEGORIE.map((c) => ({
    nome: c.nome,
    colore: c.colore,
    valore: uscite.filter((x) => x.categoria === c.id).reduce((s, x) => s + totaleSpesaCent(x), 0),
  }))
}

// Raggruppa i movimenti per mese e calcola, per ciascun mese:
// - aggiunto (entrate in contanti), speso (uscite in contanti)
// - ticketUsati e spesoTotale (contanti + valore dei ticket)
// - saldoFine = saldo CONTANTI cumulato a fine mese (= riporto al mese successivo)
// - datiCategorie per il grafico a ciambella
// Restituisce i mesi dal più recente al più vecchio.
export function riepilogoMesi(movimenti) {
  const perMese = {}
  for (const m of movimenti) {
    const k = meseDi(m.data)
    ;(perMese[k] ??= []).push(m)
  }
  const mesiAsc = Object.keys(perMese).sort()
  let cumulato = 0
  const out = []
  for (const k of mesiAsc) {
    const movs = perMese[k]
    const uscite = movs.filter((x) => x.tipo === 'uscita')
    const aggiunto = movs
      .filter((x) => x.tipo === 'entrata')
      .reduce((s, x) => s + x.importoCent, 0)
    const speso = uscite.reduce((s, x) => s + x.importoCent, 0)
    const ticketUsati = uscite.reduce((s, x) => s + (x.ticket || 0), 0)
    const spesoTotale = speso + ticketUsati * VALORE_TICKET_CENT
    cumulato += aggiunto - speso
    out.push({
      mese: k,
      label: nomeMese(k),
      aggiunto,
      speso,
      ticketUsati,
      spesoTotale,
      saldoFine: cumulato,
      datiCategorie: datiPerCategoria(uscite),
      movimenti: movs,
    })
  }
  return out.reverse()
}
