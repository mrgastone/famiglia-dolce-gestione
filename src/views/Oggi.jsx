import { CalendarDays, Palmtree } from 'lucide-react'
import profili from '../data/profili.json'
import ProfiloColazione from '../components/ProfiloColazione.jsx'
import PromemoriaSpesa from '../components/PromemoriaSpesa.jsx'
import { settimanaDelCiclo, chiaveGiorno, nomeGiorno, dataLeggibile } from '../lib/settimana.js'
import { menuAttivo } from '../lib/menuAttivo.js'
import { pausaIl, giornoDiRipresa, giornoMese } from '../lib/pausa.js'

function colazioniDel(data) {
  const { colazioni } = menuAttivo(data)
  return colazioni[String(settimanaDelCiclo(data))]?.[chiaveGiorno(data)] ?? {}
}

// Pausa vacanze (src/data/pausa.json): niente colazioni da preparare. Si mostrano il periodo,
// il giorno in cui si riparte e, a richiesta, le colazioni di quel giorno (per prepararsi).
function CardPausa({ pausa }) {
  const ripresa = giornoDiRipresa(pausa)
  const { stagione } = menuAttivo(ripresa)
  const quando = ripresa.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  const colazioniRipresa = colazioniDel(ripresa)
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-azzurro text-white shadow-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 shrink-0">
            <Palmtree size={26} strokeWidth={2.2} />
          </span>
          <div className="leading-tight min-w-0">
            <h2 className="font-display text-2xl font-bold">{pausa.titolo}</h2>
            <p className="text-white/90 font-semibold">
              {pausa.dove} · dal {giornoMese(pausa.dal)} al {giornoMese(pausa.fino)}
            </p>
          </div>
        </div>
        <p className="mt-3 leading-snug text-white/95">{pausa.testo}</p>
        <p className="mt-3 font-bold bg-white/15 rounded-2xl px-3 py-2 leading-snug">
          Si riparte {quando} con le colazioni di {stagione.etichetta}.
        </p>
      </div>

      <details className="rounded-3xl bg-white shadow-card p-4 sm:p-5">
        <summary className="cursor-pointer font-bold text-salvia-scuro select-none">
          Vedi le colazioni di {quando}
        </summary>
        <div className="grid gap-4 sm:grid-cols-2 mt-4">
          {profili.map((profilo) => (
            <ProfiloColazione key={profilo.id} profilo={profilo} colazione={colazioniRipresa[profilo.id]} />
          ))}
        </div>
      </details>
    </div>
  )
}

export default function Oggi() {
  const oggi = new Date()
  const { stagione } = menuAttivo(oggi)
  const settimana = settimanaDelCiclo(oggi)
  const giorno = chiaveGiorno(oggi)
  const pausa = pausaIl(oggi)
  const colazioniOggi = pausa ? {} : colazioniDel(oggi)

  return (
    <section className="space-y-5">
      {/* Promemoria spesa nei giorni di martedì e venerdì (non se il giro cade tutto in pausa) */}
      <PromemoriaSpesa />

      {/* Data odierna + settimana del ciclo */}
      <div className="rounded-3xl bg-white shadow-card p-5 sm:p-6">
        <p className="text-stone-500 font-semibold capitalize">{dataLeggibile(oggi)}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-salvia-scuro">
          <CalendarDays size={24} strokeWidth={2.2} className="shrink-0" />
          <span className="font-display text-2xl sm:text-3xl font-bold">
            {pausa ? 'In vacanza' : `Settimana ${settimana}`}
          </span>
          <span className="text-stone-400 font-bold text-2xl sm:text-3xl">·</span>
          <span className="font-display text-2xl sm:text-3xl font-bold">{nomeGiorno(giorno)}</span>
        </div>
        <p className="text-stone-400 text-sm font-semibold mt-1">{stagione.etichetta}</p>
      </div>

      {pausa ? (
        <CardPausa pausa={pausa} />
      ) : (
        /* Due card affiancate (in colonna su mobile) */
        <div className="grid gap-4 sm:grid-cols-2">
          {profili.map((profilo) => (
            <ProfiloColazione key={profilo.id} profilo={profilo} colazione={colazioniOggi[profilo.id]} />
          ))}
        </div>
      )}
    </section>
  )
}
