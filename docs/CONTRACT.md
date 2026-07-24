# Module Contract — gringo-guide

**Purpose:** frozen interfaces so multiple agents can build in parallel without
stepping on each other. If you need to change a signature here, STOP and flag it
in your report — do not silently diverge.

Pure static site. No backend, no build step required (vanilla ES modules loaded
directly by `index.html`). Optional tooling (formatter/linter) may be added but
must not become a runtime dependency.

## File ownership (who owns what — do not edit files outside your lane)

| Path | Owner | Notes |
|------|-------|-------|
| `index.html`, `styles/**` | Agent 1 (Foundation) | app shell, layout, theme, settings drawer |
| `src/store.js` | Agent 1 | localStorage: key + settings + history |
| `src/providers/**`, `src/prompt.js` | Agent 2 (Providers) | LLM adapters + prompt templating |
| `src/app.js`, `src/render.js`, `src/export.js` | Agent 3 (Generation UX) | wiring, streaming, markdown→HTML, PDF/MD export |
| `README.md`, `docs/**` (except this file after freeze), `examples/**` | Agent 4 (Content) | docs, example guides, prompt pack |
| `.github/workflows/pages.yml` | Agent 1 | GitHub Pages deploy |

Shared, append-only: `prompts/gringo-guide.system.md` is READ-ONLY for all
agents (Agent 2 fetches it at runtime). Content tweaks go through Agent 4.

## Provider adapter interface (`src/providers/*.js`)

Every provider module exports **one** async generator with this exact shape:

```js
// src/providers/anthropic.js  (also: openai.js, perplexity.js)
export const meta = {
  id: "anthropic",              // stable key used in settings
  label: "Anthropic (Claude)",  // shown in the UI
  keyHint: "sk-ant-...",        // placeholder for the key field
  keyUrl: "https://console.anthropic.com/settings/keys",
  webSearch: true,              // MUST be true — guide needs live research
};

/**
 * Streams the generated guide as Markdown chunks.
 * @param {Object} args
 * @param {string} args.apiKey   user's key (from store, never logged)
 * @param {string} args.city     e.g. "Cusco, Peru"
 * @param {string} args.language e.g. "German" | "English"
 * @param {string} args.systemPrompt  fully-templated prompt text
 * @param {AbortSignal} args.signal    for cancel
 * @yields {string} incremental Markdown text (append to previous)
 * @throws {ProviderError} on auth / rate / cors / network failure
 */
export async function* generate({ apiKey, city, language, systemPrompt, signal }) { /* ... */ }
```

`ProviderError` (defined in `src/providers/errors.js`, owned by Agent 2):
```js
class ProviderError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
  // kind ∈ "auth" | "rate_limit" | "cors" | "no_websearch" | "network" | "unknown"
}
```

### Provider notes (Agent 2 must handle these realities)
- **Anthropic:** Messages API + `web_search` tool. Browser calls REQUIRE header
  `anthropic-dangerous-direct-browser-access: true`. Streaming via SSE.
- **OpenAI:** Responses API with the `web_search` tool. CORS from browser works.
- **Perplexity:** `sonar` / `sonar-pro` are search-native. **CORS is unverified**
  — Agent 2's FIRST task is a 5-min spike: does a browser `fetch` to Perplexity
  succeed cross-origin? If it hard-fails CORS, mark the provider `experimental`
  in `meta` and surface a clear message; do NOT block the other two providers.

## prompt.js interface (`src/prompt.js`, Agent 2)
```js
// Fetches prompts/gringo-guide.system.md once, caches it, fills placeholders.
export async function buildPrompt({ city, language }) // -> Promise<string>
```

## store.js interface (`src/store.js`, Agent 1)
```js
export const store = {
  getKey(providerId),           // -> string | null   (localStorage)
  setKey(providerId, key),      // persist
  getSettings(),                // -> { providerId, language }
  setSettings(partial),         // merge + persist
  getHistory(),                 // -> [{ city, ts, markdown }]
  addHistory(entry),
};
```
Keys live ONLY in localStorage. Never send them anywhere except the chosen
provider's own endpoint. Never log them.

## app.js wiring (`src/app.js`, Agent 3)
Reads store → builds prompt (prompt.js) → picks provider module by
`settings.providerId` → consumes the async generator → streams into `render.js`
preview → enables `export.js` (Download .md / Download .pdf) when done.

## Definition of done (all agents)
- Opens as a static file (`open index.html`) AND via GitHub Pages — no server.
- No secrets in the repo. Key only in localStorage.
- Works in current Chrome + Safari.
- README shows how to run + which providers work.
