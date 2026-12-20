export function renderTopbar(container, { title, subtitle, onToggleSidebar }) {
  container.innerHTML = `
    <div class="topbar">
      <div class="topbar-left">
        <button id="btn-toggle-sidebar" class="btn-icon" type="button" title="Alternar menu lateral">☰</button>
        <div class="brand-badge">SAS</div>
        <div class="topbar-titles">
          <h1 class="topbar-title">${escapeHtml(title)}</h1>
          <p class="topbar-subtitle">${escapeHtml(subtitle)}</p>
        </div>
      </div>
      <div class="topbar-right">
        <span id="scene-source-pill" class="status-pill">Carregando...</span>
      </div>
    </div>
  `;

  container.querySelector('#btn-toggle-sidebar')?.addEventListener('click', onToggleSidebar);
}

export function setSceneSourcePill(source) {
  const pill = document.getElementById('scene-source-pill');
  if (!pill) return;
  pill.classList.remove('is-demo', 'is-glb');
  if (source === 'glb') {
    pill.textContent = 'GLB Crocotile Ativo';
    pill.classList.add('is-glb');
  } else if (source === 'demo') {
    pill.textContent = 'Cenário Provisório';
    pill.classList.add('is-demo');
  } else {
    pill.textContent = 'Aguardando';
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}