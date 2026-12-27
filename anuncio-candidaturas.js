(() => {
  const dialog = document.getElementById('anuncioDialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const closeBtn = document.getElementById('anuncioClose');
  const storageKey = 'pulso-anuncio-candidaturas-visto';

  function alreadySeen() {
    try { return sessionStorage.getItem(storageKey) === '1'; } catch { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(storageKey, '1'); } catch {}
  }
  function closeAnuncio() {
    markSeen();
    if (dialog.open) dialog.close();
  }

  closeBtn?.addEventListener('click', closeAnuncio);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeAnuncio();
  });
  dialog.addEventListener('close', markSeen);

  // Aparece logo ao abrir a página inicial, uma vez por sessão.
  if (alreadySeen()) return;
  const show = () => {
    if (alreadySeen() || dialog.open) return;
    try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
  };
  if (document.readyState === 'complete') setTimeout(show, 900);
  else window.addEventListener('load', () => setTimeout(show, 900), { once: true });
})();
