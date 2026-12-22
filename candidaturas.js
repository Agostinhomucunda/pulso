import { LOCALITIES_BY_PROVINCE } from './candidaturas-localidades.js';
import { CLINICS_BY_PROVINCE } from './candidaturas-clinicas.js';
import { EDUCATION_BY_PROVINCE } from './candidaturas-educacao.js';
import { BUSINESSES_BY_PROVINCE } from './candidaturas-empresas.js';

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

function institutionCards(province, locality = '', category = 'all') {
  const health = (CLINICS_BY_PROVINCE[province] || []).map(([name, place, image]) => ({ name, place, image, category: 'Saúde' }));
  const education = (EDUCATION_BY_PROVINCE[province] || []).map(([name, place, image]) => ({ name, place, image, category: 'Educação' }));
  const businesses = (BUSINESSES_BY_PROVINCE[province] || []).map(([name, place, image]) => ({ name, place, image, category: 'Empresas e Serviços' }));
  const institutions = [...health, ...education, ...businesses];
  if (!institutions.length) {
    return `<div class="candidaturas-empty-state"><span class="candidaturas-empty-icon" aria-hidden="true">+</span><strong>Ainda não há instituições disponíveis</strong><p>Estamos a confirmar as instituições desta província para apresentar oportunidades reais.</p></div>`;
  }
  const byCategory = category === 'all' ? institutions : institutions.filter(institution => institution.category === category);
  const byLocality = locality ? byCategory.filter(institution => institution.place === locality) : byCategory;
  const visibleInstitutions = byLocality.length ? byLocality : byCategory;
  return visibleInstitutions.map(({ name, place, image, category: institutionCategory }, index) => `
    <article class="candidaturas-clinic-card">
      <div class="candidaturas-clinic-photo"><img src="${escapeHtml(image)}" alt="Imagem de referência de ${escapeHtml(name)}" loading="lazy"><span class="candidaturas-clinic-rank">#${index + 1}</span></div>
      <div class="candidaturas-clinic-body">
        <span class="candidaturas-clinic-type">${escapeHtml(institutionCategory)} · ${escapeHtml(province)}</span>
        <h3>${escapeHtml(name)}</h3>
        <p class="candidaturas-clinic-location">${escapeHtml(place)}</p>
        <div class="candidaturas-clinic-rating" aria-label="Classificação de 4 em 5">★★★★<span>★</span></div>
        <div class="candidaturas-clinic-vacancies"><span>Vagas disponíveis</span><strong>Indisponível por enquanto</strong></div>
        <button class="candidaturas-clinic-apply" type="button" data-institution-name="${escapeHtml(name)}">Enviar candidatura</button>
      </div>
    </article>`).join('');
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
    <div class="candidaturas-note">A lista apresenta bairros, distritos e municípios disponíveis publicamente para a província escolhida. Escolhe uma localidade para filtrar as clínicas ou continua para ver todas as instituições recebidas.</div>
    <button class="candidaturas-primary" type="button" data-candidaturas-clinics disabled>Ver instituições</button>`;

  const province = content.querySelector('#candidaturasProvince');
  const district = content.querySelector('#candidaturasDistrict');
  const continueButton = content.querySelector('[data-candidaturas-clinics]');
  province.addEventListener('change', () => {
    district.disabled = !province.value;
    continueButton.disabled = !province.value;
    district.innerHTML = province.value
      ? localityOptions(province.value)
      : '<option value="">Escolhe primeiro a província</option>';
  });
}

function renderClinics(province, locality = '') {
  const category = window.__pulsoClinicCategory || 'all';
  content.innerHTML = `
    <button class="candidaturas-back" type="button" data-candidaturas-back>Voltar</button>
    <span class="candidaturas-kicker">CANDIDATURA · EMPREGO</span>
    <h2 id="candidaturasTitle">Instituições disponíveis</h2>
    <p>Consulta instituições de Saúde, Educação e Empresas e Serviços — incluindo ensino primário e várias áreas de docência — e filtra o sector que procuras.</p>
    <div class="candidaturas-institution-filters" role="group" aria-label="Filtrar instituições">
      <button type="button" class="${category === 'all' ? 'is-active' : ''}" data-institution-filter="all">Todas</button>
      <button type="button" class="${category === 'Saúde' ? 'is-active' : ''}" data-institution-filter="Saúde">Saúde</button>
      <button type="button" class="${category === 'Educação' ? 'is-active' : ''}" data-institution-filter="Educação">Educação</button>
      <button type="button" class="${category === 'Empresas e Serviços' ? 'is-active' : ''}" data-institution-filter="Empresas e Serviços">Empresas e Serviços</button>
    </div>
    <div class="candidaturas-clinic-grid">${institutionCards(province, locality, category)}</div>`;
}

function renderApplicationNotice(clinicName) {
  content.innerHTML = `
    <div class="candidaturas-soon-screen candidaturas-application-notice">
      <span class="candidaturas-soon-lock" aria-hidden="true">✓</span>
      <span class="candidaturas-kicker">CANDIDATURA · EMPREGO</span>
      <h2 id="candidaturasTitle">Candidatura em preparação.</h2>
      <p>Seleccionaste <strong>${escapeHtml(clinicName)}</strong>. As vagas e os requisitos ainda estão a ser confirmados pela instituição.</p>
      <span class="candidaturas-soon-status">O botão de envio ficará activo assim que recebermos o número de vagas e os sectores disponíveis.</span>
      <button class="candidaturas-primary" type="button" data-candidaturas-close>Fechar</button>
    </div>`;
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
  else if (step === 'clinics') renderClinics(window.__pulsoClinicProvince || '', window.__pulsoClinicLocality || '');
  else if (step === 'application') renderApplicationNotice(window.__pulsoClinicName || 'esta clínica');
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
  if (event.target.closest('[data-candidaturas-clinics]')) {
    window.__pulsoClinicProvince = content.querySelector('#candidaturasProvince')?.value || '';
    window.__pulsoClinicLocality = content.querySelector('#candidaturasDistrict')?.value || '';
    render('clinics');
  }
  const filterButton = event.target.closest('[data-institution-filter]');
  if (filterButton) {
    window.__pulsoClinicCategory = filterButton.dataset.institutionFilter || 'all';
    render('clinics');
  }
  const clinicButton = event.target.closest('[data-institution-name]');
  if (clinicButton) {
    window.__pulsoClinicName = clinicButton.dataset.institutionName || '';
    render('application');
  }
  if (event.target.closest('[data-candidaturas-soon]')) render('soon');
  if (event.target.closest('[data-candidaturas-close]')) closeCandidaturas();
});
