(() => {
  const dialog = document.querySelector('#appDownloadDialog');
  const openButton = document.querySelector('#appDownloadButton');
  if (!dialog || !openButton) return;

  const close = () => { if (dialog.open) dialog.close(); };
  const notifyButton = dialog.querySelector('#appDownloadNotify');
  const notifyKey = 'pulso-app-store-notify';

  function refreshNotifyState() {
    if (!notifyButton) return;
    const saved = localStorage.getItem(notifyKey) === '1';
    notifyButton.classList.toggle('is-saved', saved);
    notifyButton.textContent = saved ? '✓ Aviso guardado' : '♧ Notificar-me quando estiver disponível';
    notifyButton.setAttribute('aria-pressed', String(saved));
  }

  openButton.addEventListener('click', () => {
    refreshNotifyState();
    if (!dialog.open) dialog.showModal();
  });
  dialog.querySelector('#appDownloadClose')?.addEventListener('click', close);
  dialog.querySelector('#appDownloadContinue')?.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  notifyButton?.addEventListener('click', () => {
    const saved = localStorage.getItem(notifyKey) === '1';
    localStorage.setItem(notifyKey, saved ? '0' : '1');
    refreshNotifyState();
  });
})();
