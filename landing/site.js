const copyButton = document.querySelector('#copy-code');
const codeElement = document.querySelector('#launcher-code');
const statusElement = document.querySelector('#copy-status');

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('Clipboard access was blocked by the browser.');
  }
}

copyButton?.addEventListener('click', async () => {
  if (!codeElement || !statusElement) return;

  try {
    statusElement.textContent = 'Preparing audited build';
    const response = await fetch('./app.js', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Build download failed with HTTP ${response.status}.`);
    const code = await response.text();
    const isProductionIife = /^\s*\((?:function\(\)|\(\)\s*=>)/.test(code);
    if (!isProductionIife || !code.includes('"use strict"') || code.length < 100000) {
      throw new Error('The build artifact did not pass the launcher integrity check.');
    }
    await copyText(code);
    statusElement.textContent = `Copied ${(code.length / 1024).toFixed(0)} KB build`;
    copyButton.querySelector('span').textContent = 'Copied';
  } catch (error) {
    statusElement.textContent = error instanceof Error ? error.message : 'Copy failed. Try again.';
  }

  window.setTimeout(() => {
    statusElement.textContent = 'Ready to copy';
    copyButton.querySelector('span').textContent = 'Copy code';
  }, 2400);
});
