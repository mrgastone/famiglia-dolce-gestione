import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Wallet,
  Plus,
  Minus,
  Camera,
  Trash2,
  X,
  Download,
  Receipt,
  Coffee,
  LogOut,
  Image as IconaGalleria,
  Archive,
  ChevronLeft,
  ScanSearch,
  Ticket,
} from 'lucide-react'
import {
  CATEGORIE,
  PERSONE,
  categoriaById,
  nomeUtente,
  puoControllareScontrini,
  puoRicaricare,
  VALORE_TICKET_CENT,
  MAX_TICKET_PAGAMENTO,
  SOGLIA_TICKET_BASSI,
} from './costanti.js'
import { parseEuroToCent, formattaEuro, meseCorrente, meseDi, dataLeggibile, oraLeggibile, nomeMese } from './lib/soldi.js'
import { riepilogoMesi, totaleSpesaCent, saldoTicket, datiPerCategoria } from './lib/riepilogo.js'
import {
  listaMovimenti,
  aggiungi,
  elimina,
  urlScontrino,
  urlScontrini,
  pulisciVecchie,
  sottoscrivi,
  ticketAttivi,
  cloud,
} from './dati.js'
import { useAuth } from './Auth.jsx'
import GraficoCategorie from './components/GraficoCategorie.jsx'
import { PopupAvvisi, PannelloAvvisi } from './components/AvvisiAI.jsx'

const BASE = import.meta.env.BASE_URL

// ── Campi del modulo ────────────────────────────────────────────────────────
function CampoImporto({ valore, onChange, label = 'Importo (€)' }) {
  return (
    <div>
      <label className="block font-semibold text-stone-700 mb-1.5">{label}</label>
      <input
        inputMode="decimal"
        type="text"
        value={valore}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0,00"
        className="w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-2xl font-bold text-stone-800 focus:border-salvia outline-none"
      />
    </div>
  )
}

function CampoSelect({ label, valore, onChange, opzioni, vuoto }) {
  const items = opzioni.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <div>
      <label className="block font-semibold text-stone-700 mb-1.5">{label}</label>
      <select
        value={valore}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 font-semibold text-stone-800 focus:border-salvia outline-none"
      >
        {vuoto ? <option value="">{vuoto}</option> : null}
        {items.map((it) => (
          <option key={it.value} value={it.value}>
            {it.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function CampoTesto({ label, valore, onChange }) {
  return (
    <div>
      <label className="block font-semibold text-stone-700 mb-1.5">{label}</label>
      <input
        type="text"
        value={valore}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 font-semibold text-stone-800 focus:border-salvia outline-none"
      />
    </div>
  )
}

function Modale({ titolo, onChiudi, children }) {
  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center bg-black/40" onClick={onChiudi}>
      <div
        className="bg-crema w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 pb-2 sticky top-0 bg-crema z-10">
          <h3 className="font-display text-xl font-bold text-stone-800">{titolo}</h3>
          <button onClick={onChiudi} className="text-stone-400 p-1" aria-label="Chiudi">
            <X size={24} />
          </button>
        </div>
        <div className="p-5 pt-2">{children}</div>
      </div>
    </div>
  )
}

function ModaleEntrata({ onChiudi, onConferma, personaDefault }) {
  const [importo, setImporto] = useState('')
  const [persona, setPersona] = useState(PERSONE.includes(personaDefault) ? personaDefault : '')
  const [nota, setNota] = useState('')
  const [attesa, setAttesa] = useState(false)
  const cent = parseEuroToCent(importo)
  const valido = Number.isFinite(cent) && cent > 0

  return (
    <Modale titolo="Aggiungi soldi alla cassa" onChiudi={onChiudi}>
      <div className="space-y-4">
        <CampoImporto valore={importo} onChange={setImporto} />
        <CampoSelect label="Chi aggiunge (facoltativo)" valore={persona} onChange={setPersona} opzioni={PERSONE} vuoto="—" />
        <CampoTesto label="Nota (facoltativa)" valore={nota} onChange={setNota} />
        <button
          disabled={!valido || attesa}
          onClick={async () => {
            setAttesa(true)
            await onConferma({ importoCent: cent, persona: persona || null, nota: nota || null })
          }}
          className="w-full rounded-2xl bg-salvia text-white font-bold py-4 text-lg disabled:opacity-40 active:scale-95 transition-transform"
        >
          {attesa ? 'Salvo…' : `Aggiungi ${valido ? formattaEuro(cent) : ''}`}
        </button>
      </div>
    </Modale>
  )
}

// Contatore − / + per il numero di ticket (interi, da 0 a `max`).
function CampoTicket({ valore, onChange, max, label, aiuto }) {
  const btn =
    'w-12 h-12 rounded-2xl border-2 border-stone-200 bg-white text-2xl font-bold text-stone-700 disabled:opacity-30 active:scale-95 transition-transform'
  return (
    <div>
      <label className="block font-semibold text-stone-700 mb-1.5">{label}</label>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} disabled={valore <= 0} onClick={() => onChange(valore - 1)} aria-label="Un ticket in meno">
          −
        </button>
        <span className="min-w-[3ch] text-center font-display font-bold text-3xl text-stone-800">{valore}</span>
        <button type="button" className={btn} disabled={valore >= max} onClick={() => onChange(valore + 1)} aria-label="Un ticket in più">
          +
        </button>
        <span className="text-stone-500 font-semibold">= {formattaEuro(valore * VALORE_TICKET_CENT)}</span>
      </div>
      {aiuto ? <p className="text-stone-400 text-xs mt-1.5">{aiuto}</p> : null}
    </div>
  )
}

function ModaleTicket({ onChiudi, onConferma, personaDefault }) {
  const [quanti, setQuanti] = useState('')
  const [nota, setNota] = useState('')
  const [attesa, setAttesa] = useState(false)
  const n = /^\d+$/.test(quanti.trim()) ? Number(quanti.trim()) : NaN
  const valido = Number.isInteger(n) && n > 0 && n <= 500

  return (
    <Modale titolo="Ricarica ticket Edenred" onChiudi={onChiudi}>
      <div className="space-y-4">
        <div>
          <label className="block font-semibold text-stone-700 mb-1.5">Quanti ticket sono stati caricati?</label>
          <input
            inputMode="numeric"
            type="text"
            value={quanti}
            onChange={(e) => setQuanti(e.target.value)}
            placeholder="0"
            className="w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-2xl font-bold text-stone-800 focus:border-salvia outline-none"
          />
          <p className="text-stone-400 text-xs mt-1.5">
            Ogni ticket vale {formattaEuro(VALORE_TICKET_CENT)}. Non tocca i contanti della cassa.
          </p>
        </div>
        <CampoTesto label="Nota (facoltativa)" valore={nota} onChange={setNota} />
        <button
          disabled={!valido || attesa}
          onClick={async () => {
            setAttesa(true)
            await onConferma({
              importoCent: 0,
              ticket: n,
              persona: PERSONE.includes(personaDefault) ? personaDefault : 'Flavio',
              nota: nota || 'Ricarica ticket Edenred',
            })
          }}
          className="w-full rounded-2xl bg-salvia text-white font-bold py-4 text-lg disabled:opacity-40 active:scale-95 transition-transform"
        >
          {attesa ? 'Salvo…' : valido ? `Carica ${n} ticket (${formattaEuro(n * VALORE_TICKET_CENT)})` : 'Carica ticket'}
        </button>
      </div>
    </Modale>
  )
}

function ModaleSpesa({ onChiudi, onConferma, personaDefault, ticketDisponibili }) {
  const [importo, setImporto] = useState('')
  const [ticket, setTicket] = useState(0)
  const [categoria, setCategoria] = useState('cibo')
  const [persona, setPersona] = useState(PERSONE.includes(personaDefault) ? personaDefault : PERSONE[0])
  const [nota, setNota] = useState('')
  const [foto, setFoto] = useState(null)
  const [anteprima, setAnteprima] = useState(null)
  const [attesa, setAttesa] = useState(false)
  // ticketDisponibili = null → funzione ticket non attiva (colonna assente in Supabase)
  const conTicket = ticketDisponibili !== null && ticketDisponibili > 0
  const maxTicket = conTicket ? Math.min(MAX_TICKET_PAGAMENTO, ticketDisponibili) : 0
  // con i ticket la parte in contanti può essere zero (campo vuoto = 0 €)
  const cent = ticket > 0 && importo.trim() === '' ? 0 : parseEuroToCent(importo)
  const totale = (Number.isFinite(cent) ? cent : 0) + ticket * VALORE_TICKET_CENT
  const valido = Number.isFinite(cent) && cent >= 0 && totale > 0 && !!foto

  function scegliFoto(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setFoto(f)
    setAnteprima((vecchia) => {
      if (vecchia) URL.revokeObjectURL(vecchia)
      return URL.createObjectURL(f)
    })
  }

  return (
    <Modale titolo="Registra una spesa" onChiudi={onChiudi}>
      <div className="space-y-4">
        <CampoImporto
          valore={importo}
          onChange={setImporto}
          label={conTicket ? 'Pagato in contanti (€)' : 'Importo (€)'}
        />
        {conTicket ? (
          <div className="rounded-2xl bg-white border-2 border-stone-200 p-3 space-y-2">
            <CampoTicket
              valore={ticket}
              onChange={setTicket}
              max={maxTicket}
              label="Pagato con ticket Edenred"
              aiuto={`Solo se hai usato la carta Edenred. Massimo ${MAX_TICKET_PAGAMENTO} ticket per pagamento · disponibili ${ticketDisponibili}.`}
            />
            {ticket > 0 ? (
              <p className="text-stone-600 text-sm font-semibold">
                Totale scontrino: {formattaEuro(totale)}
                {cent > 0 ? ` (${formattaEuro(cent)} contanti + ${formattaEuro(ticket * VALORE_TICKET_CENT)} ticket)` : ' (tutto in ticket)'}
              </p>
            ) : null}
          </div>
        ) : null}
        <CampoSelect
          label="Tipologia di spesa"
          valore={categoria}
          onChange={setCategoria}
          opzioni={CATEGORIE.map((c) => ({ value: c.id, label: c.nome }))}
        />
        <CampoSelect label="Chi ha pagato" valore={persona} onChange={setPersona} opzioni={PERSONE} />
        <CampoTesto label="Nota (facoltativa)" valore={nota} onChange={setNota} />

        <div>
          <label className="block font-semibold text-stone-700 mb-1.5">
            Foto dello scontrino <span className="text-red-500">*</span>
          </label>
          {anteprima ? (
            <div className="relative">
              <img src={anteprima} alt="scontrino" className="w-full max-h-56 object-contain rounded-2xl border border-stone-200 bg-white" />
              <label className="absolute bottom-2 right-2 bg-white/90 rounded-full px-3 py-1.5 text-sm font-semibold text-stone-600 shadow cursor-pointer">
                Rifai foto
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={scegliFoto} />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {/* "capture=environment": su telefono/tablet apre la fotocamera (posteriore) */}
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-salvia/40 bg-salvia-tenue py-6 cursor-pointer text-salvia-scuro font-bold">
                <Camera size={30} strokeWidth={2.2} />
                <span>Scatta foto</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={scegliFoto} />
              </label>
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 bg-white py-6 cursor-pointer text-stone-500 font-semibold">
                <IconaGalleria size={28} strokeWidth={2.2} />
                <span>Dalla galleria</span>
                <input type="file" accept="image/*" className="hidden" onChange={scegliFoto} />
              </label>
            </div>
          )}
          <p className="text-stone-400 text-xs mt-1.5">
            Su telefono e tablet, “Scatta foto” apre direttamente la fotocamera.
          </p>
        </div>

        <button
          disabled={!valido || attesa}
          onClick={async () => {
            setAttesa(true)
            await onConferma({ importoCent: cent, ticket, categoria, persona, nota: nota || null, foto })
          }}
          className="w-full rounded-2xl bg-terracotta text-white font-bold py-4 text-lg disabled:opacity-40 active:scale-95 transition-transform"
        >
          {attesa ? 'Salvo…' : `Registra spesa ${valido ? formattaEuro(totale) : ''}`}
        </button>
        {!foto ? <p className="text-stone-400 text-xs text-center">La foto dello scontrino è obbligatoria.</p> : null}
      </div>
    </Modale>
  )
}

function VisoreScontrino({ url, onChiudi }) {
  return (
    <div className="fixed inset-0 z-40 bg-black/90 flex items-center justify-center p-4" onClick={onChiudi}>
      <button className="absolute top-4 right-4 text-white p-2" onClick={onChiudi} aria-label="Chiudi">
        <X size={28} />
      </button>
      <img src={url} alt="scontrino" className="max-w-full max-h-full object-contain rounded-xl" />
    </div>
  )
}

// Importo leggibile di un movimento: contanti, ticket o entrambi ("12,00 € + 4 ticket").
function importoMovimento(m) {
  const t = m.ticket || 0
  if (!t) return formattaEuro(m.importoCent)
  const tk = `${t} ticket`
  return m.importoCent > 0 ? `${formattaEuro(m.importoCent)} + ${tk}` : tk
}

function RigaMovimento({ m, onScontrino, onElimina, puoGestire }) {
  const entrata = m.tipo === 'entrata'
  const ricaricaTicket = entrata && (m.ticket || 0) > 0 && m.importoCent === 0
  const cat = !entrata ? categoriaById(m.categoria) : null
  return (
    <li className="py-2.5 flex items-center gap-3">
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
        style={{ backgroundColor: entrata ? '#7C9A6B' : cat?.colore || '#C97B4A' }}
      >
        {ricaricaTicket ? <Ticket size={18} /> : entrata ? <Plus size={18} /> : <Minus size={18} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-stone-800 leading-tight truncate">
          {ricaricaTicket ? 'Ricarica ticket Edenred' : entrata ? 'Aggiunta in cassa' : cat?.nome}
          {m.persona ? <span className="text-stone-400 font-semibold"> · {m.persona}</span> : null}
        </p>
        <p className="text-stone-400 text-xs truncate">
          {dataLeggibile(m.data)} · {oraLeggibile(m.data)}
          {m.nota ? ` · ${m.nota}` : ''}
        </p>
      </div>
      {m.scontrino ? (
        <button onClick={() => onScontrino(m)} className="text-salvia-scuro shrink-0 p-1.5" aria-label="Vedi scontrino">
          <Receipt size={20} />
        </button>
      ) : null}
      <span className={`font-bold whitespace-nowrap ${entrata ? 'text-salvia-scuro' : 'text-terracotta'}`}>
        {entrata ? '+' : '−'}
        {importoMovimento(m)}
      </span>
      {/* le ricariche (soldi e ticket) le può eliminare solo chi può ricaricare */}
      {!entrata || puoGestire ? (
        <button onClick={() => onElimina(m)} className="text-stone-300 hover:text-red-400 shrink-0 p-1" aria-label="Elimina">
          <Trash2 size={16} />
        </button>
      ) : (
        <span className="w-6 shrink-0" />
      )}
    </li>
  )
}

function CardMeseArchivio({ r, onScontrino, onElimina, puoGestire }) {
  return (
    <div className="rounded-3xl bg-white shadow-card p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-bold text-stone-800 capitalize">{r.label}</h3>
        <span className="text-terracotta font-bold">−{formattaEuro(r.spesoTotale)}</span>
      </div>
      <p className="text-stone-400 text-sm mb-3">
        {r.ticketUsati > 0
          ? `Contanti ${formattaEuro(r.speso)} + ${r.ticketUsati} ticket (${formattaEuro(r.ticketUsati * VALORE_TICKET_CENT)}) · `
          : ''}
        Aggiunto {formattaEuro(r.aggiunto)} · saldo a fine mese{' '}
        <b className="text-salvia-scuro">{formattaEuro(r.saldoFine)}</b>
      </p>
      <GraficoCategorie dati={r.datiCategorie} totaleCent={r.spesoTotale} etichetta="Speso" />
      <details className="mt-3">
        <summary className="cursor-pointer text-stone-500 font-semibold text-sm select-none">
          Vedi i {r.movimenti.length} movimenti
        </summary>
        <ul className="divide-y divide-stone-100 mt-1">
          {r.movimenti.map((m) => (
            <RigaMovimento key={m.id} m={m} onScontrino={onScontrino} onElimina={onElimina} puoGestire={puoGestire} />
          ))}
        </ul>
      </details>
    </div>
  )
}

function ArchivioOverlay({ mesi, onChiudi, onScontrino, onElimina, puoGestire }) {
  return (
    <div className="fixed inset-0 z-30 bg-crema overflow-y-auto">
      <header className="safe-top sticky top-0 bg-crema/90 backdrop-blur border-b border-stone-200/60 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-2">
          <button onClick={onChiudi} className="p-1 text-stone-500" aria-label="Chiudi archivio">
            <ChevronLeft size={26} />
          </button>
          <h2 className="font-display text-xl font-bold text-stone-800">Archivio mesi</h2>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-4 pb-10 space-y-4 safe-bottom">
        {mesi.length === 0 ? (
          <p className="text-stone-400 text-sm rounded-3xl bg-white shadow-card p-5">
            Ancora nessun mese archiviato. I mesi passati appariranno qui con il totale speso e il
            grafico per categoria.
          </p>
        ) : (
          mesi.map((r) => (
            <CardMeseArchivio key={r.mese} r={r} onScontrino={onScontrino} onElimina={onElimina} puoGestire={puoGestire} />
          ))
        )}
      </div>
    </div>
  )
}

// ── Controllo scontrini (solo per chi è abilitato in costanti.js) ───────────
// Ogni foto è affiancata dall'importo DICHIARATO da chi ha fatto la spesa, così
// basta un'occhiata per vedere se coincide con il totale stampato sullo scontrino.
function SchedaControllo({ m, url, onIngrandisci }) {
  const cat = categoriaById(m.categoria)
  return (
    <div className="rounded-2xl bg-white shadow-card overflow-hidden flex flex-col">
      <button
        onClick={() => onIngrandisci(url)}
        disabled={!url}
        className="bg-stone-100 aspect-[3/4] flex items-center justify-center"
      >
        {url ? (
          <img src={url} alt={`scontrino ${formattaEuro(m.importoCent)}`} className="w-full h-full object-cover" />
        ) : (
          <span className="text-stone-400 text-xs font-semibold px-2 text-center">Foto non disponibile</span>
        )}
      </button>
      <div className="p-3">
        <p className="text-stone-400 font-semibold uppercase text-[10px] tracking-wide">Dichiarato</p>
        <p className="font-display font-bold text-2xl text-terracotta leading-tight">
          {formattaEuro(totaleSpesaCent(m))}
        </p>
        {m.ticket ? (
          <p className="text-stone-500 text-xs font-semibold">
            {formattaEuro(m.importoCent)} contanti + {m.ticket} ticket
          </p>
        ) : null}
        <p className="text-stone-500 text-xs font-semibold mt-1 truncate">
          {m.persona || '—'} · <span style={{ color: cat.colore }}>{cat.nome}</span>
        </p>
        <p className="text-stone-400 text-xs truncate">{dataLeggibile(m.data)}</p>
        {m.nota ? <p className="text-stone-400 text-xs truncate">{m.nota}</p> : null}
      </div>
    </div>
  )
}

function ControlloScontriniOverlay({ movimenti, onChiudi, onIngrandisci }) {
  const [urls, setUrls] = useState(new Map())
  const [caricato, setCaricato] = useState(false)

  const conFoto = useMemo(() => movimenti.filter((m) => m.scontrino), [movimenti])

  useEffect(() => {
    let vivo = true
    let creati = []
    urlScontrini(conFoto)
      .then((mappa) => {
        if (!vivo) return
        creati = [...mappa.values()].filter((u) => u.startsWith('blob:'))
        setUrls(mappa)
      })
      .catch(() => {})
      .finally(() => {
        if (vivo) setCaricato(true)
      })
    return () => {
      vivo = false
      creati.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [conFoto])

  const totale = conFoto.reduce((s, m) => s + totaleSpesaCent(m), 0)

  return (
    <div className="fixed inset-0 z-30 bg-crema overflow-y-auto">
      <header className="safe-top sticky top-0 bg-crema/90 backdrop-blur border-b border-stone-200/60 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-2">
          <button onClick={onChiudi} className="p-1 text-stone-500" aria-label="Chiudi controllo scontrini">
            <ChevronLeft size={26} />
          </button>
          <h2 className="font-display text-xl font-bold text-stone-800">Controllo scontrini</h2>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-4 pb-10 safe-bottom">
        <p className="text-stone-500 text-sm mb-4">
          {conFoto.length} {conFoto.length === 1 ? 'scontrino' : 'scontrini'} · totale dichiarato{' '}
          <b className="text-terracotta">{formattaEuro(totale)}</b>. Tocca una foto per ingrandirla e
          confrontarla con l’importo.
        </p>
        {!caricato ? (
          <p className="text-stone-400 text-sm">Carico le foto…</p>
        ) : conFoto.length === 0 ? (
          <p className="text-stone-400 text-sm rounded-3xl bg-white shadow-card p-5">
            Nessuno scontrino da controllare. Le foto si cancellano da sole dopo circa 3 mesi.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {conFoto.map((m) => (
              <SchedaControllo key={m.id} m={m} url={urls.get(m.id)} onIngrandisci={onIngrandisci} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Cassa() {
  const { user, pronto, signOut } = useAuth()
  const nomeLoggato = nomeUtente(user?.email)
  const [movimenti, setMovimenti] = useState([])
  const [caricato, setCaricato] = useState(false)
  const [modale, setModale] = useState(null)
  const [scontrinoAperto, setScontrinoAperto] = useState(null)
  const [archivioAperto, setArchivioAperto] = useState(false)
  const [controlloAperto, setControlloAperto] = useState(false)
  const [ticketOn, setTicketOn] = useState(false)
  const puoControllare = puoControllareScontrini(user?.email)
  // senza cloud (dati solo su questo dispositivo) non c'è login: tutto permesso
  const puoGestire = !cloud || puoRicaricare(user?.email)

  useEffect(() => {
    ticketAttivi().then(setTicketOn)
  }, [])

  const ricarica = useCallback(async () => {
    try {
      setMovimenti(await listaMovimenti())
    } catch {
      // rete assente: mantieni i dati già mostrati
    } finally {
      setCaricato(true)
    }
  }, [])

  useEffect(() => {
    ricarica()
    pulisciVecchie().catch(() => {})
    const unsub = sottoscrivi(ricarica)
    const onVis = () => {
      if (document.visibilityState === 'visible') ricarica()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      unsub()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ricarica])

  const saldoCent = useMemo(
    () => movimenti.reduce((s, m) => s + (m.tipo === 'entrata' ? m.importoCent : -m.importoCent), 0),
    [movimenti],
  )
  const mese = meseCorrente()
  const usciteMese = useMemo(
    () => movimenti.filter((m) => m.tipo === 'uscita' && meseDi(m.data) === mese),
    [movimenti, mese],
  )
  // spese del mese = contanti + valore dei ticket usati
  const speseMeseCent = usciteMese.reduce((s, m) => s + totaleSpesaCent(m), 0)
  const ticketMese = usciteMese.reduce((s, m) => s + (m.ticket || 0), 0)
  const datiCategorie = datiPerCategoria(usciteMese)
  const ticketRimasti = useMemo(() => saldoTicket(movimenti), [movimenti])
  const movimentiMese = useMemo(
    () => movimenti.filter((m) => meseDi(m.data) === mese),
    [movimenti, mese],
  )
  // mesi precedenti (archivio): tutto tranne il mese in corso
  const mesiArchivio = useMemo(
    () => riepilogoMesi(movimenti).filter((r) => r.mese !== mese),
    [movimenti, mese],
  )

  async function aggiungiEntrata(dati) {
    try {
      await aggiungi({ tipo: 'entrata', ...dati })
      setModale(null)
      ricarica()
    } catch {
      window.alert('Non riesco a salvare: controlla la connessione.')
    }
  }
  async function caricaTicket(dati) {
    try {
      await aggiungi({ tipo: 'entrata', ...dati })
      setModale(null)
      ricarica()
    } catch {
      window.alert('Non riesco a salvare la ricarica: controlla la connessione.')
    }
  }
  async function aggiungiSpesa({ foto, ...dati }) {
    try {
      await aggiungi({ tipo: 'uscita', ...dati }, foto)
      setModale(null)
      ricarica()
    } catch {
      window.alert('Non riesco a salvare la spesa: controlla la connessione.')
    }
  }
  async function rimuovi(m) {
    if (!window.confirm('Eliminare questo movimento? L’operazione non si può annullare.')) return
    try {
      await elimina(m)
      ricarica()
    } catch {
      window.alert('Non riesco a eliminare: controlla la connessione.')
    }
  }
  // { url, mio }: "mio" = l'URL blob è stato creato qui e va revocato alla chiusura.
  // Gli URL che arrivano dalla galleria di controllo appartengono invece all'overlay.
  async function apriScontrino(m) {
    const url = await urlScontrino(m)
    if (url) setScontrinoAperto({ url, mio: true })
    else window.alert('Foto non disponibile (forse è stata cancellata dopo 3 mesi).')
  }
  function esporta() {
    const blob = new Blob([JSON.stringify({ esportato: new Date().toISOString(), movimenti }, null, 2)], {
      type: 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `cassa-${mese}.json`
    a.click()
  }

  // Soglia di riordino: sotto i 50 € si avvisa di chiedere altri soldi.
  const SOGLIA_AVVISO_CENT = 50_00
  const cassaVuota = saldoCent <= 0
  const saldoBasso = saldoCent <= SOGLIA_AVVISO_CENT

  return (
    <div className="min-h-screen flex flex-col bg-crema">
      <header className="safe-top sticky top-0 z-10 bg-crema/90 backdrop-blur border-b border-stone-200/60">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-salvia-tenue text-salvia-scuro shrink-0">
            <Wallet size={26} strokeWidth={2.2} />
          </div>
          <div className="leading-tight min-w-0">
            <h1 className="font-display text-2xl font-bold text-salvia-scuro truncate">Famiglia Dolce</h1>
            <p className="text-stone-500 font-semibold text-sm -mt-0.5 truncate">
              Cassa{nomeLoggato ? ` · ${nomeLoggato}` : ''}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <a
              href={`${BASE}index.html`}
              className="inline-flex items-center gap-1.5 text-stone-500 font-semibold text-sm bg-white rounded-full px-3 py-1.5 shadow-card"
            >
              <Coffee size={16} /> <span className="hidden sm:inline">Colazioni</span>
            </a>
            {pronto ? (
              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 text-stone-500 font-semibold text-sm bg-white rounded-full px-3 py-1.5 shadow-card"
                aria-label="Esci"
              >
                <LogOut size={16} /> <span className="hidden sm:inline">Esci</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-4 pb-10 space-y-5">
        <div className="rounded-3xl bg-white shadow-card p-5 sm:p-6 text-center">
          <p className="text-stone-400 font-semibold uppercase text-xs tracking-wide">In cassa</p>
          <p className={`font-display font-bold text-5xl mt-1 ${saldoBasso ? 'text-red-500' : 'text-salvia-scuro'}`}>
            {formattaEuro(saldoCent)}
          </p>
          <p className="text-stone-500 text-sm mt-2">
            Spese di <span className="capitalize">{nomeMese(mese)}</span>: <span className="font-bold">{formattaEuro(speseMeseCent)}</span>
            {ticketMese > 0 ? (
              <span className="text-stone-400"> (di cui {formattaEuro(ticketMese * VALORE_TICKET_CENT)} in ticket)</span>
            ) : null}
          </p>
          {cassaVuota ? (
            <p className="text-red-500 text-sm font-semibold mt-1">Attenzione: la cassa è a zero o in negativo.</p>
          ) : saldoBasso ? (
            <p className="text-red-500 text-sm font-semibold mt-1">Attenzione: chiedere soldi da aggiungere.</p>
          ) : null}
        </div>

        {ticketOn ? (
          <div className="rounded-3xl bg-white shadow-card p-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-salvia-tenue text-salvia-scuro shrink-0">
              <Ticket size={22} strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-stone-400 font-semibold uppercase text-xs tracking-wide">Ticket Edenred</p>
              <p className={`font-display font-bold text-2xl ${ticketRimasti <= SOGLIA_TICKET_BASSI ? 'text-red-500' : 'text-stone-800'}`}>
                {ticketRimasti} ticket <span className="text-stone-400 text-base font-semibold">= {formattaEuro(ticketRimasti * VALORE_TICKET_CENT)}</span>
              </p>
              {ticketRimasti <= SOGLIA_TICKET_BASSI ? (
                <p className="text-red-500 text-xs font-semibold">Ticket quasi finiti: avvisare Flavio.</p>
              ) : (
                <p className="text-stone-400 text-xs">Se paghi con la carta Edenred, indicalo quando registri la spesa.</p>
              )}
            </div>
            {puoGestire ? (
              <button
                onClick={() => setModale('ticket')}
                className="shrink-0 rounded-2xl bg-salvia-tenue text-salvia-scuro font-bold text-sm px-3 py-2 active:scale-95 transition-transform"
              >
                + Ricarica
              </button>
            ) : null}
          </div>
        ) : null}

        {/* "Aggiungi soldi" solo per chi può ricaricare (EMAIL_RICARICHE); gli altri vedono solo la spesa */}
        <div className={`grid gap-3 ${puoGestire ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {puoGestire ? (
            <button
              onClick={() => setModale('aggiungi')}
              className="rounded-3xl bg-salvia text-white shadow-card py-5 flex flex-col items-center gap-1 active:scale-95 transition-transform"
            >
              <Plus size={30} strokeWidth={2.5} />
              <span className="font-bold text-lg">Aggiungi soldi</span>
            </button>
          ) : null}
          <button
            onClick={() => setModale('spesa')}
            className="rounded-3xl bg-terracotta text-white shadow-card py-5 flex flex-col items-center gap-1 active:scale-95 transition-transform"
          >
            <Minus size={30} strokeWidth={2.5} />
            <span className="font-bold text-lg">Registra spesa</span>
          </button>
        </div>

        <div className="rounded-3xl bg-white shadow-card p-5">
          <h2 className="font-display text-xl font-bold text-stone-700 mb-3">Spese per tipologia</h2>
          <GraficoCategorie dati={datiCategorie} totaleCent={speseMeseCent} />
        </div>

        <div className="rounded-3xl bg-white shadow-card p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-xl font-bold text-stone-700">Movimenti del mese</h2>
            {movimenti.length ? (
              <button onClick={esporta} className="inline-flex items-center gap-1.5 text-stone-500 font-semibold text-sm">
                <Download size={16} /> Esporta
              </button>
            ) : null}
          </div>
          {!caricato ? (
            <p className="text-stone-400 text-sm">Carico…</p>
          ) : movimentiMese.length === 0 ? (
            <p className="text-stone-400 text-sm">Nessun movimento questo mese. Aggiungi soldi o registra una spesa.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {movimentiMese.map((m) => (
                <RigaMovimento key={m.id} m={m} onScontrino={apriScontrino} onElimina={rimuovi} puoGestire={puoGestire} />
              ))}
            </ul>
          )}
        </div>

        {puoControllare ? (
          <button
            onClick={() => setControlloAperto(true)}
            className="w-full rounded-3xl bg-white shadow-card p-4 flex items-center justify-center gap-2 font-bold text-stone-600 active:scale-95 transition-transform"
          >
            <ScanSearch size={20} className="text-terracotta" /> Controllo scontrini
          </button>
        ) : null}

        {/* bozze dei suggerimenti AI da approvare + stato di lettura (solo Flavio) */}
        {cloud && puoControllare ? <PannelloAvvisi email={user?.email} /> : null}

        <button
          onClick={() => setArchivioAperto(true)}
          className="w-full rounded-3xl bg-white shadow-card p-4 flex items-center justify-center gap-2 font-bold text-stone-600 active:scale-95 transition-transform"
        >
          <Archive size={20} className="text-salvia-scuro" /> Archivio mesi precedenti
        </button>

        <p className="text-stone-400 text-xs text-center px-4 leading-relaxed">
          {cloud
            ? 'Cassa condivisa: i dati e gli scontrini sono nel cloud (Supabase) e visibili a tutti gli utenti. Le foto si cancellano da sole dopo 3 mesi.'
            : 'I dati sono salvati solo su questo dispositivo. Usa “Esporta” per una copia.'}
        </p>
      </main>

      {modale === 'aggiungi' && puoGestire ? (
        <ModaleEntrata onChiudi={() => setModale(null)} onConferma={aggiungiEntrata} personaDefault={nomeLoggato} />
      ) : null}
      {modale === 'spesa' ? (
        <ModaleSpesa
          onChiudi={() => setModale(null)}
          onConferma={aggiungiSpesa}
          personaDefault={nomeLoggato}
          ticketDisponibili={ticketOn ? ticketRimasti : null}
        />
      ) : null}
      {modale === 'ticket' && puoGestire ? (
        <ModaleTicket onChiudi={() => setModale(null)} onConferma={caricaTicket} personaDefault={nomeLoggato} />
      ) : null}
      {archivioAperto ? (
        <ArchivioOverlay
          mesi={mesiArchivio}
          onChiudi={() => setArchivioAperto(false)}
          onScontrino={apriScontrino}
          onElimina={rimuovi}
          puoGestire={puoGestire}
        />
      ) : null}
      {controlloAperto && puoControllare ? (
        <ControlloScontriniOverlay
          movimenti={movimenti}
          onChiudi={() => setControlloAperto(false)}
          onIngrandisci={(url) => setScontrinoAperto({ url, mio: false })}
        />
      ) : null}
      {/* suggerimenti del controllo AI: pop-up una volta la mattina e una la sera */}
      {cloud && user?.email && !puoGestire ? (
        <PopupAvvisi
          email={user.email}
          occupato={modale !== null || archivioAperto || scontrinoAperto !== null}
        />
      ) : null}
      {scontrinoAperto ? (
        <VisoreScontrino
          url={scontrinoAperto.url}
          onChiudi={() => {
            if (scontrinoAperto.mio && scontrinoAperto.url.startsWith('blob:')) {
              URL.revokeObjectURL(scontrinoAperto.url)
            }
            setScontrinoAperto(null)
          }}
        />
      ) : null}
    </div>
  )
}
