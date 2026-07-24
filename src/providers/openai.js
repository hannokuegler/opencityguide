import { ProviderError } from './errors.js';

export const meta = {
  id: "openai",
  label: "OpenAI (ChatGPT)",
  keyHint: "sk-proj-...",
  keyUrl: "https://platform.openai.com/api-keys",
  webSearch: true,
};

export async function* generate({ apiKey, city, language, systemPrompt, signal }) {
  if (!apiKey) throw new ProviderError('auth', 'API Key is missing');

  let response;
  try {
    response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      signal,
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Please generate the guide for ${city} in ${language}.` }
        ],
        stream: true,
      })
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ProviderError('network', `Network error: ${e.message}`);
  }

  if (!response.ok) {
    let errorKind = 'unknown';
    if (response.status === 401 || response.status === 403) errorKind = 'auth';
    else if (response.status === 429) errorKind = 'rate_limit';
    
    let errorText = await response.text();
    throw new ProviderError(errorKind, `HTTP ${response.status}: ${errorText}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    
    let lines = buffer.split('\n');
    buffer = lines.pop(); // Keep incomplete line
    
    for (let line of lines) {
      if (line.trim() === '') continue;
      if (line.startsWith('data: ')) {
        const dataStr = line.slice(6).trim();
        if (dataStr === '[DONE]') break;
        
        try {
          const data = JSON.parse(dataStr);
          const chunk = data.choices[0]?.delta?.content;
          if (chunk) {
            yield chunk;
          }
        } catch (e) {
          // Ignore
        }
      }
    }
  }
}
