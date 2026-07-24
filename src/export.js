export function setupExportButtons(containerId, markdown, city) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const exportDiv = document.createElement('div');
  exportDiv.className = 'export-actions';
  exportDiv.style.marginTop = '2rem';
  exportDiv.style.display = 'flex';
  exportDiv.style.gap = '1rem';
  exportDiv.style.borderTop = '1px solid var(--border-color)';
  exportDiv.style.paddingTop = '1rem';

  const downloadBtn = document.createElement('button');
  downloadBtn.textContent = 'Download .md';
  downloadBtn.onclick = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${city.replace(/\s+/g, '-').toLowerCase()}-guide.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printBtn = document.createElement('button');
  printBtn.textContent = 'Download PDF (Print)';
  printBtn.onclick = () => {
    window.print();
  };

  exportDiv.appendChild(downloadBtn);
  exportDiv.appendChild(printBtn);

  // Remove existing export buttons if we are regenerating
  const existing = container.querySelector('.export-actions');
  if (existing) existing.remove();

  container.appendChild(exportDiv);
}
