export function renderInfoPanel(container, selection, onClose) {
  if (!selection) {
    container.classList.remove('is-open');
    container.innerHTML = '';
    return;
  }

  const { classification } = selection;
  const { kind, key, meta } = classification;

  let bodyHtml = '';
  let kicker = 'Elemento';
  let title = key;

  if (kind === 'room') {
    kicker = 'Sala / Departamento';
    title = meta.nome || key;
    bodyHtml = `
      <span class="info-badge">Informações demonstrativas (fictícias)</span>
      <div class="info-card">
        <div class="info-row"><span class="info-label">ID no GLB</span><span class="info-value">${key}</span></div>
        <div class="info-row"><span class="info-label">Departamento</span><span class="info-value">${meta.departamento || '-'}</span></div>
        <div class="info-row"><span class="info-label">Localização</span><span class="info-value">${meta.andar || '-'}</span></div>
        <div class="info-row"><span class="info-label">Capacidade</span><span class="info-value">${meta.capacidade ?? '-'} pessoas</span></div>
      </div>
      <div class="info-card">
        <span class="info-label">Descrição (demo)</span>
        <p style="margin:0;font-size:12px;line-height:1.5;">${meta.descricaoFicticia || 'Sem descrição.'}</p>
      </div>
    `;
  } else if (kind === 'employee') {
    kicker = 'Funcionário';
    title = meta.nome || key;
    bodyHtml = `
      <span class="info-badge">Dados fictícios • Pronto para Cloud Firestore</span>
      <div class="info-card">
        <div class="info-row"><span class="info-label">ID no GLB</span><span class="info-value">${key}</span></div>
        <div class="info-row"><span class="info-label">Cargo</span><span class="info-value">${meta.cargo || '-'}</span></div>
        <div class="info-row"><span class="info-label">Departamento</span><span class="info-value">${meta.departamento || '-'}</span></div>
        <div class="info-row"><span class="info-label">Presença (demo)</span><span class="info-value">${meta.presencaDemo || '-'}</span></div>
        <div class="info-row"><span class="info-label">Ref. Futura</span><span class="info-value">${meta.firestoreRef || '-'}</span></div>
      </div>
    `;
  } else {
    kicker = 'Objeto do Cenário';
    title = meta.nome || key;
    bodyHtml = `
      <span class="info-badge">Objeto identificado por hierarquia</span>
      <div class="info-card">
        <div class="info-row"><span class="info-label">ID no GLB</span><span class="info-value">${key}</span></div>
        <div class="info-row"><span class="info-label">Categoria</span><span class="info-value">${meta.categoria || '-'}</span></div>
      </div>
    `;
  }

  container.classList.add('is-open');
  container.innerHTML = `
    <div class="info-panel-inner">
      <div class="info-header">
        <div>
          <div class="info-kicker">${kicker}</div>
          <h2 class="info-title">${title}</h2>
        </div>
        <button id="btn-close-panel" class="btn-icon" type="button" aria-label="Fechar painel">✕</button>
      </div>
      ${bodyHtml}
    </div>
  `;

  container.querySelector('#btn-close-panel')?.addEventListener('click', onClose);
}