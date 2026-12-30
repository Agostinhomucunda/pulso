(() => {
  const form = document.getElementById('priorityForm');
  const province = document.getElementById('province');
  const selected = { sector: 'Saúde', type: 'Emprego' };

  document.querySelectorAll('.priority-options').forEach((group) => {
    const key = group.dataset.group;
    group.querySelectorAll('.priority-option').forEach((button) => {
      button.addEventListener('click', () => {
        selected[key] = button.dataset.value;
        group.querySelectorAll('.priority-option').forEach((item) => {
          const active = item === button;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-pressed', String(active));
        });
      });
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = [
      'Olá, PULSO! Quero aderir ao Serviço Exclusivo PULSO Prioridade.',
      '',
      `Sector de interesse: ${selected.sector}`,
      `Província: ${province.value}`,
      `Tipo de oportunidade: ${selected.type}`,
      '',
      'Nome e contacto: ',
      'Mensagem adicional: '
    ].join('\n');
    window.open(`https://wa.me/244929315327?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });
})();
