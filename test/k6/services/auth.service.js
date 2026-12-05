import http from 'k6/http';
import { check } from 'k6';
import { ENV, authHeaders, jsonHeaders } from '../config/env.js';
import {
  taxaFalhaRequisicao,
  tempoCadastroUsuario,
  totalCadastrosSucesso,
} from '../helpers/metrics.js';

export function getStatus() {
  const res = http.get(`${ENV.BASE_URL}/status`);
  const ok = check(res, {
    'GET /status retornou 200': (r) => r.status === 200,
    'API está operacional': (r) => r.json('status') === 'ok',
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}

export function registerUser(payload) {
  const res = http.post(
    `${ENV.BASE_URL}/register`,
    JSON.stringify(payload),
    jsonHeaders()
  );

  tempoCadastroUsuario.add(res.timings.duration);

  const ok = check(res, {
    'POST /register retornou 201': (r) => r.status === 201,
    'POST /register retornou id': (r) => Boolean(r.json('id')),
  });

  if (ok) {
    totalCadastrosSucesso.add(1);
  }
  taxaFalhaRequisicao.add(!ok);
  return res;
}

export function login(username, password) {
  const res = http.post(
    `${ENV.BASE_URL}/login`,
    JSON.stringify({ username, password }),
    jsonHeaders()
  );

  const ok = check(res, {
    'POST /login retornou 200': (r) => r.status === 200,
    'POST /login retornou token JWT': (r) => Boolean(r.json('token')),
  });
  taxaFalhaRequisicao.add(!ok);
  return res.json('token');
}

export function listUsers(token) {
  const res = http.get(`${ENV.BASE_URL}/users`, authHeaders(token));
  const ok = check(res, {
    'GET /users retornou 200': (r) => r.status === 200,
  });
  taxaFalhaRequisicao.add(!ok);
  return res;
}
