import { store } from './store.js';
import { buildPrompt } from './prompt.js';
import { updatePreview, showLoading, showError, initRender } from './render.js';
import { setupExportButtons } from './export.js';

// Dynamically load providers to avoid loading them all upfront
const providers = {
  anthropic: () => import('./providers/anthropic.js'),
  openai: () => import('./providers/openai.js'),
  perplexity: () => import('./providers/perplexity.js')
};

let activeController = null;

document.addEventListener('DOMContentLoaded', () => {
  initRender('output-area');
  
  const cityInput = document.getElementById('city-input');
  const languageSelect = document.getElementById('language-select');
  const generateBtn = document.getElementById('generate-btn');
  const settingsToggle = document.getElementById('settings-toggle');
  const settingsDrawer = document.getElementById('settings-drawer');
  const providerSelect = document.getElementById('provider-select');
  const apiKeyInput = document.getElementById('api-key-input');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  
  // Load settings on init
  const settings = store.getSettings();
  providerSelect.value = settings.providerId || 'anthropic';
  languageSelect.value = settings.language || 'DE';
  
  const loadKeyForProvider = (pid) => {
    const key = store.getKey(pid);
    apiKeyInput.value = key || '';
  };
  loadKeyForProvider(providerSelect.value);

  // Update input when provider changes in settings
  providerSelect.addEventListener('change', (e) => {
    loadKeyForProvider(e.target.value);
  });

  const closeDrawer = () => settingsDrawer.classList.remove('open');
  
  settingsToggle.addEventListener('click', () => {
    settingsDrawer.classList.add('open');
  });
  
  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener('click', closeDrawer);
  }

  // Save settings
  saveSettingsBtn.addEventListener('click', () => {
    const pid = providerSelect.value;
    store.setSettings({ providerId: pid, language: languageSelect.value });
    store.setKey(pid, apiKeyInput.value.trim());
    closeDrawer();
  });

  // Generate logic
  generateBtn.addEventListener('click', async () => {
    const city = cityInput.value.trim();
    if (!city) {
      alert("Bitte eine Stadt eingeben (z.B. Cusco, Peru).");
      return;
    }

    // Cancel running request
    if (activeController) {
      activeController.abort();
      activeController = null;
      generateBtn.textContent = 'Generate';
      return;
    }

    // Save language setting if it was changed without opening drawer
    store.setSettings({ language: languageSelect.value });

    const { providerId, language } = store.getSettings();
    const apiKey = store.getKey(providerId);

    if (!apiKey) {
      settingsDrawer.classList.add('open');
      alert(`API Key fehlt für Provider: ${providerId}`);
      return;
    }

    activeController = new AbortController();
    generateBtn.textContent = 'Cancel';
    showLoading();

    try {
      const providerModule = await providers[providerId]();
      const systemPrompt = await buildPrompt({ city, language });
      
      const generator = providerModule.generate({
        apiKey,
        city,
        language,
        systemPrompt,
        signal: activeController.signal
      });

      let fullMarkdown = '';
      for await (const chunk of generator) {
        fullMarkdown += chunk;
        updatePreview(fullMarkdown);
      }
      
      // Add a small disclaimer about hallucinations
      const disclaimer = "\n\n---\n*Hinweis: KIs können halluzinieren. Preise und Fakten immer gegenchecken.*";
      fullMarkdown += disclaimer;
      updatePreview(fullMarkdown);
      
      // Inject export buttons
      setupExportButtons('output-area', fullMarkdown, city);
      
      // Save history
      store.addHistory({ city, ts: Date.now(), markdown: fullMarkdown });

    } catch (e) {
      if (e.name === 'AbortError') {
        showError('cancelled', 'Generierung vom Nutzer abgebrochen.');
      } else if (e.name === 'ProviderError') {
        showError(e.kind, e.message);
      } else {
        showError('unknown', e.message);
      }
    } finally {
      activeController = null;
      generateBtn.textContent = 'Generate';
    }
  });
});
