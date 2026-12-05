import { group, sleep } from 'k6';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/25058f7861695cb4fe6e0ecf6415ea489c489005/dist/bundle.js';
import { ENV } from './config/env.js';
import { pickMassaItem } from './helpers/dataLoader.js';
import {
  generateClientePayload,
  generateFuncionarioPayload,
  generateMercadoriaPayload,
  generateUserPayload,
} from './helpers/dataGenerator.js';
import {
  getStatus,
  listUsers,
  login,
  registerUser,
} from './services/auth.service.js';
import {
  createFuncionario,
  getFuncionarioById,
  listFuncionarios,
} from './services/funcionarios.service.js';
import {
  createCliente,
  getClienteById,
  listClientes,
} from './services/clientes.service.js';
import {
  createMercadoria,
  getMercadoriaById,
  listMercadorias,
} from './services/mercadorias.service.js';

export const options = {
  scenarios: {
    // Modelo Fechado: carga controlada pela quantidade de Usuários Virtuais (VUs) com ramp-up e ramp-down
    modelo_fechado_vus: {
      executor: 'ramping-vus',
      exec: 'fluxoCompletoFechado',
      startVUs: 0,
      stages: [
        { duration: '5s', target: ENV.CLOSED_MAX_VUS }, // Ramp-up
        { duration: '10s', target: ENV.CLOSED_MAX_VUS }, // Platô
        { duration: '5s', target: 0 }, // Ramp-down
      ],
      gracefulRampDown: '5s',
    },

    // Modelo Aberto: carga controlada pelo throughput (requisições/iterações por segundo)
    modelo_aberto_throughput: {
      executor: 'ramping-arrival-rate',
      exec: 'fluxoConsultaAberto',
      startTime: '22s',
      startRate: 2,
      timeUnit: '1s',
      preAllocatedVUs: 10,
      maxVUs: 30,
      stages: [
        { duration: '5s', target: ENV.OPEN_TARGET_RATE }, // Ramp-up de throughput
        { duration: '10s', target: ENV.OPEN_TARGET_RATE }, // Platô de throughput
        { duration: '5s', target: 0 }, // Ramp-down de throughput
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    tempo_cadastro_usuario: ['p(95)<400'],
    tempo_cadastro_entidade: ['p(95)<400'],
    tempo_consulta_entidade: ['p(95)<300'],
    taxa_falha_requisicao: ['rate<0.01'],
  },
};

// Executado uma única vez antes dos cenários para validar saúde e gerar token base
export function setup() {
  getStatus();
  const baseToken = login(ENV.API_USER, ENV.API_PASSWORD);
  return { baseToken };
}

// Cenário 1 (Modelo Fechado): jornada completa com geração dinâmica, reaproveitamento de IDs/tokens e Think Time
export function fluxoCompletoFechado() {
  const massa = pickMassaItem(__VU, __ITER);

  let userToken;
  group('1. Cadastro dinâmico de usuário e autenticação', () => {
    const novoUsuario = generateUserPayload();
    registerUser(novoUsuario);
    userToken = login(novoUsuario.username, novoUsuario.password);
    listUsers(userToken);
  });

  sleep(ENV.THINK_TIME_SECONDS); // Think Time

  group('2. Cadastro e consulta de funcionário', () => {
    const funcPayload = generateFuncionarioPayload(massa);
    const funcId = createFuncionario(userToken, funcPayload);
    if (funcId) {
      getFuncionarioById(userToken, funcId); // Reaproveitamento do ID retornado no POST
    }
    listFuncionarios(userToken);
  });

  sleep(ENV.THINK_TIME_SECONDS); // Think Time

  group('3. Cadastro e consulta de cliente', () => {
    const cliPayload = generateClientePayload();
    const cliId = createCliente(userToken, cliPayload);
    if (cliId) {
      getClienteById(userToken, cliId); // Reaproveitamento do ID retornado no POST
    }
    listClientes(userToken);
  });

  sleep(ENV.THINK_TIME_SECONDS); // Think Time

  group('4. Cadastro e consulta de mercadoria', () => {
    const mercPayload = generateMercadoriaPayload(massa);
    const mercId = createMercadoria(userToken, mercPayload);
    if (mercId) {
      getMercadoriaById(userToken, mercId); // Reaproveitamento do ID retornado no POST
    }
    listMercadorias(userToken);
  });

  sleep(ENV.THINK_TIME_SECONDS); // Think Time
}

// Cenário 2 (Modelo Aberto): foco em throughput usando o token reaproveitado da função setup()
export function fluxoConsultaAberto(data) {
  const token = data.baseToken;
  const massa = pickMassaItem(__VU, __ITER);

  group('Consultas e cadastros em modelo aberto', () => {
    getStatus();
    listFuncionarios(token);
    listClientes(token);
    listMercadorias(token);
    createMercadoria(token, generateMercadoriaPayload(massa));
  });
}

export function handleSummary(data) {
  return {
    'relatorio-k6.html': htmlReport(data),
  };
}
