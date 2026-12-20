export function renderSidebar(container, { rooms, employees, futureModules, onSelectKey }) {
  const roomButtons = Object.values(rooms)
    .map(
      (r) => `
      <button class="nav-item" type="button" data-key="${r.id}">
        <span>${r.nome}</span>
        <span class="nav-item-meta">${r.id}</span>
      </button>
    `
    )
    .join('');

  const empButtons = Object.values(employees)
    .map(
      (e) => `
      <button class="nav-item" type="button" data-key="${e.id}">
        <span>${e.nome}</span>
        <span class="nav-item-meta">${e.cargo} • ${e.id}</span>
      </button>
    `
    )
    .join('');

  const futureItems = futureModules.map((m) => `<li>${m}</li>`).join('');

  container.innerHTML = `
    <div class="sidebar-section">
      <h2 class="sidebar-heading">Salas e Departamentos</h2>
      <div class="nav-list" data-group="rooms">${roomButtons}</div>
    </div>
    <div class="sidebar-section">
      <h2 class="sidebar-heading">Funcionários (Demo)</h2>
      <div class="nav-list" data-group="employees">${empButtons}</div>
    </div>
    <div class="sidebar-section">
      <h2 class="sidebar-heading">Etapas Futuras (Firebase)</h2>
      <ul class="future-list">${futureItems}</ul>
    </div>
  `;

  container.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => onSelectKey?.(btn.dataset.key));
  });
}

export function setActiveSidebarKey(container, activeKey) {
  container.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.key === activeKey);
  });
}