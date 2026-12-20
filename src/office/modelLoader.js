import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  ROOM_REGISTRY,
  OBJECT_REGISTRY,
  EMPLOYEE_REGISTRY
} from '../config/secretariaConfig.js';

/**
 * Classifica um objeto da hierarquia pelo seu nome padronizado (Crocotile 3D / GLB).
 * Não depende de posições fixas.
 */
export function classifyObjectByName(name = '') {
  const normalized = name.trim();
  if (ROOM_REGISTRY[normalized]) {
    return { kind: 'room', key: normalized, meta: ROOM_REGISTRY[normalized] };
  }
  if (EMPLOYEE_REGISTRY[normalized]) {
    return { kind: 'employee', key: normalized, meta: EMPLOYEE_REGISTRY[normalized] };
  }
  if (OBJECT_REGISTRY[normalized]) {
    return { kind: 'object', key: normalized, meta: OBJECT_REGISTRY[normalized] };
  }
  if (normalized.startsWith('sala_')) {
    return {
      kind: 'room',
      key: normalized,
      meta: { id: normalized, nome: normalized, departamento: 'Departamento não catalogado' }
    };
  }
  if (normalized.startsWith('funcionario_')) {
    return {
      kind: 'employee',
      key: normalized,
      meta: { id: normalized, nome: normalized, cargo: 'Servidor', departamento: 'A definir' }
    };
  }
  if (normalized.startsWith('mesa_')) {
    return {
      kind: 'object',
      key: normalized,
      meta: { id: normalized, nome: normalized, categoria: 'Mobiliário' }
    };
  }
  return null;
}

/**
 * Tenta carregar /models/secretaria.glb preservando a hierarquia.
 * Retorna { root, source: 'glb', namedNodes } ou lança erro se indisponível.
 */
export async function loadSecretariaModel(modelUrl) {
  const loader = new GLTFLoader();

  const response = await fetch(modelUrl, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Arquivo GLB não encontrado (${response.status}): ${modelUrl}`);
  }

  const gltf = await new Promise((resolve, reject) => {
    loader.load(modelUrl, resolve, undefined, reject);
  });

  const root = gltf.scene || gltf.scenes[0];
  if (!root) {
    throw new Error('O arquivo GLB foi carregado, mas não contém cena válida.');
  }

  const namedNodes = indexNamedHierarchy(root);
  return { root, source: 'glb', namedNodes };
}

/**
 * Constrói o cenário provisório de demonstração (ESTRITAMENTE separado do GLB).
 * Usa os mesmos nomes padronizados para testar seleção e câmera antes do Crocotile 3D.
 */
export function buildDemoScenario() {
  const root = new THREE.Group();
  root.name = 'cenario_provisorio_secretaria';

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 22),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 })
  );
  floor.position.set(0, -0.15, 1);
  floor.receiveShadow = true;
  floor.name = 'piso_geral_demo';
  root.add(floor);

  const createRoom = (id, x, z, w, d, color) => {
    const group = new THREE.Group();
    group.name = id;
    group.position.set(x, 0, z);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.16, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.65 })
    );
    base.position.y = 0.08;
    base.receiveShadow = true;
    base.userData.entityKey = id;
    group.add(base);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.28,
      roughness: 0.5
    });
    const wallH = 2.2;
    const thickness = 0.14;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, thickness), wallMat);
    backWall.position.set(0, wallH / 2, -d / 2);
    backWall.userData.entityKey = id;
    group.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(thickness, wallH, d), wallMat);
    leftWall.position.set(-w / 2, wallH / 2, 0);
    leftWall.userData.entityKey = id;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(thickness, wallH, d), wallMat);
    rightWall.position.set(w / 2, wallH / 2, 0);
    rightWall.userData.entityKey = id;
    group.add(rightWall);

    root.add(group);
    return group;
  };

  createRoom('sala_secretario', -8, -4, 9, 7, 0x1d4ed8);
  createRoom('sala_vulnerabilidade', 8, -4, 9, 7, 0x0f766e);
  createRoom('sala_socioeducativo', -8, 6, 9, 7, 0x4338ca);
  createRoom('sala_populacao_rua', 8, 6, 9, 7, 0x7c2d12);

  const createDesk = (id, x, y, z) => {
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.75, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 })
    );
    desk.position.set(x, y + 0.375, z);
    desk.castShadow = true;
    desk.receiveShadow = true;
    desk.name = id;
    desk.userData.entityKey = id;
    root.add(desk);
    return desk;
  };

  createDesk('mesa_secretario', -8, 0.16, -4.5);
  createDesk('mesa_funcionario_01', 8, 0.16, -4.5);

  const createEmployee = (id, x, z, shirtColor) => {
    const person = new THREE.Group();
    person.name = id;
    person.position.set(x, 0.16, z);

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.85, 6, 12),
      new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.45 })
    );
    body.position.y = 0.75;
    body.castShadow = true;
    body.userData.entityKey = id;
    person.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 })
    );
    head.position.y = 1.55;
    head.castShadow = true;
    head.userData.entityKey = id;
    person.add(head);

    root.add(person);
    return person;
  };

  createEmployee('funcionario_01', 8, -2.5, 0x38bdf8);
  createEmployee('funcionario_02', -8, 6, 0xf59e0b);

  const namedNodes = indexNamedHierarchy(root);
  return { root, source: 'demo', namedNodes };
}

export function indexNamedHierarchy(root) {
  const namedNodes = new Map();
  root.traverse((node) => {
    if (node.name) {
      namedNodes.set(node.name, node);
      const classification = classifyObjectByName(node.name);
      if (classification) {
        node.userData.classification = classification;
      }
    }
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  return namedNodes;
}