// Tipologie di spesa (con colore per il grafico) e persone che possono pagare.
export const CATEGORIE = [
  { id: 'cibo', nome: 'Cibo', colore: '#7C9A6B' },
  { id: 'tintoria', nome: 'Tintoria', colore: '#4A90C9' },
  { id: 'animali', nome: 'Animali', colore: '#C97B4A' },
  // detersivi, sacchetti, guanti, carta, prodotti per la pulizia: NON vanno in "Cibo"
  { id: 'casa', nome: 'Casa e pulizia', colore: '#8E6BB0' },
  { id: 'altro', nome: 'Altro', colore: '#A8A29E' },
]

export const PERSONE = ['Natasha', 'Lena', 'Flavio']

// ── Ticket Edenred (buoni pasto elettronici sulla carta di Flavio) ──────────
// Sono un "portafoglio" separato dai contanti: colonna `ticket` della tabella movimenti
// (numero intero di buoni). Entrata con ticket>0 = ricarica; uscita con ticket>0 = buoni
// usati per quella spesa. `importo_cent` resta SEMPRE la sola parte in contanti.
export const VALORE_TICKET_CENT = 500 // 5 € a buono
export const MAX_TICKET_PAGAMENTO = 8 // limite di legge per singolo pagamento (D.M. 122/2017)
export const SOGLIA_TICKET_BASSI = 10 // sotto questa soglia si avvisa che stanno finendo

// Chi può RICARICARE: aggiungere soldi in cassa e caricare ticket Edenred (ed eliminare
// queste ricariche). Gli altri vedono solo "Registra spesa".
// NB: filtro di sola INTERFACCIA, come EMAIL_CONTROLLO qui sotto.
export const EMAIL_RICARICHE = ['gastone@gmail.com']

export function puoRicaricare(email) {
  if (!email) return false
  return EMAIL_RICARICHE.includes(email.toLowerCase())
}

export function categoriaById(id) {
  return CATEGORIE.find((c) => c.id === id) ?? { id, nome: id, colore: '#A8A29E' }
}

// Mappa email → nome (per mostrare chi è loggato e proporre "chi ha pagato").
export const UTENTI = {
  'gastone@gmail.com': 'Flavio',
  'kostiuchenko91@gmail.com': 'Lena',
  'natasha@gmail.com': 'Natasha',
}

export function nomeUtente(email) {
  if (!email) return null
  return UTENTI[email.toLowerCase()] ?? email
}

// Chi può aprire il "Controllo scontrini" (galleria delle foto con l'importo dichiarato
// accanto, per verificare al volo che coincidano).
// NB: è un filtro di sola INTERFACCIA. Le regole RLS su Supabase permettono a ogni utente
// autenticato di leggere movimenti e foto: qui si nasconde il menù, non si blocca l'accesso.
export const EMAIL_CONTROLLO = ['gastone@gmail.com']

export function puoControllareScontrini(email) {
  if (!email) return false
  return EMAIL_CONTROLLO.includes(email.toLowerCase())
}
