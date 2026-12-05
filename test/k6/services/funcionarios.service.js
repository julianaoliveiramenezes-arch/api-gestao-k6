import http from 'k6/http';
import { check } from 'k6';
import { ENV, authHeaders } from '../config/env.js';
import {
  taxaFalhaRequisicao,
  tempoCadastroEntidade,
  tempoConsultaEntidade,
  totalCadastrosSucesso,
} from '../helpers/metrics.js';

export function createFuncionario(token, payload) {
  const res = http.post(
    `${ENV.BASE_URL}/funcionarios`,
    JSON.stringify(payload),
    authHeaders(token)
  );
  tempoCadastroEntidade.add(res.timings.duration);

  const ok = check(res, {
    'POST /funcionarios retornou 201': (r) => r.status === 201,
    'POST /funcionarios retornou id': (r) => Boolean(r.json('id')),
  });
  if (ok) totalCadastrosSucesso.add(1);
  taxaFalhaRequisicao.add(!ok);
  return res.json('id');
}

export function listFuncionarios(token) {
  const res = http.get(`${ENV.BASE_URL}/funcionarios`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /funcionarios retornou 200': (r) => r.status === 200,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}

export function getFuncionarioById(token, id) {
  const res = http.get(`${ENV.BASE_URL}/funcionarios/${id}`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /funcionarios/{id} retornou 200': (r) => r.status === 200,
    'GET /funcionarios/{id} conferiu id': (r) => r.json('id') === id,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}
