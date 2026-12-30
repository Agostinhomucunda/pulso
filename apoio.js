(() => {
  const paymentMarkup = `
    <dialog class="support-dialog" id="supportDialog" aria-labelledby="supportTitle">
      <button class="support-close" type="button" data-support-close aria-label="Fechar">×</button>
      <div class="support-content">
        <div class="support-brand">
          <img class="support-brand-logo" src="assets/pulso-logo-test.png" alt="">
          <span class="support-brand-name">PULSO</span>
          <span class="support-brand-divider" aria-hidden="true"></span>
          <span class="support-brand-country"><span class="support-country-flag" aria-hidden="true">🇦🇴</span> ANGOLA</span>
        </div>
        <h2 id="supportTitle">Obrigado pelo teu apoio!</h2>
        <p class="support-thanks">A tua contribuição ajuda a manter este trabalho de aproximação a oportunidades de estudo e carreira em Angola.</p>
        <section class="payment-method" aria-label="PayPay AO">
          <img src="assets/paypay-ao.png" alt="PayPay AO" class="payment-logo payment-logo-paypay">
          <div class="payment-info"><span>Referência PayPay AO</span><strong>929315327</strong></div>
          <button type="button" class="copy-payment" data-copy-payment="929315327" data-copy-success="Referência PayPay copiada.">Copiar</button>
        </section>
        <section class="payment-method payment-method-multicaixa" aria-label="Multicaixa Express">
          <img src="assets/multicaixa-express.jpg" alt="Multicaixa Express" class="payment-logo payment-logo-multicaixa">
          <div class="payment-details"><div class="payment-info payment-heading"><strong>Multicaixa / Referência</strong><span>Pagamentos ao Estado / Serviços</span></div><div class="payment-info"><span>Entidade</span><strong>10116</strong></div><div class="payment-info"><span>Referência</span><strong>929315327</strong></div></div>
          <div class="payment-actions">
            <button type="button" class="copy-payment" data-copy-payment="10116" data-copy-success="Entidade copiada.">Copiar Entidade</button>
            <button type="button" class="copy-payment" data-copy-payment="929315327" data-copy-success="Referência copiada.">Copiar Referência</button>
          </div>
        </section>
        <p class="support-copy-feedback" role="status" aria-live="polite"></p>
        <p class="support-confirmation"><span class="support-confirmation-mark" aria-hidden="true">✓</span><span>Confirmação segura • Obrigado por apoiar o PULSO</span></p>
      </div>
    </dialog>
    <dialog class="support-ad-overlay" id="supportAdOverlay" aria-label="Anúncio de apoio" hidden>
      <div class="support-ad-card" role="dialog" aria-modal="true" aria-label="Apoio ao PULSO">
        <button class="support-ad-close" type="button" data-ad-close aria-label="Fechar anúncio">×</button>
        <button class="support-ad-image-button" type="button" data-support-open aria-label="Abrir opções de apoio">
          <img src="assets/apelo-pulso.png" alt="Cada oportunidade pode abrir um caminho. O teu apoio aproxima mais pessoas de novas oportunidades. Apoiar." width="1200" height="900">
        </button>
      </div>
    </dialog>`;
  document.body.insertAdjacentHTML('beforeend', paymentMarkup);
  const dialog = document.getElementById('supportDialog');
  const overlay = document.getElementById('supportAdOverlay');
  let previousFocus = null;
  const openSupport = () => { previousFocus = document.activeElement; if (!dialog.open) dialog.showModal(); };
  const closeAd = () => { if (overlay.open) overlay.close(); overlay.hidden = true; document.body.classList.remove('support-ad-open'); };
  overlay.addEventListener('close', () => { overlay.hidden = true; document.body.classList.remove('support-ad-open'); });
  window.PulsoSupportAd = {
    show() { overlay.hidden = false; document.body.classList.add('support-ad-open'); if (!overlay.open) overlay.showModal(); },
    close: closeAd,
  };
  document.addEventListener('click', async event => {
    if (event.target.closest('[data-support-open]')) { closeAd(); openSupport(); return; }
    if (event.target.closest('[data-support-close]')) { dialog.close(); return; }
    if (event.target.closest('[data-ad-close]')) { closeAd(); return; }
    const copy = event.target.closest('[data-copy-payment]');
    if (!copy) return;
    const value = copy.dataset.copyPayment;
    const feedback = dialog.querySelector('.support-copy-feedback');
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
      else {
        const field = document.createElement('textarea'); field.value = value; field.style.position = 'fixed'; field.style.opacity = '0';
        document.body.append(field); field.select();
        if (!document.execCommand('copy')) throw new Error('copy failed');
        field.remove();
      }
      feedback.textContent = copy.dataset.copySuccess || 'Referência copiada.';
    } catch { feedback.textContent = 'Não foi possível copiar. Podes selecionar a referência manualmente.'; }
  });
  dialog.addEventListener('close', () => { if (previousFocus?.isConnected) previousFocus.focus(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !overlay.hidden) closeAd(); });

  // O anúncio é apresentado ao entrar no painel inicial, uma vez por sessão.
  if (document.body.classList.contains('dashboard-body')) {
    const showDashboardAd = () => {
      if (location.hash && location.hash !== '#overview') return;
      try { if (sessionStorage.getItem('pulso-support-ad-seen')) return; sessionStorage.setItem('pulso-support-ad-seen', '1'); } catch {}
      window.setTimeout(() => window.PulsoSupportAd.show(), 450);
    };
    window.addEventListener('pulso:dashboard-ready', showDashboardAd, { once: true });
    if (window.__pulsoDashboardReady) showDashboardAd();
  }
  // Na consulta, a sobreposição permanece acima do spinner enquanto os dados são procurados.
  document.addEventListener('pulso:consult-start', () => window.PulsoSupportAd.show());
  document.addEventListener('pulso:consult-finish', closeAd);
})();
