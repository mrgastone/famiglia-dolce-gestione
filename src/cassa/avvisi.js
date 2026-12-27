import { backendPronto, supabase } from '../supabase.js'

// ── Suggerimenti del controllo AI (tabelle `avvisi` e `avvisi_letture`) ─────
// Claude scrive i suggerimenti (anomalie nuove, consigli sull'app e sulle colazioni). Le BOZZE
// (attivo = false) compaiono alla destinataria solo dopo "Invia" di Flavio.
// AL MASSIMO UN MESSAGGIO AL GIORNO, in ordine: ognuno si mostra UNA volta la mattina e UNA la
// sera, poi si passa al successivo:
// la lettura si registra in `avvisi_letture`, così vale su qualunque dispositivo e Flavio
// vede quando è stato letto. SQL e regole RLS in CLAUDE.md. Se le tabelle mancano, tutto
// resta nascosto e la Cassa funziona come prima.

export const ORA_SERA = 15 // dalle 15:00 in poi è "sera"

export function fasciaDi(d = new Date()) {
  return d.getHours() < ORA_SERA ? 'mattina' : 'sera'
}

function oggiISO(d = new Date()) {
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

// Copia locale delle letture (valore = giorno "AAAA-MM-GG"), nel caso il salvataggio nel
// database non riesca (rete assente): evita di riproporre lo stesso messaggio.
function giornoLocale(id, fascia) {
  try {
    return window.localStorage.getItem(chiaveLocale(id, fascia))
  } catch {
    return null
  }
}

function giornoDi(iso) {
  return oggiISO(new Date(iso))
}

// Il messaggio da mostrare ADESSO (al massimo uno: array vuoto o di un elemento).
// Regole: solo approvati, non scaduti, indirizzati a chi è loggato; AL MASSIMO UNO AL GIORNO
// (se oggi ne è già comparso uno, si ripropone solo quello, nell'altra fascia); ognuno compare
// una volta la mattina e una la sera, poi si passa al successivo in ordine di creazione.
export function daMostrare(avvisi, email, fascia = fasciaDi(), adesso = new Date()) {
  const io = (email || '').toLowerCase()
  const oggi = oggiISO(adesso)
  const miei = avvisi
    .filter((a) => a.attivo && a.per === io && !(a.scade && a.scade < oggi))
    .sort((a, b) => a.id - b.id)

  // fasce lette → giorno della lettura (dal database o dalla copia locale)
  const lette = (a) => {
    const m = {}
    a.letture.filter((l) => l.email === io).forEach((l) => (m[l.fascia] = giornoDi(l.il)))
    for (const f of ['mattina', 'sera']) m[f] ??= giornoLocale(a.id, f)
    return m
  }

  const diOggi = miei.find((a) => Object.values(lette(a)).includes(oggi))
  if (diOggi) return lette(diOggi)[fascia] ? [] : [diOggi]

  const prossimo = miei.find((a) => {
    const m = lette(a)
    return !m[fascia] && !(m.mattina && m.sera)
  })
  return prossimo ? [prossimo] : []
}

export async function segnaLetti(ids, email, fascia = fasciaDi()) {
  const oggi = oggiISO()
  ids.forEach((id) => {
    try {
      window.localStorage.setItem(chiaveLocale(id, fascia), oggi)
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
