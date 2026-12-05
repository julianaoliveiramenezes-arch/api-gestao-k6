import http from 'k6/http';
import { check } from 'k6';
import { ENV, authHeaders } from '../config/env.js';
import {
  taxaFalhaRequisicao,
  tempoCadastroEntidade,
  tempoConsultaEntidade,
  totalCadastrosSucesso,
} from '../helpers/metrics.js';

export function createMercadoria(token, payload) {
  const res = http.post(
    `${ENV.BASE_URL}/mercadorias`,
    JSON.stringify(payload),
    authHeaders(token)
  );
  tempoCadastroEntidade.add(res.timings.duration);

  const ok = check(res, {
    'POST /mercadorias retornou 201': (r) => r.status === 201,
    'POST /mercadorias retornou id': (r) => Boolean(r.json('id')),
  });
  if (ok) totalCadastrosSucesso.add(1);
  taxaFalhaRequisicao.add(!ok);
  return res.json('id');
}

export function listMercadorias(token) {
  const res = http.get(`${ENV.BASE_URL}/mercadorias`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /mercadorias retornou 200': (r) => r.status === 200,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}

export function getMercadoriaById(token, id) {
  const res = http.get(`${ENV.BASE_URL}/mercadorias/${id}`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /mercadorias/{id} retornou 200': (r) => r.status === 200,
    'GET /mercadorias/{id} conferiu id': (r) => r.json('id') === id,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}
