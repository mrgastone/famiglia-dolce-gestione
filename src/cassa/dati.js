import { backendPronto, supabase } from '../supabase.js'
import {
  caricaStato,
  salvaStato,
  salvaFoto,
  leggiFoto,
  eliminaFoto,
  nuovoId,
} from './lib/storage.js'

const BUCKET = 'scontrini'
// le foto si cancellano dopo 12 mesi (dal 27/12/2026; prima erano 90 giorni). In Supabase una
// regola impedisce comunque di cancellare foto più giovani di 365 giorni (vedi CLAUDE.md).
const GIORNI_FOTO = 365

export const cloud = backendPronto

// riga del database → forma usata dall'app
function daRiga(r) {
  return {
    id: r.id,
    tipo: r.tipo,
    importoCent: r.importo_cent,
    categoria: r.categoria,
    persona: r.persona,
    nota: r.nota,
    scontrino: r.scontrino_path,
    data: r.creato_il,
    ticket: r.ticket ?? 0, // buoni Edenred (0 se la colonna non c'è ancora)
  }
}

// La colonna `ticket` va aggiunta a mano in Supabase (SQL in CLAUDE.md). Finché manca,
// la parte "Ticket Edenred" dell'app resta nascosta e tutto il resto funziona come prima.
let probeTicket = null
export function ticketAttivi() {
  if (!backendPronto) return Promise.resolve(true)
  probeTicket ??= supabase
    .from('movimenti')
    .select('ticket')
    .limit(1)
    .then(({ error }) => !error)
    .catch(() => false)
  return probeTicket
}

export async function listaMovimenti() {
  if (!backendPronto) return caricaStato().movimenti
  const { data, error } = await supabase
    .from('movimenti')
    .select('*')
    .order('creato_il', { ascending: false })
  if (error) throw error
  return data.map(daRiga)
}

export async function aggiungi(mov, fotoFile) {
  if (!backendPronto) {
    let scontrino = null
    if (fotoFile) {
      scontrino = nuovoId()
      await salvaFoto(scontrino, fotoFile)
    }
    const stato = caricaStato()
    stato.movimenti = [
      { ...mov, id: nuovoId(), scontrino, data: new Date().toISOString() },
      ...stato.movimenti,
    ]
    salvaStato(stato)
    return
  }

  let scontrino_path = null
  if (fotoFile) {
    const ext = (fotoFile.name?.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    scontrino_path = `${nuovoId()}.${ext || 'jpg'}`
    const { error: eUp } = await supabase.storage
      .from(BUCKET)
      .upload(scontrino_path, fotoFile, { contentType: fotoFile.type || 'image/jpeg' })
    if (eUp) throw eUp
  }
  const riga = {
    tipo: mov.tipo,
    importo_cent: mov.importoCent,
    categoria: mov.categoria ?? null,
    persona: mov.persona ?? null,
    nota: mov.nota ?? null,
    scontrino_path,
  }
  // il campo si manda solo se serve: così le spese normali si salvano anche senza la colonna
  if (mov.ticket > 0) riga.ticket = mov.ticket
  const { error } = await supabase.from('movimenti').insert(riga)
  if (error) throw error
}

export async function elimina(mov) {
  if (!backendPronto) {
    if (mov.scontrino) await eliminaFoto(mov.scontrino).catch(() => {})
    const stato = caricaStato()
    stato.movimenti = stato.movimenti.filter((x) => x.id !== mov.id)
    salvaStato(stato)
    return
  }
  if (mov.scontrino) await supabase.storage.from(BUCKET).remove([mov.scontrino]).catch(() => {})
  const { error } = await supabase.from('movimenti').delete().eq('id', mov.id)
  if (error) throw error
}

export async function urlScontrino(mov) {
  if (!mov.scontrino) return null
  if (!backendPronto) {
    const blob = await leggiFoto(mov.scontrino)
    return blob ? URL.createObjectURL(blob) : null
  }
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(mov.scontrino, 600)
  if (error) return null
  return data.signedUrl
}

// Come urlScontrino ma per molti movimenti insieme (galleria "Controllo scontrini"):
// una sola chiamata invece di N. Restituisce una Map id-movimento → url.
export async function urlScontrini(movimenti) {
  const conFoto = movimenti.filter((m) => m.scontrino)
  const mappa = new Map()
  if (!conFoto.length) return mappa

  if (!backendPronto) {
    for (const m of conFoto) {
      const blob = await leggiFoto(m.scontrino).catch(() => null)
      if (blob) mappa.set(m.id, URL.createObjectURL(blob))
    }
    return mappa
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(conFoto.map((m) => m.scontrino), 600)
  if (error || !data) return mappa
  // createSignedUrls risponde nello stesso ordine dei path richiesti
  data.forEach((r, i) => {
    if (r.signedUrl) mappa.set(conFoto[i].id, r.signedUrl)
  })
  return mappa
}

// Cancella le foto più vecchie di 12 mesi (mantiene il movimento, libera spazio).
export async function pulisciVecchie() {
  if (!backendPronto) return
  const limite = new Date(Date.now() - GIORNI_FOTO * 86400000).toISOString()
  const { data, error } = await supabase
    .from('movimenti')
    .select('id,scontrino_path')
    .not('scontrino_path', 'is', null)
    .lt('creato_il', limite)
  if (error || !data?.length) return
  await supabase.storage
    .from(BUCKET)
    .remove(data.map((r) => r.scontrino_path))
    .catch(() => {})
  await supabase
    .from('movimenti')
    .update({ scontrino_path: null })
    .in(
      'id',
      data.map((r) => r.id),
    )
}

// Aggiornamento tra dispositivi: realtime se attivo, altrimenti si ricarica
// all'apertura/refocus (gestito in Cassa.jsx).
export function sottoscrivi(callback) {
  if (!backendPronto) return () => {}
  const ch = supabase
    .channel('movimenti-rt')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'movimenti' }, () => callback())
    .subscribe()
  return () => {
    supabase.removeChannel(ch)
  }
}
