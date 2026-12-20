import * as THREE from 'three';
import { classifyObjectByName } from './modelLoader.js';

export class InteractionManager {
  constructor(camera, domElement, onSelect) {
    this.camera = camera;
    this.domElement = domElement;
    this.onSelect = onSelect;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.targetRoot = null;

    this._pointerDownPos = { x: 0, y: 0 };
    this._highlightedNodes = [];
    this._selectedEntity = null;

    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    domElement.addEventListener('pointerdown', this._onPointerDown);
    domElement.addEventListener('pointerup', this._onPointerUp);
  }

  setTargetRoot(root) {
    this.clearSelection();
    this.targetRoot = root;
  }

  _handlePointerDown(event) {
    this._pointerDownPos = { x: event.clientX, y: event.clientY };
  }

  _handlePointerUp(event) {
    // Ignora arrastes da câmera (OrbitControls)
    const dx = event.clientX - this._pointerDownPos.x;
    const dy = event.clientY - this._pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    if (!this.targetRoot) return;

    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.targetRoot.children, true);

    const matched = this._findClassifiedHit(hits);
    if (!matched) {
      this.clearSelection();
      this.onSelect?.(null);
      return;
    }

    this.selectByNode(matched.node, matched.classification);
  }

  _findClassifiedHit(hits) {
    for (const hit of hits) {
      let current = hit.object;
      while (current) {
        if (current.userData?.classification) {
          return { node: current, classification: current.userData.classification };
        }
        if (current.name) {
          const cls = classifyObjectByName(current.name);
          if (cls) {
            current.userData.classification = cls;
            return { node: current, classification: cls };
          }
        }
        current = current.parent;
      }
    }
    return null;
  }

  selectByNode(node, classification) {
    this.clearSelection();

    const highlightHex =
      classification.kind === 'room'
        ? 0x38bdf8
        : classification.kind === 'employee'
        ? 0xf59e0b
        : 0x10b981;

    node.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (mat.emissive) {
          mat.userData._prevEmissive = mat.emissive.getHex();
          mat.userData._prevIntensity = mat.emissiveIntensity ?? 0;
          mat.emissive.setHex(highlightHex);
          mat.emissiveIntensity = 0.45;
          this._highlightedNodes.push(mat);
        }
      });
    });

    this._selectedEntity = { node, classification };
    this.onSelect?.(this._selectedEntity);
  }

  clearSelection() {
    for (const mat of this._highlightedNodes) {
      if (mat.userData._prevEmissive !== undefined) {
        mat.emissive.setHex(mat.userData._prevEmissive);
        mat.emissiveIntensity = mat.userData._prevIntensity;
        delete mat.userData._prevEmissive;
        delete mat.userData._prevIntensity;
      }
    }
    this._highlightedNodes = [];
    this._selectedEntity = null;
  }

  dispose() {
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    this.domElement.removeEventListener('pointerup', this._onPointerUp);
  }
}