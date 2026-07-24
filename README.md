# gringo-guide

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![No backend](https://img.shields.io/badge/backend-none-brightgreen)
![Bring your own key](https://img.shields.io/badge/LLM-bring_your_own_key-blue)

**Type a city. Get an honest, no-BS travel guide.**

A zero-backend static web app that generates *Gringo-Style* travel guides —
unvarnished, practical, marketing-fluff-free. You bring your own LLM API key; the
key never leaves your browser and we host nothing.

> ⚠️ Work in progress — scaffolding stage. See [`docs/PLAN.md`](docs/PLAN.md).

## How it works
1. Open the app (GitHub Pages or `index.html` locally).
2. Paste your own API key (Anthropic / OpenAI / Perplexity) — stored only in your
   browser's `localStorage`.
3. Type a city (`Cusco, Peru`), pick a language, hit generate.
4. The app sends the [Gringo-Style prompt](prompts/gringo-guide.system.md) to your
   chosen provider, which researches live on the web and streams back the guide.
5. Download it as Markdown or PDF for offline reading on the plane.

## Why "bring your own key"?
We provide no LLM and no server — so there's nothing to pay for, host, or trust
us with. Your key talks directly to your provider. The generated guides are only
as good (and as current) as the model you point it at, and it **must** support
live web search.

## Supported providers
| Provider | Model | Web search | Status |
|----------|-------|-----------|--------|
| Anthropic | Claude + web_search tool | ✅ | planned |
| OpenAI | Responses API + web_search | ✅ | planned |
| Perplexity | sonar / sonar-pro | ✅ | experimental (CORS check) |

## Development
Pure vanilla ES modules — no build step. Just open `index.html`. Module
interfaces are frozen in [`docs/CONTRACT.md`](docs/CONTRACT.md).

## License
MIT © 2026 Hanno Kügler
