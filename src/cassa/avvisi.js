import { backendPronto, supabase } from '../supabase.js'

// ── Suggerimenti del controllo AI (tabelle `avvisi` e `avvisi_letture`) ─────
// Claude scrive i suggerimenti dopo ogni controllo della cassa come BOZZE (attivo = false);
// Flavio li approva dalla Cassa ("Invia") e solo allora compaiono alla destinataria.
// Ogni suggerimento si mostra UNA volta la mattina e UNA la sera, poi non torna più:
// la lettura si registra in `avvisi_letture`, così vale su qualunque dispositivo e Flavio
// vede quando è stato letto. SQL e regole RLS in CLAUDE.md. Se le tabelle mancano, tutto
// resta nascosto e la Cassa funziona come prima.

export const ORA_SERA = 15 // dalle 15:00 in poi è "sera"

export function fasciaDi(d = new Date()) {
  return d.getHours() < ORA_SERA ? 'mattina' : 'sera'
}

function oggiISO() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function daRiga(r) {
  return {
    id: r.id,
    creato: r.creato_il,
    per: (r.per_email || '').toLowerCase(),
    testo: r.testo,
    attivo: r.attivo,
    scade: r.scade_il,
    letture: (r.letture || []).map((l) => ({
      email: (l.email || '').toLowerCase(),
      fascia: l.momento,
      il: l.letto_il,
    })),
  }
}

// Tutti i suggerimenti visibili a chi è loggato (le regole RLS filtrano: la destinataria
// vede solo i suoi già approvati, Flavio vede tutto, bozze comprese).
export async function caricaAvvisi() {
  if (!backendPronto) return []
  const { data, error } = await supabase
    .from('avvisi')
    .select('id,creato_il,per_email,testo,attivo,scade_il,letture:avvisi_letture(email,momento,letto_il)')
    .order('creato_il', { ascending: true })
  if (error) return [] // tabella non ancora creata: funzione spenta
  return data.map(daRiga)
}

const chiaveLocale = (id, fascia) => `avviso-ai-${id}-${fascia}`

function lettoInLocale(id, fascia) {
  try {
    return window.localStorage.getItem(chiaveLocale(id, fascia)) === '1'
  } catch {
    return false
  }
}

// Quelli da mostrare ADESSO alla persona loggata: approvati, non scaduti, indirizzati a lei,
// non ancora letti in questa fascia e non già letti sia mattina sia sera.
export function daMostrare(avvisi, email, fascia = fasciaDi()) {
  const io = (email || '').toLowerCase()
  const oggi = oggiISO()
  return avvisi.filter((a) => {
    if (!a.attivo || a.per !== io) return false
    if (a.scade && a.scade < oggi) return false
    const mie = a.letture.filter((l) => l.email === io).map((l) => l.fascia)
    if (mie.includes(fascia) || lettoInLocale(a.id, fascia)) return false
    return !(mie.includes('mattina') && mie.includes('sera'))
  })
}

export async function segnaLetti(ids, email, fascia = fasciaDi()) {
  ids.forEach((id) => {
    try {
      window.localStorage.setItem(chiaveLocale(id, fascia), '1')
    } catch {
      // localStorage negato: resta la registrazione nel database
    }
  })
  if (!backendPronto || !ids.length) return
  const righe = ids.map((id) => ({ avviso_id: id, email: (email || '').toLowerCase(), momento: fascia }))
  await supabase
    .from('avvisi_letture')
    .upsert(righe, { onConflict: 'avviso_id,email,momento', ignoreDuplicates: true })
}

// Solo Flavio (bloccato anche dalle regole RLS).
export async function impostaAttivo(id, attivo) {
  const { error } = await supabase.from('avvisi').update({ attivo }).eq('id', id)
  if (error) throw error
}

export async function eliminaAvviso(id) {
  const { error } = await supabase.from('avvisi').delete().eq('id', id)
  if (error) throw error
}
