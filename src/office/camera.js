import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CameraController {
  constructor(domElement, config) {
    this.domElement = domElement;
    this.config = config;

    this.camera = new THREE.PerspectiveCamera(
      config.fov,
      domElement.clientWidth / Math.max(1, domElement.clientHeight),
      config.near,
      config.far
    );
    this.camera.position.set(...config.defaultPosition);

    this.controls = new OrbitControls(this.camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.minDistance = config.minDistance;
    this.controls.maxDistance = config.maxDistance;
    this.controls.maxPolarAngle = config.maxPolarAngle;
    this.controls.target.set(...config.defaultTarget);
    this.controls.update();

    this._transition = null;
  }

  resize(width, height) {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  resetOverview() {
    this.flyTo(this.config.defaultPosition, this.config.defaultTarget);
  }

  setTopView() {
    this.flyTo([0, 32, 0.01], [0, 0, 0]);
  }

  zoomStep(factor) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const nextLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.config.minDistance,
      this.config.maxDistance
    );
    offset.setLength(nextLen);
    this.flyTo(this.controls.target.clone().add(offset), this.controls.target.clone());
  }

  panHorizontal(deltaX) {
    const right = new THREE.Vector3();
    right.setFromMatrixColumn(this.camera.matrix, 0);
    right.y = 0;
    right.normalize().multiplyScalar(deltaX);

    const nextPos = this.camera.position.clone().add(right);
    const nextTarget = this.controls.target.clone().add(right);
    this.flyTo(nextPos, nextTarget);
  }

  flyTo(position, target, durationMs = 600) {
    this.controls.stopListenToKeyEvents?.();
    this._transition = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...(Array.isArray(position) ? position : position.toArray())),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...(Array.isArray(target) ? target : target.toArray())),
      elapsed: 0,
      duration: durationMs
    };
  }

  update(deltaMs) {
    if (this._transition) {
      this._transition.elapsed += deltaMs;
      const t = Math.min(1, this._transition.elapsed / this._transition.duration);
      const ease = 1 - Math.pow(1 - t, 3);

      this.camera.position.lerpVectors(this._transition.startPos, this._transition.endPos, ease);
      this.controls.target.lerpVectors(this._transition.startTarget, this._transition.endTarget, ease);

      if (t >= 1) {
        this._transition = null;
      }
    }
    this.controls.update();
  }

  dispose() {
    this.controls.dispose();
  }
}