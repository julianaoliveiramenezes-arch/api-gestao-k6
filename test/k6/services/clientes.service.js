import http from 'k6/http';
import { check } from 'k6';
import { ENV, authHeaders } from '../config/env.js';
import {
  taxaFalhaRequisicao,
  tempoCadastroEntidade,
  tempoConsultaEntidade,
  totalCadastrosSucesso,
} from '../helpers/metrics.js';

export function createCliente(token, payload) {
  const res = http.post(
    `${ENV.BASE_URL}/clientes`,
    JSON.stringify(payload),
    authHeaders(token)
  );
  tempoCadastroEntidade.add(res.timings.duration);

  const ok = check(res, {
    'POST /clientes retornou 201': (r) => r.status === 201,
    'POST /clientes retornou id': (r) => Boolean(r.json('id')),
  });
  if (ok) totalCadastrosSucesso.add(1);
  taxaFalhaRequisicao.add(!ok);
  return res.json('id');
}

export function listClientes(token) {
  const res = http.get(`${ENV.BASE_URL}/clientes`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /clientes retornou 200': (r) => r.status === 200,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}

export function getClienteById(token, id) {
  const res = http.get(`${ENV.BASE_URL}/clientes/${id}`, authHeaders(token));
  tempoConsultaEntidade.add(res.timings.duration);

  const ok = check(res, {
    'GET /clientes/{id} retornou 200': (r) => r.status === 200,
    'GET /clientes/{id} conferiu id': (r) => r.json('id') === id,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}
