import { LOCALITIES_BY_PROVINCE } from './candidaturas-localidades.js';

const PROVINCES = [
  'Bengo', 'Benguela', 'Bié', 'Cabinda', 'Cuando', 'Cubango', 'Cuanza Norte',
  'Cuanza Sul', 'Cunene', 'Huambo', 'Huíla', 'Icolo e Bengo', 'Luanda',
  'Lunda Norte', 'Lunda Sul', 'Malanje', 'Moxico', 'Moxico Leste', 'Namibe',
  'Uíge', 'Zaire',
];

const dialog = document.querySelector('#candidaturasDialog');
const content = document.querySelector('#candidaturasContent');
const closeButton = document.querySelector('#candidaturasClose');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function provinceOptions(selected = '') {
  return ['<option value="">Escolhe a província</option>', ...PROVINCES.map(province => `<option value="${escapeHtml(province)}"${province === selected ? ' selected' : ''}>${escapeHtml(province)}</option>`)].join('');
}

function localityOptions(province) {
  const localities = LOCALITIES_BY_PROVINCE[province] || [];
  return ['<option value="">Escolhe o bairro ou localidade</option>', ...localities.map(locality => `<option value="${escapeHtml(locality)}">${escapeHtml(locality)}</option>`)].join('');
}

function renderRoot() {
  content.innerHTML = `
    <span class="candidaturas-kicker">PULSO · CANDIDATURAS</span>
    <h2 id="candidaturasTitle">Que tipo de candidatura procuras?</h2>
    <p>Escolhe uma opção para começarmos a preparar o teu caminho. Esta área está a ser construída para ti.</p>
    <div class="candidaturas-choice-grid">
      <button class="candidaturas-choice candidaturas-choice--employment" type="button" data-candidaturas-step="employment"><span class="candidaturas-choice-icon"><img src="assets/logos/employment-3d.png" alt=""></span><strong>Emprego</strong><small>Procura por província e bairro.</small></button>
      <button class="candidaturas-choice candidaturas-choice--scholarship" type="button" data-candidaturas-step="scholarship"><span class="candidaturas-choice-icon"><img src="assets/logos/scholarship-3d.png" alt=""></span><strong>Bolsa</strong><small>Escolhe entre bolsa interna ou externa.</small></button>
    </div>`;
}

function renderEmployment() {
  content.innerHTML = `
    <button class="candidaturas-back" type="button" data-candidaturas-back>Voltar</button>
    <span class="candidaturas-kicker">CANDIDATURA · EMPREGO</span>
    <h2 id="candidaturasTitle">Onde procuras emprego?</h2>
    <p>Primeiro escolhe a província e depois o bairro ou localidade.</p>
    <div class="candidaturas-form-grid">
      <label>Província<select id="candidaturasProvince">${provinceOptions()}</select></label>
      <label>Bairro / localidade<select id="candidaturasDistrict" disabled><option value="">Escolhe primeiro a província</option></select></label>
    </div>
    <div class="candidaturas-note">A lista apresenta bairros, distritos e municípios disponíveis publicamente para a província escolhida. Será refinada quando a candidatura for activada.</div>
    <button class="candidaturas-primary" type="button" data-candidaturas-soon>Continuar</button>`;

  const province = content.querySelector('#candidaturasProvince');
  const district = content.querySelector('#candidaturasDistrict');
  province.addEventListener('change', () => {
    district.disabled = !province.value;
    district.innerHTML = province.value
      ? localityOptions(province.value)
      : '<option value="">Escolhe primeiro a província</option>';
  });
}

function renderScholarship() {
  content.innerHTML = `
    <button class="candidaturas-back" type="button" data-candidaturas-back>Voltar</button>
    <span class="candidaturas-kicker">CANDIDATURA · BOLSA</span>
    <h2 id="candidaturasTitle">Que tipo de bolsa procuras?</h2>
    <p>Escolhe a origem da bolsa para prepararmos a pesquisa certa.</p>
    <div class="candidaturas-choice-grid candidaturas-choice-grid--stacked">
      <button class="candidaturas-choice" type="button" data-candidaturas-soon><span class="candidaturas-choice-icon"><img src="assets/logos/scholarship-3d.png" alt=""></span><strong>Bolsa interna</strong><small>Oportunidades de estudo dentro de Angola.</small></button>
      <button class="candidaturas-choice" type="button" data-candidaturas-soon><span class="candidaturas-choice-icon"><img src="assets/logos/scholarship-3d.png" alt=""></span><strong>Bolsa externa</strong><small>Oportunidades de estudo fora de Angola.</small></button>
    </div>`;
}

function renderSoon() {
  content.innerHTML = `
    <div class="candidaturas-soon-screen">
      <span class="candidaturas-soon-lock" aria-hidden="true">⌁</span>
      <span class="candidaturas-kicker">CANDIDATURAS PULSO</span>
      <h2 id="candidaturasTitle">Em breve.</h2>
      <p>Estamos a preparar esta área para apresentar oportunidades e orientar cada candidatura com mais clareza.</p>
      <span class="candidaturas-soon-status">A funcionalidade está reservada para a próxima actualização.</span>
      <button class="candidaturas-primary" type="button" data-candidaturas-close>Fechar</button>
    </div>`;
}

function render(step = 'root') {
  if (step === 'employment') renderEmployment();
  else if (step === 'scholarship') renderScholarship();
  else if (step === 'soon') renderSoon();
  else renderRoot();
}

function openCandidaturas() {
  if (!dialog || !content) return;
  render();
  if (!dialog.open) dialog.showModal();
}

function closeCandidaturas() {
  if (dialog?.open) dialog.close();
}

document.querySelectorAll('[data-open-candidaturas]').forEach(button => button.addEventListener('click', openCandidaturas));
closeButton?.addEventListener('click', closeCandidaturas);
dialog?.addEventListener('click', event => {
  if (event.target === dialog) closeCandidaturas();
});
content?.addEventListener('click', event => {
  const step = event.target.closest('[data-candidaturas-step]')?.dataset.candidaturasStep;
  if (step) render(step);
  if (event.target.closest('[data-candidaturas-back]')) render();
  if (event.target.closest('[data-candidaturas-soon]')) render('soon');
  if (event.target.closest('[data-candidaturas-close]')) closeCandidaturas();
});
