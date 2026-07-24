import { marked } from './lib/marked.esm.js';

let outputContainer = null;

export function initRender(containerId) {
  outputContainer = document.getElementById(containerId);
}

export function updatePreview(markdown) {
  if (outputContainer) {
    outputContainer.innerHTML = marked.parse(markdown);
  }
}

export function showLoading() {
  if (outputContainer) {
    outputContainer.innerHTML = '<div class="placeholder"><p>Dein Guide wird hier generiert... (KI forscht live)</p></div>';
  }
}

export function showError(kind, message) {
  if (outputContainer) {
    outputContainer.innerHTML = `<div class="placeholder" style="color: #ff5252;">
      <h3>Error (${kind})</h3>
      <p>${message}</p>
      <br/>
      <small>Hinweis: KI-Modelle können halluzinieren. Preise und Fakten ggf. gegenchecken.</small>
    </div>`;
  }
}
