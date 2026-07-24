# Contributing

We welcome contributions! Before you start, please read this guide to understand the architecture and rules of this project.

## Architecture Rules
1. **Vanilla ES Modules Only:** No build step, no Webpack, no Vite, no React/Vue. The app must run directly by opening `index.html` in a browser.
2. **No npm Dependencies:** Do not add a `package.json`. If you need a library (e.g., `marked.js`), include it via a CDN or bundle it in a single file inside the repository if absolutely necessary, but prefer native browser APIs.
3. **Strict File Ownership:** The project modules are separated by strict interfaces. Please review [`docs/CONTRACT.md`](docs/CONTRACT.md) before making changes. Do not change the defined interfaces without a very good reason (and state it in your PR).

## How to Contribute
1. Fork the repository.
2. Create a new branch (`git checkout -b feature/amazing-feature`).
3. Make your changes adhering to the architecture rules.
4. Test locally by just opening `index.html`.
5. Commit your changes (`git commit -m 'feat: add amazing feature'`).
6. Push to the branch (`git push origin feature/amazing-feature`).
7. Open a Pull Request.

## Adding a New Provider
If you want to add a new LLM provider:
1. Ensure the provider supports CORS from a browser (no proxy required).
2. Ensure the provider has **live web search** tools natively integrated.
3. Implement the interface defined in `docs/CONTRACT.md` and place the file in `src/providers/`.
4. Update `index.html` to add the option to the settings drawer.