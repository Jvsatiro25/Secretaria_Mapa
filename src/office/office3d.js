import * as THREE from 'three';
import { CameraController } from './camera.js';
import { InteractionManager } from './interactions.js';
import { loadSecretariaModel, buildDemoScenario } from './modelLoader.js';

export class Office3D {
  constructor(container, config, callbacks = {}) {
    this.container = container;
    this.config = config;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.cameraController = new CameraController(this.renderer.domElement, config.camera);
    this.interactions = new InteractionManager(
      this.cameraController.camera,
      this.renderer.domElement,
      (selection) => this.callbacks.onSelect?.(selection)
    );

    this._setupLights();
    this._setupGrid();

    this.currentModelRoot = null;
    this.namedNodes = new Map();
    this.source = 'none';

    this._rafId = null;
    this._lastTime = performance.now();
    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);

    this._animate();
  }

  _setupLights() {
    const ambient = new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.9);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(18, 28, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 80;
    const d = 22;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    this.scene.add(dirLight);
  }

  _setupGrid() {
    const grid = new THREE.GridHelper(44, 44, 0x334155, 0x1e293b);
    grid.position.y = -0.31;
    this.scene.add(grid);
  }

  async initScene() {
    this.callbacks.onLoadingChange?.(true);
    try {
      const loaded = await loadSecretariaModel(this.config.modelUrl);
      this._attachRoot(loaded);
      this.callbacks.onError?.(null);
    } catch (err) {
      const demo = buildDemoScenario();
      this._attachRoot(demo);
      this.callbacks.onError?.(err.message || 'Falha ao carregar /models/secretaria.glb');
    } finally {
      this.callbacks.onLoadingChange?.(false);
    }
  }

  _attachRoot({ root, source, namedNodes }) {
    if (this.currentModelRoot) {
      this.scene.remove(this.currentModelRoot);
    }
    this.currentModelRoot = root;
    this.namedNodes = namedNodes;
    this.source = source;
    this.scene.add(root);
    this.interactions.setTargetRoot(root);
    console.log('[Office3D] Origem:', source, '| Nós nomeados:', [...namedNodes.keys()]);
    this.callbacks.onSourceChange?.(source, namedNodes);
  }

  focusNodeByName(name) {
    const node = this.namedNodes.get(name);
    if (!node) return false;

    const classification = node.userData.classification;
    if (classification) {
      this.interactions.selectByNode(node, classification);
    }

    const box = new THREE.Box3().setFromObject(node);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z, 3);

    const offset = new THREE.Vector3(radius * 1.15, radius * 0.95, radius * 1.25);
    this.cameraController.flyTo(center.clone().add(offset), center);
    return true;
  }

  clearSelection() {
    this.interactions.clearSelection();
    this.callbacks.onSelect?.(null);
  }

  resetView() {
    this.clearSelection();
    this.cameraController.resetOverview();
  }

  zoomIn() {
    this.cameraController.zoomStep(0.8);
  }

  zoomOut() {
    this.cameraController.zoomStep(1.25);
  }

  topView() {
    this.cameraController.setTopView();
  }

  panLeft() {
    this.cameraController.panHorizontal(-3.5);
  }

  panRight() {
    this.cameraController.panHorizontal(3.5);
  }

  _handleResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.cameraController.resize(w, h);
  }

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());
    const now = performance.now();
    const deltaMs = now - this._lastTime;
    this._lastTime = now;

    this.cameraController.update(deltaMs);
    this.renderer.render(this.scene, this.cameraController.camera);
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    this.interactions.dispose();
    this.cameraController.dispose();
    this.renderer.dispose();
  }
}