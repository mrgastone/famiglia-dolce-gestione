import { useCallback, useEffect, useState } from 'react'
import { Bot, Check, Lightbulb, Send, Sparkles, Trash2, Undo2, X } from 'lucide-react'
import { caricaAvvisi, daMostrare, eliminaAvviso, fasciaDi, impostaAttivo, segnaLetti } from '../avvisi.js'
import { nomeUtente } from '../costanti.js'

function giornoOra(iso) {
  const d = new Date(iso)
  return `${d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })} ${d.toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

// Ricontrolla all'apertura e ogni volta che l'app torna in primo piano
// (su iPhone l'app resta aperta in background: la sera va riproposto senza ricaricare).
function useAvvisi() {
  const [avvisi, setAvvisi] = useState([])
  const ricarica = useCallback(async () => {
    setAvvisi(await caricaAvvisi())
  }, [])
  useEffect(() => {
    ricarica()
    const onVis = () => {
      if (document.visibilityState === 'visible') ricarica()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [ricarica])
  return [avvisi, ricarica]
}

// ── Pop-up per chi riceve i suggerimenti (Natasha) ──────────────────────────
// `occupato` = c'è un modulo aperto (es. sta registrando una spesa): il pop-up aspetta.
export function PopupAvvisi({ email, occupato }) {
  const [avvisi] = useAvvisi()
  const [chiusi, setChiusi] = useState(() => new Set())
  const fascia = fasciaDi()
  const lista = daMostrare(avvisi, email, fascia).filter((a) => !chiusi.has(`${a.id}-${fascia}`))

  if (occupato || !lista.length) return null

  function chiudi() {
    setChiusi((s) => new Set([...s, ...lista.map((a) => `${a.id}-${fascia}`)]))
    segnaLetti(
      lista.map((a) => a.id),
      email,
      fascia,
    ).catch(() => {})
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titolo-avvisi-ai"
        className="bg-crema w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto safe-bottom"
      >
        <div className="p-5 pb-3 flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-salvia-tenue text-salvia-scuro flex items-center justify-center shrink-0">
            <Sparkles size={22} strokeWidth={2.2} />
          </div>
          <div className="flex-1 leading-tight min-w-0">
            <h3 id="titolo-avvisi-ai" className="font-display text-xl font-bold text-stone-800">
              Il consiglio di oggi
            </h3>
            <p className="text-stone-500 text-sm font-semibold mt-1 flex items-start gap-1.5">
              <Bot size={15} className="shrink-0 mt-0.5" /> Messaggio automatico generato
              dall&apos;intelligenza artificiale
            </p>
          </div>
          <button onClick={chiudi} className="text-stone-400 p-1 shrink-0" aria-label="Chiudi">
            <X size={24} />
          </button>
        </div>

        <ul className="px-5 space-y-2.5">
          {lista.map((a) => (
            <li key={a.id} className="rounded-2xl bg-white shadow-card p-4 flex gap-3">
              <Lightbulb size={20} className="text-terracotta shrink-0 mt-0.5" />
              <p className="text-stone-700 leading-snug whitespace-pre-line">{a.testo}</p>
            </li>
          ))}
        </ul>

        <div className="p-5 pt-4">
          <p className="text-stone-500 text-sm text-center mb-3">
            Grazie di cuore per tutto quello che fai per la famiglia 💛
          </p>
          <button
            onClick={chiudi}
            className="w-full rounded-2xl bg-salvia text-white font-bold py-4 text-lg active:scale-95 transition-transform"
          >
            Ok, grazie!
          </button>
          <p className="text-stone-400 text-xs text-center mt-2">
            Al massimo un consiglio al giorno: compare la mattina e di nuovo la sera.
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Pannello per Flavio: bozze da approvare, inviati, letture ───────────────
function Lettura({ a, fascia }) {
  const l = a.letture.find((x) => x.email === a.per && x.fascia === fascia)
  const nome = fascia === 'mattina' ? 'Mattina' : 'Sera'
  return l ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-salvia-tenue text-salvia-scuro px-2 py-0.5">
      <Check size={12} strokeWidth={3} /> {nome} {giornoOra(l.il)}
    </span>
  ) : (
    <span className="rounded-full bg-stone-100 text-stone-400 px-2 py-0.5">{nome} —</span>
  )
}

export function PannelloAvvisi({ email }) {
  const [avvisi, ricarica] = useAvvisi()
  const [attesa, setAttesa] = useState(null)
  const io = (email || '').toLowerCase()
  const altrui = avvisi.filter((a) => a.per && a.per !== io)
  if (!altrui.length) return null

  const bozze = altrui.filter((a) => !a.attivo)
  const inviati = altrui.filter((a) => a.attivo) // in ordine di arrivo: il primo non letto è il prossimo
  const letti = inviati.filter((a) => a.letture.some((l) => l.email === a.per)).length

  async function esegui(id, fn) {
    setAttesa(id)
    try {
      await fn()
      await ricarica()
    } catch {
      window.alert('Non riesco a salvare: controlla la connessione.')
    } finally {
      setAttesa(null)
    }
  }
  async function inviaTutte() {
    setAttesa('tutte')
    try {
      for (const a of bozze) await impostaAttivo(a.id, true)
      await ricarica()
    } catch {
      window.alert('Non riesco a inviare: controlla la connessione.')
    } finally {
      setAttesa(null)
    }
  }

  const btn =
    'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold disabled:opacity-40 active:scale-95 transition-transform'

  return (
    <div className="rounded-3xl bg-white shadow-card p-5">
      <h2 className="font-display text-xl font-bold text-stone-700 flex items-center gap-2">
        <Sparkles size={20} className="text-salvia-scuro" /> Suggerimenti AI
      </h2>
      <p className="text-stone-400 text-xs mt-1 mb-3 leading-relaxed">
        Li scrive Claude (consigli sull&apos;app, sulle colazioni e sulle novità dei controlli). Le
        bozze arrivano solo quando premi «Invia». Al massimo un messaggio al giorno, in ordine,
        come pop-up la mattina e di nuovo la sera, con la scritta «Messaggio automatico generato
        dall&apos;intelligenza artificiale».
      </p>

      {bozze.length ? (
        <div className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-stone-500 font-semibold text-sm">Da approvare ({bozze.length})</p>
            {bozze.length > 1 ? (
              <button
                onClick={inviaTutte}
                disabled={attesa !== null}
                className={`${btn} bg-salvia text-white`}
              >
                <Send size={14} /> Invia tutti a {nomeUtente(bozze[0].per)}
              </button>
            ) : null}
          </div>
          <ul className="space-y-2">
            {bozze.map((a) => (
              <li key={a.id} className="rounded-2xl border-2 border-dashed border-stone-200 p-3">
                <p className="text-stone-700 text-sm leading-snug whitespace-pre-line">{a.testo}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-stone-400 text-xs">Per {nomeUtente(a.per)}</span>
                  <button
                    onClick={() => esegui(a.id, () => impostaAttivo(a.id, true))}
                    disabled={attesa !== null}
                    className={`${btn} bg-salvia-tenue text-salvia-scuro ml-auto`}
                  >
                    <Send size={14} /> Invia
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Eliminare questa bozza?')) esegui(a.id, () => eliminaAvviso(a.id))
                    }}
                    disabled={attesa !== null}
                    className={`${btn} text-stone-400`}
                    aria-label="Elimina bozza"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {inviati.length ? (
        <details>
          <summary className="cursor-pointer text-stone-500 font-semibold text-sm select-none">
            Inviati {inviati.length} · già visti {letti}
          </summary>
          <ul className="space-y-2 mt-2">
            {inviati.map((a) => (
              <li key={a.id} className="rounded-2xl bg-stone-50 p-3">
                <p className="text-stone-600 text-sm leading-snug whitespace-pre-line">{a.testo}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2 text-xs font-semibold">
                  <span className="text-stone-400 mr-1">{nomeUtente(a.per)}:</span>
                  <Lettura a={a} fascia="mattina" />
                  <Lettura a={a} fascia="sera" />
                  <button
                    onClick={() => esegui(a.id, () => impostaAttivo(a.id, false))}
                    disabled={attesa !== null}
                    className={`${btn} text-stone-400 ml-auto`}
                  >
                    <Undo2 size={14} /> Ritira
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  )
}
