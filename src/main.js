import {
  SECRETARIA_CONFIG,
  ROOM_REGISTRY,
  EMPLOYEE_REGISTRY,
  FUTURE_FIREBASE_MODULES
} from './config/secretariaConfig.js';
import { Office3D } from './office/office3d.js';
import { renderTopbar, setSceneSourcePill } from './components/topbar.js';
import { renderSidebar, setActiveSidebarKey } from './components/sidebar.js';
import { renderInfoPanel } from './components/infoPanel.js';

const topbarRoot = document.getElementById('topbar-root');
const sidebarRoot = document.getElementById('sidebar-root');
const infoPanelRoot = document.getElementById('info-panel-root');
const canvasContainer = document.getElementById('canvas-container');
const loadingOverlay = document.getElementById('loading-overlay');
const demoBanner = document.getElementById('demo-banner');
const errorToast = document.getElementById('error-toast');
const errorToastText = document.getElementById('error-toast-text');

renderTopbar(topbarRoot, {
  title: SECRETARIA_CONFIG.nome,
  subtitle: SECRETARIA_CONFIG.subtitulo,
  onToggleSidebar: () => {
    sidebarRoot.classList.toggle('is-collapsed');
  }
});

renderSidebar(sidebarRoot, {
  rooms: ROOM_REGISTRY,
  employees: EMPLOYEE_REGISTRY,
  futureModules: FUTURE_FIREBASE_MODULES,
  onSelectKey: (key) => {
    office.focusNodeByName(key);
  }
});

const office = new Office3D(canvasContainer, SECRETARIA_CONFIG, {
  onLoadingChange: (isLoading) => {
    loadingOverlay.classList.toggle('is-visible', isLoading);
  },
  onSourceChange: (source) => {
    setSceneSourcePill(source);
    demoBanner.hidden = source !== 'demo';
  },
  onError: (message) => {
    if (!message) {
      errorToast.hidden = true;
      return;
    }
    errorToastText.textContent = `Aviso: ${message}`;
    errorToast.hidden = false;
  },
  onSelect: (selection) => {
    const activeKey = selection?.classification?.key || null;
    setActiveSidebarKey(sidebarRoot, activeKey);
    renderInfoPanel(infoPanelRoot, selection, () => office.clearSelection());
  }
});

document.getElementById('btn-reset-view')?.addEventListener('click', () => office.resetView());
document.getElementById('btn-zoom-in')?.addEventListener('click', () => office.zoomIn());
document.getElementById('btn-zoom-out')?.addEventListener('click', () => office.zoomOut());
document.getElementById('btn-top-view')?.addEventListener('click', () => office.topView());
document.getElementById('btn-pan-left')?.addEventListener('click', () => office.panLeft());
document.getElementById('btn-pan-right')?.addEventListener('click', () => office.panRight());
document.getElementById('error-toast-close')?.addEventListener('click', () => {
  errorToast.hidden = true;
});

office.initScene();