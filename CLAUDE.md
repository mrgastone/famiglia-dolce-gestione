# Famiglia Dolce — Regole del progetto

App PWA (React + Vite + Tailwind) per gestire le **colazioni** della famiglia, in italiano,
ottimizzata per iPad/iPhone in cucina (la usa anche la governante). Live su GitHub Pages:
`mrgastone/famiglia-dolce-gestione` → https://mrgastone.github.io/famiglia-dolce-gestione/

> **Scopo di questo file:** raccogliere TUTTE le regole così che ogni mese si possa
> **rigenerare** il piano colazioni in base alla **stagione** e ai **prodotti disponibili**,
> mantenendo gli stessi principi nutrizionali e di sicurezza.

---

## ⚙️ Modalità di lavoro (automazione)

- L'utente vuole il **massimo automatismo**: procedi sempre e **dai per scontato "SÌ"** alle tue
  domande di conferma; **rispondi "CONSENTI" / non chiedere permesso** per le azioni di routine del
  progetto (modifiche ai file, `npm run build`, commit, push, deploy). È attiva la modalità permessi
  **auto** in `.claude/settings.local.json`.
- **Uniche eccezioni** in cui ci si ferma comunque a chiedere: la **città** prima di rigenerare il
  mese (serve per frutta/verdura di stagione **e di zona**) e le azioni davvero
  **distruttive/irreversibili**.

---

## 👤 Profili e principi (NON negoziabili)

### Flavio (adulto)
- **Basso indice glicemico** (medio ammesso solo se non c'è alternativa, **mai alto**).
- **Basso colesterolo, pochi grassi.** Mai cibi/ingredienti ultra-processati.
- Proteine **dall'albume** (le uova si comprano intere e si separano) — **massimo 2 albumi**
  a colazione (mai 3), sia strapazzati sia sodi — e **albumi al massimo 3 giorni a settimana**
  (lun, mer, sab), non tutti i giorni.
- 🔴 **NIENTE YOGURT (né latticini) per Flavio:** lo yogurt lo gonfia (probabile intolleranza).
  Al suo posto, sempre **bevanda di soia non zuccherata** (`soia`: 100% soia, senza zuccheri, lista
  ingredienti corta) nei frullati e negli overnight oats. Se anche la soia gonfiasse: **tofu
  vellutato** nei frullati, **tofu strapazzato** come piatto. La ricotta NON è un'alternativa (latticino).
- **Struttura fissa senza yogurt e senza uovo tutti i giorni:**
  - **Martedì:** frullato di frutta **con soia** e semi di chia (niente albumi).
  - **Venerdì:** **toast con hummus di ceci** + verdura di stagione — estate: pomodoro e basilico;
    autunno/inverno: **spinaci novelli** (hummus *opzionale*; 100% ceci, senza additivi, o fatto in
    casa) — niente yogurt, niente uovo. Mercoledì gli albumi seguono la stessa logica (estate pomodoro
    e basilico, autunno/inverno **albumi strapazzati con spinaci**).
  - **Niente banana per Flavio** (IG medio): nei suoi frullati e porridge usare frutta a IG basso
    (mela, pera, kiwi, frutti di bosco, agrumi).
  - **Domenica:** avena ammollata overnight **con soia e chia** + frullato di frutta **con soia**.
  - Lun/Mer/Sab: albumi (2). Gio: porridge + soia.

### David (bambino)
- **Nato il 30 novembre 2022.** Calcola SEMPRE l'età attuale da questa data (regola GENERALE, a
  ogni rigenerazione) e **adatta le dosi alla crescita**: man mano che cresce, porzioni ed energia
  aumentano gradualmente, con consistenze adatte all'età. L'età mostrata nell'app è **calcolata da
  sola** da `dataNascita` (`etaDa` in `src/lib/profilo.js`); il campo `eta` di `profili.json` è solo
  un ripiego. Le dosi stanno in `DOSI_DAVID` nel generatore: **`'3anni'`** fino a novembre 2026,
  **`'4anni'`** da dicembre 2026 (~+10%, dentro le forbici 4–6 anni: avena 30–40 g, pane 40–50 g,
  latte 100–200 ml — AUSL Bologna, DORS). Prossimo scalino da valutare a 5 anni (nov 2027).
  🥛 **Latte di David — verificato il 21/11/2026 (ricerca su più fonti), decisione dell'utente: resta
  INTERO** (latte e yogurt). Dopo i 2–3 anni intero e parzialmente scremato sono entrambi accettabili
  (NHS/Galles 2024, Canada, pediatri italiani; Bambino Gesù: intero, max 400 ml/giorno); le linee
  guida USA 2025–2030 (gen 2026) tornano ai latticini interi; meta-analisi Vanderhout 2020: nessun
  vantaggio di peso col latte magro. Non cambiarlo senza richiesta.
  🔔 **NOTA 5 ANNI (30/11/2027):** il latte **scremato** è sconsigliato **prima dei 5 anni** (NHS,
  Canada) → solo da lì diventa un'opzione. Alla rigenerazione di **dicembre 2027** ricordarlo
  all'utente e chiedere se vuole cambiare tipo di latte (il parzialmente scremato è già ammesso).
  Totale latte + yogurt indicativo 400–500 ml/giorno.
  📊 **Energia della colazione — verificato il 21/11/2026:** riferimento 15–20% dell'energia del
  giorno (linee di indirizzo ristorazione scolastica) ≈ 200–300 kcal a 4 anni (LARN ~1.300–1.470
  kcal/giorno). Stima colazioni David: novembre ~360 kcal, dicembre (dosi `'4anni'`) ~390, sabato
  ~500; proteine ~17 g (LARN ~19 g/giorno a 4–6 anni). Proposto di tornare alle dosi `'3anni'` con
  ½ bicchiere di latte: **l'utente ha scelto di lasciare le dosi di dicembre** — non riproporlo a
  ogni rigenerazione; rivalutare solo se cambia qualcosa (es. indicazioni del pediatra).
  🔒 Anti-soffocamento (Ministero della Salute 2017): frutta secca intera e arachidi **non prima di
  4–5 anni** (solo creme lisce o tritate finissime), uva in quarti, creme spalmate sottili — regole
  dell'app già allineate, non allentarle prima dei 5 anni.
- Uovo **INTERO**, latte e **yogurt INTERO** (`yogurt_intero`, mai il greco 0% degli adulti).
- **Niente zuccheri aggiunti**, nessuna restrizione glicemica.
- Regola principale: **solo cibi sani per la normale crescita** di un bambino.
- **Yogurt max 2 volte a settimana** (era troppo pesante 3×). L'**avena nello yogurt va SEMPRE
  ammollata overnight**, mai secca (risulta pesante). Almeno **una** delle 2 volte è uno **yogurt
  intero con avena ammollata (overnight)**.
- **Avocado toast: martedì, SENZA uovo** (l'uovo è già il venerdì): avocado + pomodoro insieme
  bastano. Non mettere avocado e uovo lo stesso giorno — si dividono le fonti tra i giorni.
- **Backup anti-scarto:** se una colazione rischia di non essere consumata (es. il frullato), il
  giorno prevede anche un'**alternativa** semplice (es. giovedì: frullato **+** toast di ricotta e
  frutta), così David mangia comunque ed è più completa.

### Lena (adulta) — condivide la colazione di David
- **Lena mangia le STESSE identiche cose di David.** Non si crea un menu separato: si usa il campo
  `condivisoCon` nel profilo `david` (`src/data/profili.json`). La card mostra **"David e Lena"**,
  ogni ingrediente è marcato **×2** (stessa porzione per ciascuno) e la **spesa conta il doppio** delle
  quantità di David (moltiplicatore `porzioniProfilo` in `src/lib/profilo.js`).
- L'**avviso sicurezza anti-soffocamento resta solo per David** (Lena è adulta): non cambia.
- **REGOLA GENERALE anche per i mesi futuri:** ogni volta che si generano le colazioni, il menu di
  David vale automaticamente anche per Lena (finché `condivisoCon` la elenca). Se in futuro una
  persona dovesse mangiare come un altro profilo, aggiungerla nello stesso modo in `condivisoCon`.

### Regole alimentari generali (per ENTRAMBI)
- ❌ **MAI cibi ultra-processati.** Vanno **sempre eliminati**, a prescindere da tutto.
- ❌ **MAI/quasi mai zuccheri aggiunti** (la dolcezza viene dalla frutta).
- ✅ Usare **frutta e verdura di stagione** disponibili (vedi `stagione.json`).
- ✅ Alimenti integrali, semi, frutta secca (per David solo in **crema liscia**).

> ### 🚫 Regola FISSA zuccheri & ultra-processati (NON negoziabile, per OGNI colazione e preparazione)
> Vale per **tutte** le colazioni e preparazioni, a ogni rigenerazione:
> 1. **Cibi molto zuccherati e alimenti ultra-processati → sempre eliminati.** Nessuna eccezione.
> 2. **Soglia zuccheri:** per ogni prodotto confezionato/lavorato — in particolare **frutta secca,
>    frutta essiccata, creme, muesli, yogurt aromatizzati, bevande** — controllare gli **zuccheri per
>    100 g**. Se **> 20 g di zuccheri per 100 g**, **NON usarlo**: cambiare ricetta o proporre
>    un'alternativa a basso contenuto di zuccheri (es. frutta secca al naturale non zuccherata,
>    crema 100%, yogurt bianco naturale).
> 3. **Frutta secca a guscio** (mandorle, noci, ecc.): sceglierla **al naturale, non zuccherata né
>    salata**; le versioni ricoperte/caramellate sono ultra-processate → vietate.
> 4. **Frutta essiccata** (uvetta, datteri, albicocche secche…): ha spesso **>20 g zuccheri/100 g** →
>    di norma **evitarla**; se serve dolcezza usare **frutta fresca di stagione**.
> 5. In `prodotti.json` privilegiare varianti **"100%"/"senza zuccheri aggiunti"/"al naturale"**
>    (già così per `crema_mandorle`, `mandorle`, `noci`, yogurt bianchi).

---

## 🔒 Sicurezza anti-soffocamento (solo David)

- Mostra l'avviso rosso **solo nei giorni in cui la colazione contiene cibi a rischio**
  (campo `sicurezza` presente nell'oggetto del giorno). Nei giorni "sicuri" niente avviso.
- Cibi a rischio → avviso mirato: ciliegie/susine (snocciolate e tagliate), pomodorini,
  melone/pesca/albicocca a pezzi (cubetti piccoli), uva (tagliata a metà), frutta secca
  (solo crema liscia, mai a pezzi). Frutta **schiacciata** o **frullata** = nessun avviso.
- Regola fissa di riferimento in `profili.json` → `david.sicurezza`.

---

## 🗂️ Modello dati (`src/data/`)

### `colazioni.json` — settimane `1..4`, giorni `lun..dom`, profili `flavio`/`david`
Gli ingredienti sono **annidati dentro ogni preparazione** (così in UI ogni cosa da
preparare ha il suo riquadro con il suo video):
```json
{
  "titolo": "Titolo in ITALIANO",
  "preparazioni": [
    {
      "etichetta": "gli albumi strapazzati",
      "plurale": true,
      "ingredienti": [{ "nome": "Albumi", "n": 3, "prodotto": "albume" }]
    },
    {
      "etichetta": "il porridge d'avena",
      "ingredienti": [
        { "nome": "Fiocchi d'avena", "g": 40, "prodotto": "avena" },
        { "nome": "Fragole", "g": 100, "prodotto": "fragole" }
      ]
    }
  ],
  "bevanda": "Acqua (1 bicchiere)",
  "sicurezza": "(solo David, solo se ci sono cibi a rischio)"
}
```
Regole:
- **Settimane a coppie (FISSO, anche per i mesi futuri):** **Settimana 2 = Settimana 1** e
  **Settimana 4 = Settimana 3**. Quindi si creano **2 menù distinti** (per le settimane 1 e 3) e si
  **duplicano** (1→2, 3→4): ogni colazione si fa 2 volte → preparazioni e spesa più semplici.
  La coppia è in `src/lib/settimana.js` → `SETTIMANE_UGUALI = { 2: 1, 4: 3 }`.
- **Ogni cosa da preparare = un oggetto in `preparazioni`** con i SUOI `ingredienti`
  (frullato + albumi = 2 preparazioni → 2 riquadri → 2 video).
- `etichetta` con articolo; `plurale: true` se plurale. Genera "Guarda come si
  prepara/preparano {etichetta}" (un video **alla fine di ogni** preparazione, allineato a sinistra).
- **Uova e albumi → a NUMERO** (`"n"`); **liquidi → in `"ml"`** (latte, acqua, olio, bevande);
  tutto il resto **in grammi** (`"g"`). Il rendering mostra `ml`/`N°`/`g` di conseguenza.
- `prodotto` = chiave di `prodotti.json` (serve per la spesa).

> ### 📖 Regola FISSA: SOLO ricette vere e riconosciute — MAI inventate (NON negoziabile)
> Ogni preparazione deve corrispondere a una **ricetta consolidata e documentata** (siti di ricette,
> cuochi, nutrizionisti) con un **nome riconoscibile**: porridge, overnight oats, avocado toast,
> pancake/frittelle di avena e banana, uovo strapazzato, frullato, toast burro di arachidi e banana,
> ricotta toast con frutta, hummus toast, albumi strapazzati… **Mai assemblare combinazioni partendo
> dagli ingredienti** disponibili. Prima di inserire una colazione nuova: **verificare su fonti reali**
> (ricerca web) che esista e che dosi, tempi e sequenza siano quelli standard; le `istruzioni` devono
> seguire quel metodo, non essere dedotte. Se una combinazione non ha riscontro, **non si usa**: si
> sceglie una ricetta vera che rispetti gli stessi vincoli. Nel report all'utente citare le fonti.
> Verificato il 12/09/2026: gli **overnight oats si ammollano nel latte O in bevanda vegetale**
> (soia, avena, mandorla), rapporto avena:liquido ~1:2–1:3, ≥8 h in frigo — la versione con soia è
> standard (Misya, GialloZafferano, Melarossa, OK Salute); lo yogurt è un'aggiunta, non il liquido.
> «Ricotta con uva e avena ammollata» **non aveva riscontro** → sostituita.
>
> **Struttura settimanale di David (ricette tutte riconosciute):** lun porridge/crema d'avena nel
> latte · mar avocado toast con ricotta (+ pomodoro solo d'estate) · mer overnight oats nello yogurt
> intero · gio frullato di yogurt e avena + ricotta toast con frutta · ven uovo strapazzato con verdura
> di stagione (estate pomodoro, autunno/inverno **spinaci** ben cotti e tritati) e pane · sab frittelle
> di avena e banana · **dom toast con burro di arachidi e banana** + frutta di stagione a lato
> (sicurezza: burro spalmato sottile, mai a cucchiaiate). **Mela per David: sempre grattugiata o
> cotta, mai a pezzi crudi** (anti-soffocamento); cachi ben maturo a cucchiaio.
>
> 🛠️ **Generatore:** `scripts/genera-colazioni.py` (`python scripts/genera-colazioni.py`). Ogni mese
> si aggiunge una voce in `MENU` (città, `stagione` estate/autunno/inverno, `dosiDavid`, frutta per
> giorno) e si impostano **`LIVE`** (mese in corso → `colazioni.json` + snapshot `_staging/`) e
> **`PROSSIMO`** (mese dopo → `src/data/prossimo/colazioni.json`, vedi «Passaggio automatico»).
> Alla fine lancia da solo il **verificatore** `scripts/controlla-colazioni.py` (usabile anche da
> solo, `--elenco` per la lista delle colazioni): 19 controlli su menù in corso E mese dopo —
> struttura, sett. 2=1 e 4=3, istruzioni passo per passo, misure (liquidi ml, uova N°), prodotti
> esistenti, niente zuccheri/ultra-processati, yogurt David intero ≤2/sett. e avena ammollata, latte
> intero, avocado martedì con ricotta e mai con l'uovo, struttura dei giorni di David e Flavio,
> avvisi anti-soffocamento, Flavio senza latticini/banana con albumi ≤2 solo lun/mer/sab e frutta a
> IG basso, frutta/verdura di stagione (`stagione.json`). Esce con errore se una regola salta.
> Le combinazioni nuove vanno **verificate sul web prima**.
> Verificate il 05/10/2026 (ottobre Roma): porridge alla mela grattugiata e alle pere, overnight oats
> mela e pere, frullato kiwi-mela con soia, toast ricotta e pere, avocado toast con ricotta, uova e
> albumi strapazzati con spinaci, toast hummus e spinaci. Scartati: overnight oats ai cachi (nessun
> riscontro solido). Verificate l'01/11/2026 (novembre Roma): porridge con kiwi; stagionalità di
> novembre (mele, pere, kiwi, cachi, clementine/mandarini, arance, melagrana, castagne; uva esclusa).
> Scartato: frullato kiwi-arancia con soia (nessun riscontro esatto). **Clementine/mandarini per
> David: pelati a vivo, senza semi né pellicine, a pezzetti piccoli — mai spicchi interi.**
> Verificate il 21/11/2026 (dicembre Roma): stagionalità (Cookist, Wisesociety, Viversano, Il
> Giornale del Cibo, dica33: agrumi protagonisti, kiwi, mele, pere; cachi ancora presenti ma molto
> zuccherini → non usati); **porridge all'arancia** per Flavio (GialloZafferano «Bilancia e
> Bilancieri»: avena + bevanda di soia + acqua + scorza in cottura, succo a fuoco spento, spicchi
> sopra; Ricettasprint). Scartato: frullato kiwi-pera con soia (nessun riscontro esatto). **Arance
> per David: come le clementine** (pelate a vivo, senza semi né pellicine, a pezzetti), solo come
> frutta a lato.
> Verificate il 27/12/2026 (gennaio 2027 Roma): stagionalità (calendario frutta e verdura ASL 2026:
> arance, clementine, kiwi, limoni, mandarini, mele, pere, pompelmi; Dissapore; Gambero Rosso).
> **Nessuna ricetta nuova**: gennaio usa solo ricette già verificate (porridge pere/mela/kiwi/arancia,
> frullato kiwi-mela con soia, overnight oats, toast ricotta e pere, frittelle, toast burro di
> arachidi e banana). Dal 27/12 le istruzioni scrivono frutti e semi in minuscolo a metà frase
> («Servi con arance…», «mela grattugiata»): cambia solo il testo, non dosi né ingredienti.
>
> ### 📋 Regole FISSE colazioni (NON negoziabili, valgono anche per i mesi futuri)
> 1. **Yogurt greco → SEMPRE 0% (senza grassi):** nelle ricette il nome è "Yogurt greco 0%" e in
>    `prodotti.json` il prodotto `yogurt_greco` è "Yogurt greco 0% (senza grassi)". (Lo usa solo
>    Flavio; David usa `yogurt_intero`, che resta intero.)
> 2. **Ogni preparazione ha istruzioni dettagliate** nel campo `istruzioni` (array di passi, ordinati):
>    devono spiegare *come si fa ogni cosa*, passo per passo. Rese in "Oggi" (sempre) e in "Settimane"
>    (a comparsa). Nessuna preparazione senza `istruzioni`.
> 3. **"Frullato" mai generico:** se una colazione prevede un frullato dev'essere una **preparazione
>    completa** — tipo di frullato, ingredienti (con `prodotto`, così entra nella **spesa**) e
>    `istruzioni`. Vietato lasciarlo come semplice bevanda "Frullato" senza dettagli.
> 4. **Avocado toast (David + Lena), una volta a settimana — MARTEDÌ, con RICOTTA e SENZA uovo:**
>    pane integrale fresco + **ricotta** (proteine) + avocado (+ pomodoro **solo in estate**, quando è
>    di stagione; da ottobre a maggio avocado toast con sola ricotta). 🔴 **MAI uovo e avocado
>    insieme** — l'uovo è un altro giorno (venerdì). Ogni volta che c'è l'avocado toast, va **sempre**
>    la ricotta (dà le proteine che senza uovo mancherebbero). Nelle istruzioni ricordare entrambe le
>    cose. Sicurezza David: avocado schiacciato/a fettine, ricotta liscia, pane e pomodoro a pezzetti
>    piccoli. **NON** per Flavio. Prodotti `avocado` e `ricotta` in `prodotti.json`.
> 5. **Dolcezza solo sana, mai zuccheri aggiunti / ultra-processati:** per David usare **burro di
>    arachidi 100%** (`crema_arachidi`), **crema di mandorle 100%**, **ricotta con frutta fresca**.
>    **Vietati** biscotti, marmellata e simili (zuccheri aggiunti). Il cioccolato fondente ≥70% solo
>    come **extra saltuario**, non fisso. Prodotti `crema_arachidi` e `ricotta` in `prodotti.json`.
>
> ### 🥛 Regola FISSA: TUTTI gli ingredienti della preparazione (NON negoziabile)
> Ogni preparazione deve elencare **tutto ciò che serve davvero per farla**, non solo gli
> ingredienti "principali". In particolare i **liquidi e i grassi di preparazione**, che è facile
> dimenticare:
> - **Acqua/latte di cottura o ammollo** (porridge, creme d'avena, overnight oats) → indicare la
>   quantità in **`ml`**.
> - **Latte/acqua per legare o frullare** (frittelle, impasti, frullati) → in **`ml`**.
> - **Olio (per cuocere o condire)** per uova/albumi/frittate strapazzate e insalate → in **`ml`**.
> - **I liquidi si indicano SEMPRE in `ml`.**
> - L'**acqua di rubinetto** (cottura/ammollo/bollitura) si elenca **senza** campo `prodotto`, così
>   compare nella preparazione ma **non** nella lista della spesa. Il latte e l'olio invece hanno il
>   loro `prodotto` (entrano nella spesa; l'olio è `giaDisponibile`).
> Vale per **ogni** colazione e a **ogni** rigenerazione mensile.
- **Bevande/liquidi**: indica la quantità nel testo (es. `Acqua naturale (1 bicchiere)`, David
  `(1/2 bicchiere)`, `tè verde (1 tazza)`, `caffè d'orzo (1 tazzina)`). L'acqua è **naturale**.
- Titoli e nomi **sempre in italiano**.

### `prodotti.json` — anagrafica prodotti (alimenta la spesa)
`{ nome, fornitore, confezione, unita, scadenza, ricerca }`
- `fornitore`: `montagnola` (frutta/verdura fresche), `specialita_di_parma` (UOVA — anche per gli
  albumi di Flavio, da separare), `mezza_rosetta` (pane), `online` (dispensa: avena, semi, yogurt,
  latte, crema di mandorle, frutta secca, olio…).
- `unita`: `g`, `ml`, oppure `uova` (conteggio). `confezione` = pezzatura tipica.
- `ricerca`: parole chiave per i link "Cerca su Amazon/Esselunga".

### `stagione.json`
`{ etichetta, inizioCiclo (Lunedì), scadenza, fruttaDiStagione[], verduraDiStagione[] }`
La settimana del ciclo (1–4) è calcolata da `inizioCiclo`.

### `spesa.json`
Solo testo del "giro unico" e nomi dei fornitori. **Le quantità sono CALCOLATE**, non scritte.

---

## 🛒 Regole della spesa (`src/lib/spesaSettimanale.js`)

- Quantità **calcolate** sommando i grammi/numeri delle colazioni per prodotto. **+20%** su ogni
  quantità (lo stesso cibo serve anche durante il giorno / altre preparazioni).
- **Porzioni condivise:** le quantità di ogni profilo vengono moltiplicate per le sue **porzioni**
  (`porzioniProfilo`): David è condiviso con Lena → le sue quantità contano **×2** nella spesa.
- **Le chiavi fornitore restano stabili** (`montagnola` / `specialita_di_parma` / `mezza_rosetta` /
  `online`); cambiano solo **nome, tipo, accesso, mappa** in `spesa.json` per adattarsi alla zona del
  mese. **Ogni prodotto** è instradato al negozio dal campo `fornitore` in `prodotti.json`.
- **Città corrente: ROMA dal 07/09/2026** (prima Longostagno, ago 2026, archiviato). Menù in corso:
  **Dicembre 2026 · Roma fino a domenica 03/01** (ciclo dal lunedì 30/11; Sett.1 di nuovo dal 28/12).
  **Gennaio 2027 · Roma già pronto in `src/data/prossimo/`, parte DA SOLO lunedì 04/01** (pubblicato
  il 27/12, città confermata dall'utente: Roma tutto gennaio): Sett.1 = 04–10/01, Sett.2 = 11–17/01,
  Sett.3 = 18–24/01, Sett.4 = 25–31/01. **Pausa vacanze 28/12/2026–08/01/2027** (Dubai e Abu Dhabi,
  vedi «Pausa vacanze»): si riparte sabato 09/01. 🔔 **Prossima rigenerazione: ~21/01/2027** per
  **febbraio 2027** (ciclo da lunedì 01/02/2027) — chiedere la città, poi «Passaggio automatico».
  ⚠️ **Incidente ottobre 2026:** il menù di ottobre fu generato il 05/10 ma la sessione si interruppe
  prima di commit e push → per tutto ottobre l'app mostrò ancora settembre (frutta estiva). Ottobre non
  è mai andato online e non è archiviato (in archivio `2026-09` è ciò che si è visto in set–ott).
  🔴 **Regola:** una rigenerazione è finita solo quando **commit + push + deploy riuscito + sito
  pubblicato verificato** (il bundle online contiene il titolo del nuovo menù). Mai chiudere prima.
  I testi
  dell'app sono data-driven da `spesa.json` (`nome`, `modalita`, `tipo`, `accesso`, `mappa`):
  cambiando città si cambia solo quel file, mai il codice. L'elenco qui sotto è l'esempio
  Longostagno; i negozi di Roma stanno in «Cambio città».
- **Ritmi di spesa** (ogni negozio ha una **card** con
  intestazione (icona, nome, badge accesso, link **mappa**):
  - `specialita_di_parma` = **Supermercato MPREIS (Soprabolzano)** — **UNA VOLTA a settimana**: una
    sola lista calcolata su **tutti i 7 giorni** (uova, yogurt, avena, semi, frutta secca, dispensa).
  - `montagnola` = **Fruttivendolo Obst & Gemüse Prader** — **bus 165**, frutta/verdura **fresca**:
    **due giri fissi** per non tenerla troppo — **Martedì** (`martedi`) per le colazioni di
    **mercoledì, giovedì, venerdì**; **Venerdì** (`venerdi`) per le colazioni di **sabato, domenica,
    lunedì e martedì** (copre fino al giro del martedì successivo). Insieme coprono tutti e 7 i
    giorni. Ognuno ha la **copia WhatsApp** (`testoFrutta`). Chiavi in `GIRI_FRUTTA`.
    ⚠️ Lunedì e martedì del giro del venerdì sono quelli della **settimana DOPO**
    (`giorniSettimanaDopo`): per la settimana in corso si guarda il **calendario** (può essere già
    il mese dopo: venerdì 27/11 compra per lunedì 30/11 col menù di dicembre), per le altre la
    settimana successiva del ciclo (4→1). Fino al 21/11/2026 si usavano per errore lunedì/martedì
    della stessa settimana (sbagliato ai passaggi 2→3 e 4→1).
  - `mezza_rosetta` = **Alimentari sotto casa (Handlung / Generi Misti)** — **a piedi, orari
    limitati**: pane (regola **fissa**, campo `fissi`) + latte + acqua + emergenze. Mostra l'avviso
    `orari` in giallo. Il pane resta `fisso`: i prodotti `pane*` sono **esclusi** dal calcolo.
  - `online` = **Amazon**: solo prodotti **difficili da reperire** in zona (es. crema di mandorle 100%).
- **Albumi**: si comprano come **uova intere** (chiave `specialita_di_parma`) e si separano dal tuorlo.
- **Olio EVO**: NON si compra, è **già in cantina** → `giaDisponibile: true` in `prodotti.json`.
- **Link prodotto**: **solo Amazon** (`amazon.it/s?k=`), mostrato su ogni riga calcolata come
  ripiego se il prodotto manca sullo scaffale. (Amazon Fresh/Esselunga rimossi: non servono in zona.)
- Riquadro **verde** in alto = i **tre punti** di spesa (`spesa.giroUnico`); riquadro **verde scuro**
  in fondo = nota **"Prodotti difficili da reperire"** (`spesa.raccomandazioniOnline`), con la nota
  fissa «Questa lista non contiene gli ingredienti per pranzo e cena».
- **Tutte le pagine devono restare mobile-adaptive** (iPhone ~375px e iPad): niente overflow
  orizzontale, testi/bottoni che vanno a capo.

> ℹ️ Gli **orari** dell'alimentari sotto casa non sono verificati: il campo `mezza_rosetta.orari` in
> `spesa.json` invita a controllare sulla mappa. Se l'utente fornisce gli orari esatti, scriverli lì.

---

## 📣 Avviso a tempo (pop-up all'apertura)

`src/components/AvvisoAggiornamento.jsx`, montato in `App.jsx` (solo app Colazioni). Testi e date in
**`src/data/avviso.json`**: si mostra solo tra `dal` e `fino` (date locali, estremi inclusi), una volta
al giorno per dispositivo (chiuso con un bottone, ricompare il giorno dopo se ancora nel periodo).
Bottoni: «Vedi la lista della spesa» (apre Spesa) e «Ho capito». Per un nuovo avviso: cambiare `id`,
date e testi; per spegnerlo `"attivo": false`. Uso tipico: dopo ogni rigenerazione del mese, 2–3
giorni di avviso «controllate colazioni e spesa». Primo uso: 01–03/11/2026 (menù di novembre);
secondo: 30/11–02/12/2026 (menù di dicembre, preparato in anticipo: le date coincidono con
l'`inizioCiclo` del mese dopo, così l'avviso compare il giorno stesso del passaggio automatico).
**Dal 27/12/2026 `avviso.json` può contenere più avvisi** (`{ "avvisi": [ … ] }`, resta valido anche
il vecchio formato a oggetto singolo): si mostra il **primo attivo oggi**, ognuno col suo `id`. Così si
preparano insieme, per esempio, l'avviso di partenza per le vacanze (27–30/12/2026) e quello del
rientro col menù nuovo (08–10/01/2027).

## 🌴 Pausa vacanze (`src/data/pausa.json`) — dal 27/12/2026

Per i periodi in cui la famiglia è via e non si fanno colazioni. `pausa.json` → `{ "pause": [ { id,
attivo, dal, fino, titolo, dove, testo } ] }`, date locali **estremi inclusi**. Logica pura in
`src/lib/calendarioPausa.js` (testata in `scripts/test-passaggio-mese.mjs`), lettura dati in
`src/lib/pausa.js`. Nei giorni di pausa:
- **Oggi**: al posto delle colazioni la card «Pausa vacanze» (dove, dal–al, giorno di ripresa col
  menù di quel giorno) e, a comparsa, le colazioni del giorno di ripresa.
- **Spesa**: nella **settimana in corso** i giorni di pausa non entrano in nessuna lista (supermercato,
  alimentari, Amazon, giri di frutta, stampa). Un giro di frutta tutto in pausa mostra «niente da
  comprare». Le altre settimane del ciclo restano intere. Il giro del venerdì guarda anche lunedì e
  martedì della settimana dopo: il **venerdì 08/01/2027** (ultimo giorno di pausa) compra per sab 9 –
  mar 12 e il promemoria compare lo stesso.
- **Promemoria** martedì/venerdì nascosto se tutto il giro cade in pausa; striscia «in pausa» in
  Settimane.
Prima pausa: **28/12/2026–08/01/2027, Dubai e Abu Dhabi** (decisa dall'utente il 27/12/2026). Per una
nuova pausa basta aggiungere una voce: il menù del mese non si tocca (il ciclo continua a scorrere).

## 🎬 Video

- Per ogni preparazione un link "**Guarda come si prepara …**" che apre la **ricerca YouTube**
  della ricetta, nel **colore della persona** (Flavio terracotta `#C97B4A`, David azzurro `#4A90C9`).
- (Se in futuro si avrà accesso al web, si possono sostituire con video YouTube **incorporati**
  verificati via oEmbed — vedi storia del progetto.)

---

## 🎨 Design
Fondo crema `#FBF7F0`, accenti verde salvia `#7C9A6B`, Flavio terracotta `#C97B4A`,
David azzurro `#4A90C9`. Logo: un **dolce** (cupcake). Icone `lucide-react` (NB: niente icone
brand tipo `Youtube`; usare `MonitorPlay`). Tipografia self-hosted (`@fontsource`).

---

## 🚀 Deploy
Push su `main` → GitHub Actions compila e pubblica su Pages. Base path solo in produzione:
`/famiglia-dolce-gestione/` (vedi `vite.config.js`). Verifica con `npm run build`.

## 🧾 Seconda app nel repo: Cassa
Stesso repo, **build multi-pagina** (`vite.config.js` → input `index.html` + `cassa.html`).
- Colazioni → `…/famiglia-dolce-gestione/` (aperta) ; Cassa → `…/cassa.html` (**login** obbligatorio).
- Codice in `src/cassa/`: cassa contanti (saldo running, entrate/uscite, **foto scontrini**,
  grafico a ciambella per categoria Cibo/Tintoria/Animali/**Casa e pulizia**/Altro, persone
  Natasha/Lena/Flavio). "Casa e pulizia" (id `casa`, dal 27/12/2026) = detersivi, sacchetti,
  guanti, carta, prodotti per la pulizia: non vanno più in "Cibo".
- **Backend Supabase** (progetto `hrwefkasikedipgpstzp`): tabella `movimenti` + Storage `scontrini`
  (privato), RLS authenticated, login email/password. Config in `src/backendConfig.js` (publishable
  key, pubblica). Data layer `src/cassa/dati.js`; auth `src/cassa/Auth.jsx`; client `src/supabase.js`.
  In Supabase i **sign-up vanno disabilitati** (key pubblica → sicurezza su login).
- **Archivio mesi** (`src/cassa/lib/riepilogo.js`): la home mostra il **mese in corso**; il tasto
  "Archivio mesi" mostra i mesi passati con **totale speso + grafico + saldo a fine mese**. Il saldo
  è continuo, quindi il **riporto** al mese successivo è automatico.
- **Foto scontrini**: conservate **12 mesi** (dal 27/12/2026, prima 90 giorni; `GIORNI_FOTO` in
  `dati.js`, poi `pulisciVecchie` le cancella; totale e grafico restano). Protette anche nel
  database, così le versioni vecchie dell'app ancora in cache non possono cancellarle prima:
  trigger `conserva_scontrino_12_mesi` su `movimenti` (impedisce di azzerare `scontrino_path`
  di righe con meno di 365 giorni) + policy **restrictive** `scontrini_conserva_12_mesi` su
  `storage.objects` (niente delete nel bucket `scontrini` per file con meno di 365 giorni).
  Effetto collaterale voluto: se si elimina una spesa, la sua foto resta nello storage (prova).
  Se si cambia la durata, aggiornare `GIORNI_FOTO` **e** i due `interval '365 days'`.
- **Ricariche solo Flavio** (dal 27/12/2026): "Aggiungi soldi", "+ Ricarica" ticket ed eliminazione
  delle ricariche li vede solo `EMAIL_RICARICHE` (`puoRicaricare()` in `costanti.js`); Natasha e
  Lena vedono solo "Registra spesa" e possono eliminare solo le spese. **Bloccato anche nel
  database** (27/12/2026): la vecchia policy `famiglia_tutto` è stata sostituita da quattro
  policy RLS. Tutti leggono; inserire/modificare/eliminare righe `tipo='entrata'` (soldi e
  ticket) è permesso solo a gastone@gmail.com; le `uscita` restano aperte a tutti gli autenticati.
  Se cambia l'email di chi ricarica, aggiornare **sia** `EMAIL_RICARICHE` **sia** le policy:
  ```sql
  drop policy if exists "famiglia_tutto" on public.movimenti;
  create policy "famiglia_legge" on public.movimenti for select to authenticated using (true);
  create policy "famiglia_inserisce" on public.movimenti for insert to authenticated
    with check (tipo = 'uscita' or lower(auth.jwt() ->> 'email') = 'gastone@gmail.com');
  create policy "famiglia_modifica" on public.movimenti for update to authenticated
    using (tipo = 'uscita' or lower(auth.jwt() ->> 'email') = 'gastone@gmail.com')
    with check (tipo = 'uscita' or lower(auth.jwt() ->> 'email') = 'gastone@gmail.com');
  create policy "famiglia_elimina" on public.movimenti for delete to authenticated
    using (tipo = 'uscita' or lower(auth.jwt() ->> 'email') = 'gastone@gmail.com');
  ```
  (Il PDF `Famiglia-Dolce-Guida-Replica.pdf` riporta ancora la vecchia `famiglia_tutto`: vale questo.)
- **Aggiornamento automatico delle app installate** (`src/lib/aggiornaApp.js`, chiamato nei due
  `main.jsx`): quando l'app torna in primo piano (e ogni 30 min) cerca una nuova versione e,
  quando il nuovo service worker prende il controllo, ricarica la pagina; se c'è un modulo in
  compilazione aspetta il ritorno successivo. Serve perché su iOS "uscire e rientrare" non
  ricarica l'app e restava la versione in cache.
- **Ticket Edenred** (dal 27/12/2026): buoni pasto elettronici da **5 €** sulla carta di Flavio,
  gestiti come **portafoglio separato** dai contanti. Colonna `ticket integer not null default 0`
  su `movimenti`: entrata con `ticket>0` e `importo_cent=0` = **ricarica** (la registra solo
  Flavio, `EMAIL_RICARICHE` in `costanti.js`); uscita con `ticket>0` = buoni usati per quella spesa.
  `importo_cent` resta **sempre la sola parte in contanti** → il saldo cassa non cambia e le
  versioni vecchie dell'app restano corrette. Spese del mese, grafico e archivio usano il
  **totale** (contanti + ticket × 5 €). Massimo **8 ticket per pagamento** (D.M. 122/2017).
  Se la colonna manca, l'app nasconde la parte ticket (`ticketAttivi()` in `dati.js`).
  SQL da eseguire una volta nel SQL Editor di Supabase:
  ```sql
  alter table public.movimenti add column if not exists ticket integer not null default 0
    check (ticket >= 0 and ticket <= 500);
  ```
- **Suggerimenti del controllo AI** (dal 27/12/2026, `src/cassa/avvisi.js` +
  `components/AvvisiAI.jsx`): Claude scrive per Natasha **consigli con educazione e stima**:
  uso dell'app, colazioni (sempre coerenti con le regole di questo file), spesa, e le anomalie
  **nuove** dei controlli (decisione di Flavio del 27/12/2026: gli sbagli precedenti non si
  comunicano, «si parte da ora»). Tabella `avvisi`: `attivo = true` = inviato, `false` = bozza
  che Flavio approva nel riquadro "Suggerimenti AI" (**Invia** / "Invia tutti"). La
  destinataria (`per_email`) li vede come **pop-up** «Il consiglio di oggi» con la scritta fissa
  «Messaggio automatico generato dall'intelligenza artificiale». **Al massimo UN messaggio al
  giorno**, in ordine di `id`: compare **la mattina (prima delle 15) e di nuovo la sera**, poi il
  giorno dopo si passa al successivo (`daMostrare` in `avvisi.js`). La lettura si registra in
  `avvisi_letture` e Flavio vede data e ora ("Mattina ✓ 28/12 09:10"); "Ritira" lo rimette in
  bozza. Il pop-up aspetta se è aperto un modulo. I testi stanno **solo nel database** (mai nel
  repo, che è pubblico). Regole: tono gentile, prima ciò che va bene, nessuna accusa, un
  consiglio pratico per volta; niente su temi ancora da decidere con Flavio. 27/12/2026: 16
  consigli attivi in coda (id 7–22, uno al giorno).
  Scadenza facoltativa `scade_il`. SQL eseguito il 27/12/2026 (testato: Natasha vede solo i
  suoi già inviati, non può crearli né modificarli; Lena non vede nulla):
  ```sql
  create table if not exists public.avvisi (
    id bigint generated always as identity primary key,
    creato_il timestamptz not null default now(),
    per_email text not null,
    testo text not null check (char_length(testo) between 1 and 800),
    attivo boolean not null default false,
    scade_il date
  );
  create table if not exists public.avvisi_letture (
    avviso_id bigint not null references public.avvisi(id) on delete cascade,
    email text not null,
    momento text not null check (momento in ('mattina','sera')),
    letto_il timestamptz not null default now(),
    primary key (avviso_id, email, momento)
  );
  alter table public.avvisi enable row level security;
  alter table public.avvisi_letture enable row level security;
  grant select, insert, update, delete on public.avvisi to authenticated;
  grant select, insert on public.avvisi_letture to authenticated;
  create policy "avvisi_legge" on public.avvisi for select to authenticated
    using (lower(auth.jwt() ->> 'email') = 'gastone@gmail.com'
           or (attivo and lower(per_email) = lower(auth.jwt() ->> 'email')));
  create policy "avvisi_gestisce" on public.avvisi for all to authenticated
    using (lower(auth.jwt() ->> 'email') = 'gastone@gmail.com')
    with check (lower(auth.jwt() ->> 'email') = 'gastone@gmail.com');
  create policy "letture_legge" on public.avvisi_letture for select to authenticated
    using (lower(auth.jwt() ->> 'email') in (lower(email), 'gastone@gmail.com'));
  create policy "letture_inserisce" on public.avvisi_letture for insert to authenticated
    with check (lower(email) = lower(auth.jwt() ->> 'email')
      and exists (select 1 from public.avvisi a where a.id = avviso_id and a.attivo
                  and lower(a.per_email) = lower(auth.jwt() ->> 'email')));
  ```
  Nuova bozza: `insert into public.avvisi (per_email, testo) values ('natasha@gmail.com', '…');`
  È un pop-up **dentro la Cassa**: per una notifica ad app chiusa servirebbe il push (server).
- Stessa grafica (Tailwind/`src/index.css`, font condivisi `src/fonts.js`). Icona app: portafoglio.

---

## 🗓️ Quando rigenerare + 🗄️ Archivio storico

**QUANDO (regola fissa):** quando mancano **10 giorni** alla fine del mese (es. il **20 giugno** →
si genera **luglio**), rigenerare TUTTO il mese successivo (colazioni; Settimane e Spesa si
aggiornano da sole).

**PRIMA di generare, CHIEDERE SEMPRE all'utente in quale CITTÀ saranno** per le colazioni del
mese, così la frutta e la verdura sono **di stagione E di zona**. Usare quella città in `stagione.json`.

**Etichetta "Mese Anno · Città"** (es. `Luglio 2026 · Roma`) va mostrata in **Oggi, Settimane, Spesa
e Archivio** (componente `EtichettaStagione`, legge `stagione.etichetta`).

### 🔁 Passaggio automatico al mese dopo (`src/data/prossimo/`) — dal 21/11/2026
Il mese successivo si prepara **in anticipo** e parte **da solo** il lunedì del suo `inizioCiclo`,
senza dover pubblicare nulla quel giorno (l'app è già nel bundle e nella cache PWA):
- **Due slot:** `colazioni.json` + `stagione.json` = mese **in corso**; `prossimo/colazioni.json` +
  `prossimo/stagione.json` = mese **dopo** (`{}` quando non c'è).
- **Unico punto di lettura:** `menuAttivo()` in `src/lib/menuAttivo.js` (scelta pura in
  `src/lib/sceltaMenu.js`). 🔴 Le viste **non** importano più direttamente `data/colazioni.json` /
  `data/stagione.json`. Da `inizioCiclo` del prossimo (mezzanotte locale) Oggi, Settimane, Spesa ed
  etichetta passano al mese dopo e la settimana riparte da 1.
- **Prima del passaggio** «Settimane» mostra le schede «Mese in corso / Mese dopo · dal gg/mm» con
  l'**anteprima**; **dopo**, «Archivio» mostra il mese appena finito come mese passato (finché non
  viene archiviato davvero).
- **Test:** `node scripts/test-passaggio-mese.mjs` (cambio di mese, mezzanotte, settimane fino al
  03/01, giro del venerdì, età di David). Per provarlo nel browser: spostare temporaneamente
  `prossimo/stagione.json` → `inizioCiclo` al lunedì di questa settimana, poi **rimetterlo**.
- **Al giro dopo (~21/01/2027, febbraio):**
  1. `node scripts/promuovi-prossimo.mjs` — archivia il mese in corso (dicembre) in `archivio.json`,
     il mese dopo (gennaio) diventa in corso, `prossimo/` torna `{}`. Rifiuta se il mese dopo non è
     ancora partito (provarlo su una copia: `--dati <cartella> --forza`).
  2. Nel generatore: `LIVE = 'roma-gennaio'`, nuova voce `MENU` per febbraio, `PROSSIMO = 'roma-febbraio'`.
  3. Scrivere a mano `prossimo/stagione.json` (etichetta, mese, città, `inizioCiclo` = lunedì,
     frutta/verdura di stagione) e un nuovo avviso in `avviso.json` con `dal` = quell'`inizioCiclo`.
  4. Aggiornare le date attese in `scripts/test-passaggio-mese.mjs` (gennaio → febbraio) e lanciarlo.
  5. `python scripts/genera-colazioni.py` (0 errori), build, commit, push, verifica online.
  (Fatto il 27/12/2026 per gennaio: novembre archiviato, dicembre in corso, gennaio in `prossimo/`.)

### Archivio (`src/data/archivio.json`) — storico ultimi 6 mesi
- Contiene SOLO i **mesi passati**, voci più recenti per prime:
  `[{ "id": "2026-06", "etichetta": "Giugno 2026 · Roma", "citta": "Roma", "colazioni": { …4 settimane… } }]`
- Il **mese in corso NON** sta qui (è in `colazioni.json`/`stagione.json`); la vista Archivio lo
  mostra in cima come "· in corso".
- **Tieni solo gli ultimi 6 mesi**: quando aggiungi un mese, elimina i più vecchi oltre i 6.

### 🛒 Giorni di spesa (FISSO): sempre MARTEDÌ e VENERDÌ
La spesa fresca si fa sempre **martedì e venerdì**, in **ogni città** (chiavi `GIRI_FRUTTA` in
`spesaSettimanale.js`): martedì → colazioni di mer/gio/ven; venerdì → sab/dom/lun/mar. Non cambiare
questi giorni salvo richiesta esplicita.

### 🌍 Cambio città / due località in staging
Quando si sa già la **prossima** città (es. rientro a Roma), si prepara il menù **in anticipo** senza
toccare quello attivo:
- I menù futuri stanno in **`src/data/_staging/<citta>-{colazioni,stagione,spesa,prodotti}.json`**
  (non importati dall'app finché non attivati).
- **Attivazione:** `node scripts/attiva-mese.mjs <prefix>` (es. `roma`) — archivia la città uscente,
  ne salva lo snapshot in `_staging/`, e mette i file di staging come live. Poi `npm run build` +
  commit + push.
- ⚠️ **Il latte cambia negozio per città:** a Longostagno `latte_intero` → `mezza_rosetta`
  (alimentari sotto casa); a Roma → `specialita_di_parma`. Il `prodotti.json` di staging tiene già
  l'instradamento giusto della città.
- Negozi per città (nomi in `spesa.json`, chiavi invariate): **Roma** = Mercato Montagnola /
  Specialità di Parma / Forno Mezza Rosetta; **Longostagno** = Obst & Gemüse Prader (bus 165) /
  MPREIS Soprabolzano / Alimentari sotto casa (Handlung).

### Checklist rigenerazione
> Dal 21/11/2026 il mese nuovo si scrive in **`src/data/prossimo/`** e parte da solo: vedi
> «Passaggio automatico al mese dopo» (passi 2–3 qui sotto = `promuovi-prossimo.mjs` + il nuovo
> `prossimo/stagione.json`).
1. **Chiedi la città** all'utente (regola fissa).
2. **Archivia il mese che finisce**: aggiungi in cima ad `archivio.json` una voce con l'attuale
   `stagione.etichetta` e l'attuale contenuto di `colazioni.json`; poi taglia a 6 voci.
3. **Aggiorna `stagione.json`**: `etichetta` ("Mese Anno · Città"), `mese`, `citta`, `inizioCiclo`
   (un lunedì), `scadenza`, frutta/verdura di stagione di quel mese in quella città.
4. **Ricalcola l'età di David** (nato 2022-11-30) e adatta le porzioni (`DOSI_DAVID`); l'età
   mostrata si aggiorna da sola.
5. **Riscrivi `colazioni.json`** (4×7×2) coi principi: titoli in italiano, ingredienti annidati nelle
   `preparazioni`, uova/albumi a numero, resto in grammi, `sicurezza` David solo nei giorni a rischio,
   niente ultra-processati né zuccheri aggiunti, bevande con dosi (acqua **naturale**).
   **Genera solo 2 menù** (settimane 1 e 3) e **duplicali** (Sett. 2 = Sett. 1, Sett. 4 = Sett. 3).
   **Solo i profili `flavio` e `david`**: il menu di David vale anche per Lena via `condivisoCon`
   (non creare un profilo/menu separato per Lena).
6. **Aggiorna `prodotti.json`** se servono nuovi ingredienti (anche `_staging/<città>-prodotti.json`).
7. **`python scripts/controlla-colazioni.py`** → 0 errori (lo lancia già il generatore).
8. `npm run build`, poi commit + push (deploy automatico), `gh run watch`, e verifica che il bundle
   online contenga l'etichetta del nuovo mese. Spesa e Settimane si aggiornano da sole.
