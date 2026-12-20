/**
 * Configuração base do ambiente 3D da Secretaria de Assistência Social.
 * Nomes padronizados devem corresponder à hierarquia exportada do Crocotile 3D (.glb).
 *
 * NOTA: Todos os dados de funcionários e departamentos nesta etapa são FICTÍCIOS/DEMONSTRATIVOS.
 * A integração real com Firebase Authentication e Cloud Firestore será feita em etapa futura.
 */

export const SECRETARIA_CONFIG = {
  nome: 'Secretaria de Assistência Social',
  subtitulo: 'Ambiente Virtual 3D • Base Visual (Sem Firebase)',
  modelUrl: '/models/secretaria.glb',
  camera: {
    fov: 45,
    near: 0.1,
    far: 500,
    defaultPosition: [18, 15, 20],
    defaultTarget: [0, 0, 0],
    minDistance: 3,
    maxDistance: 75,
    maxPolarAngle: Math.PI * 0.48
  },
  highlight: {
    roomColor: 0x38bdf8,
    employeeColor: 0xf59e0b,
    objectColor: 0x10b981,
    emissiveIntensity: 0.45
  }
};

export const ROOM_REGISTRY = {
  sala_secretario: {
    id: 'sala_secretario',
    nome: 'Gabinete do Secretário',
    departamento: 'Direção Executiva',
    andar: 'Térreo — Ala Norte',
    capacidade: 4,
    descricaoFicticia: 'Coordenação geral das políticas de assistência social e despachos administrativos.',
    cameraFocus: { position: [-6, 7, 6], target: [-8, 0, -4] }
  },
  sala_vulnerabilidade: {
    id: 'sala_vulnerabilidade',
    nome: 'Setor de Vulnerabilidade Social',
    departamento: 'Proteção Social Básica',
    andar: 'Térreo — Ala Leste',
    capacidade: 8,
    descricaoFicticia: 'Atendimento inicial, cadastros socioeconômicos e acompanhamento familiar.',
    cameraFocus: { position: [10, 7, 6], target: [8, 0, -4] }
  },
  sala_socioeducativo: {
    id: 'sala_socioeducativo',
    nome: 'Núcleo Socioeducativo',
    departamento: 'Convivência e Fortalecimento de Vínculos',
    andar: 'Térreo — Ala Sul',
    capacidade: 10,
    descricaoFicticia: 'Oficinas comunitárias, atividades para juventude e articulação escolar.',
    cameraFocus: { position: [-6, 7, 14], target: [-8, 0, 6] }
  },
  sala_populacao_rua: {
    id: 'sala_populacao_rua',
    nome: 'Atenção à População em Situação de Rua',
    departamento: 'Proteção Social Especial',
    andar: 'Térreo — Ala Oeste',
    capacidade: 6,
    descricaoFicticia: 'Encaminhamento para abrigamento, saúde, documentação e abordagem social.',
    cameraFocus: { position: [10, 7, 14], target: [8, 0, 6] }
  }
};

export const OBJECT_REGISTRY = {
  mesa_secretario: {
    id: 'mesa_secretario',
    nome: 'Mesa do Secretário',
    categoria: 'Mobiliário / Equipamento',
    sala: 'sala_secretario',
    descricaoFicticia: 'Estação de trabalho executiva com terminal administrativo.'
  },
  mesa_funcionario_01: {
    id: 'mesa_funcionario_01',
    nome: 'Mesa de Atendimento 01',
    categoria: 'Mobiliário / Equipamento',
    sala: 'sala_vulnerabilidade',
    descricaoFicticia: 'Posto de atendimento ao cidadão e triagem documental.'
  }
};

/**
 * Estrutura preparada para receber futuramente documentos do Cloud Firestore (`funcionarios`).
 */
export const EMPLOYEE_REGISTRY = {
  funcionario_01: {
    id: 'funcionario_01',
    nome: 'Ana Paula Mendes (Fictício)',
    cargo: 'Assistente Social',
    departamento: 'Proteção Social Básica',
    sala: 'sala_vulnerabilidade',
    presencaDemo: 'Presente',
    firestoreRef: 'funcionarios/funcionario_01'
  },
  funcionario_02: {
    id: 'funcionario_02',
    nome: 'Carlos Eduardo Rocha (Fictício)',
    cargo: 'Educador Social',
    departamento: 'Convivência e Fortalecimento de Vínculos',
    sala: 'sala_socioeducativo',
    presencaDemo: 'Em atendimento externo',
    firestoreRef: 'funcionarios/funcionario_02'
  }
};

export const FUTURE_FIREBASE_MODULES = [
  'Firebase Authentication',
  'Cloud Firestore',
  'Departamentos',
  'Funcionários',
  'Presença diária',
  'Alocação de funcionários nas salas',
  'Pedidos administrativos',
  'Painel do secretário'
];