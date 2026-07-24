# gringo-guide — Bauplan & Orchestrierung

Interner Steuerungs-Doc (Anita). Repo-facing Doku ist `README.md` (EN).

## Was wir bauen
Statische Web-App auf **GitHub Pages**: Stadtname eintippen → ehrlicher
Gringo-Style-Reiseführer wird live generiert → als `.md`/`.pdf` runterladen.
Wir hosten **kein** LLM und stellen **keinen** Key: **BYO-API-Key**. Der User
trägt seinen eigenen Key ein (Anthropic / OpenAI / Perplexity), der bleibt nur im
Browser-`localStorage` und geht ausschließlich an den Endpoint des jeweiligen
Anbieters.

**Entscheidungen (fix):** Web-App (GH Pages) · nur BYO-Key · bilingual (Repo/Code EN,
Guides default DE, EN wählbar) · direkt das fette Repo.

## Der kritische Constraint: Live-Websuche
Der Prompt lebt von aktueller Web-Recherche. Ein normaler Chat-Endpoint googelt
nicht von selbst → wir brauchen **such-native** Modelle/Tools:
- **Anthropic** — Messages API + `web_search`-Tool. Browser-Call braucht Header
  `anthropic-dangerous-direct-browser-access: true`. ✅ funktioniert client-side.
- **OpenAI** — Responses API + `web_search`-Tool. ✅ CORS ok.
- **Perplexity** — `sonar`/`sonar-pro`, such-nativ. ⚠️ CORS unklar → Spike zuerst;
  wenn geblockt: als `experimental` markieren, nicht die anderen blockieren.

## Architektur (kein Backend, Vanilla ES-Module)
```
index.html            App-Shell, Stadt-Input, Settings-Drawer (Provider + Key + Sprache)
styles/               Gringo-Style-Theme (Backpacker-Vibe, dark default, responsive)
src/
  store.js            localStorage: Key + Settings + History
  prompt.js           lädt prompts/gringo-guide.system.md, füllt {{CITY}}/{{LANGUAGE}}
  providers/
    errors.js         ProviderError(kind)
    anthropic.js      async* generate() — SSE-Streaming, web_search
    openai.js         async* generate() — Responses API, web_search
    perplexity.js     async* generate() — sonar (nach CORS-Spike)
  render.js           Markdown → HTML-Preview (marked, gebündelt/inlined)
  export.js           Download .md + Client-PDF (Print-CSS oder html2pdf)
  app.js              Wiring: input → prompt → provider → stream → preview → export
prompts/gringo-guide.system.md   Single source of truth (read-only zur Laufzeit)
examples/             2–3 fertige Beispiel-Guides (Cusco, Medellín) für die README
.github/workflows/pages.yml      Deploy auf GitHub Pages
```
Schnittstellen sind in `docs/CONTRACT.md` eingefroren — Pflichtlektüre für jeden Agent.

## Orchestrierung (4 OpenCode-Agents)
```
Agent 1 (Foundation) ──┬──> Agent 2 (Providers) ──┐
   sequentiell zuerst   │                          ├──> Agent 3 (Generation UX)
   legt Shell+Contract  ├──> Agent 4 (Content) ────┘         wired alles zusammen
                        │    (parallel zu 2, teils zu 3)
```
- **Agent 1 — Foundation:** zuerst allein. Shell, Theme, `store.js`, Settings-UI,
  Pages-Workflow, README-Skelett. Friert die Kontrakte praktisch ein.
- **Agent 2 — Providers:** startet nach 1. Erst Perplexity-CORS-Spike, dann die 3
  Adapter + `prompt.js` + `errors.js`. Parallel zu Agent 4.
- **Agent 3 — Generation UX:** braucht 1 (Shell/store) + 2-Interface (steht im
  Contract, kann also früh gegen den Contract coden; final testen wenn 2 fertig).
- **Agent 4 — Content:** parallel. README (EN, Badges, Screenshots-Platzhalter),
  Beispiel-Guides (DE), Prompt-Pack-Doku, SECURITY.md/CONTRIBUTING.md, Privacy-Note.

Kollisionsschutz: strikte Datei-Ownership laut Contract. Agents fassen nur ihre
Lane an; Interface-Änderung = im Report flaggen, nicht heimlich abweichen.

## Reihenfolge für Hanno (OpenCode)
1. Agent 1 laufen lassen, kurz gegenchecken (`open index.html` zeigt Shell).
2. Dann Agent 2 + Agent 4 parallel.
3. Zuletzt Agent 3 (wired zusammen), End-to-End-Test mit echtem Key.
4. Push + Pages aktivieren (Settings → Pages → Branch `main` / root).

## Definition of Done (Repo)
- `open index.html` läuft lokal ohne Server; identisch auf GH Pages.
- Echter Key → echter Guide für „Cusco, Peru" (DE) + „Lisbon, Portugal" (EN).
- Keine Secrets im Repo; Key nur im localStorage.
- README erklärt Setup + welche Provider funktionieren + Privacy.
