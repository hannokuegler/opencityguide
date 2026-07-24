let cachedPrompt = null;

export async function buildPrompt({ city, language }) {
  if (!cachedPrompt) {
    try {
      const res = await fetch('prompts/gringo-guide.system.md');
      if (!res.ok) {
        throw new Error(`Failed to fetch prompt: ${res.status}`);
      }
      cachedPrompt = await res.text();
    } catch (err) {
      throw new Error(`Failed to load system prompt: ${err.message}`);
    }
  }
  
  return cachedPrompt
    .replace(/\{\{CITY\}\}/g, city)
    .replace(/\{\{LANGUAGE\}\}/g, language);
}
