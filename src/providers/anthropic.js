import { ProviderError } from './errors.js';

export const meta = {
  id: "anthropic",
  label: "Anthropic (Claude)",
  keyHint: "sk-ant-...",
  keyUrl: "https://console.anthropic.com/settings/keys",
  webSearch: true,
};

export async function* generate({ apiKey, city, language, systemPrompt, signal }) {
  if (!apiKey) throw new ProviderError('auth', 'API Key is missing');

  let response;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      signal,
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-latest',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: `Please generate the guide for ${city} in ${language}.` }],
        stream: true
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
      if (line.startsWith('data: ')) {
        const dataStr = line.slice(6).trim();
        if (dataStr === '[DONE]') continue;
        
        try {
          const data = JSON.parse(dataStr);
          if (data.type === 'content_block_delta' && data.delta && data.delta.text) {
            yield data.delta.text;
          }
        } catch (e) {
          // Ignore partial parse errors
        }
      }
    }
  }
}
