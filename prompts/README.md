# Prompts

This directory contains the system prompt that powers Gringo-Guide.

## `gringo-guide.system.md`
This is the **single source of truth** for the LLM instructions. It is fetched at runtime by `src/prompt.js`. 

If you want to tweak the tone, add new sections (like "Best local gyms" or "Motorbike rental"), or change the requested format, you edit this file directly.

### Placeholders
The prompt uses placeholders that are replaced by the JavaScript app before sending it to the provider:
- `{{CITY}}`: The target destination typed by the user.
- `{{LANGUAGE}}`: The requested output language (e.g. "Deutsch", "English").

### Testing Prompt Changes
Because the app is a static site without a build step, testing prompt changes is incredibly easy:
1. Edit `gringo-guide.system.md`.
2. Save the file.
3. Refresh `index.html` in your browser.
4. Generate a new guide.

The new prompt will be used immediately.