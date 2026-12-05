# API para Testes de Performance com k6

Projeto local em **Node.js + Express** com autenticação **JWT**, documentação **Swagger (OAS 3.0)** e suíte modularizada de testes de carga com **k6** (pronto também para uso com o **MCP do k6**).

## Entregáveis

- **Repositório Git:** [github.com/julianaoliveiramenezes-arch/api-gestao-k6](https://github.com/julianaoliveiramenezes-arch/api-gestao-k6)
- **Dashboard HTML da execução:** [relatorio-k6.html](./relatorio-k6.html) — relatório da execução mais recente dos modelos fechado e aberto.

---

## Estrutura do Repositório

```text
api-gestao-k6/
├── package.json
├── README.md
├── src/                                  # Código da API local
│   ├── app.js                            # Rotas (/status, /register, /login, /users, /funcionarios, /clientes, /mercadorias)
│   ├── server.js                         # Inicialização do servidor na porta 3000
│   ├── swagger.js                        # Especificação OpenAPI 3.0
│   ├── data/
│   │   └── store.js                      # Armazenamento em memória + dados iniciais + usuário padrão (admin/123456)
│   └── middleware/
│       └── auth.js                       # Validação do token JWT Bearer
└── test/
    └── k6/                               # Estrutura modularizada dos testes de carga
        ├── main.test.js                  # Orquestrador principal (scenarios, thresholds, setup e fluxos)
        ├── config/
        │   └── env.js                    # Variáveis de ambiente (__ENV) e builders de headers
        ├── data/
        │   └── massa-dados.json          # Massa de dados externa para Data Driven Test
        ├── helpers/
        │   ├── dataLoader.js             # Leitura da massa externa via SharedArray
        │   ├── dataGenerator.js          # Geração dinâmica de dados únicos (evita 409 Conflict)
        │   └── metrics.js                # Métricas customizadas (Trend, Counter, Rate)
        └── services/
            ├── auth.service.js           # Chamadas de /status, /register, /login e /users
            ├── funcionarios.service.js   # Chamadas de /funcionarios
            ├── clientes.service.js       # Chamadas de /clientes
            └── mercadorias.service.js    # Chamadas de /mercadorias
```

---

## Parte 1 — API Local (Node.js + Express + JWT + Swagger)

### Pré-requisitos
- **Node.js** 18 ou superior
- **k6** instalado (para execução dos testes de performance)

### Como subir a API

```bash
npm install
npm start
```

Endereços disponíveis após iniciar:
- **API Base URL**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/api-docs/`
- **OpenAPI JSON**: `http://localhost:3000/api-docs.json`

### Credenciais padrão já cadastradas
Ao iniciar, a API já cria um usuário padrão para testes rápidos:
- **username**: `admin`
- **password**: `123456`

Novos usuários também podem ser criados dinamicamente via `POST /register`.

### Endpoints disponíveis

| Grupo | Método | Rota | Autenticação | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| Status | `GET` | `/status` | Pública | Verifica se a API está online |
| Usuários | `POST` | `/register` | Pública | Registra um novo usuário |
| Usuários | `POST` | `/login` | Pública | Autentica e retorna o token JWT (`Bearer`) |
| Usuários | `GET` | `/users` | Bearer JWT | Lista usuários cadastrados |
| Funcionários | `POST` | `/funcionarios` | Bearer JWT | Cadastra um funcionário |
| Funcionários | `GET` | `/funcionarios` | Bearer JWT | Lista funcionários (suporta `?cargo=&page=&limit=`) |
| Funcionários | `GET` | `/funcionarios/{id}` | Bearer JWT | Consulta funcionário por ID |
| Clientes | `POST` | `/clientes` | Bearer JWT | Cadastra um cliente |
| Clientes | `GET` | `/clientes` | Bearer JWT | Lista clientes (suporta `?nome=&page=&limit=`) |
| Clientes | `GET` | `/clientes/{id}` | Bearer JWT | Consulta cliente por ID |
| Mercadorias | `POST` | `/mercadorias` | Bearer JWT | Cadastra uma mercadoria |
| Mercadorias | `GET` | `/mercadorias` | Bearer JWT | Lista mercadorias (suporta `?categoria=&page=&limit=`) |
| Mercadorias | `GET` | `/mercadorias/{id}` | Bearer JWT | Consulta mercadoria por ID |

### Uso com o MCP do k6
Para conectar ao **MCP do k6**, informe:
- **Base URL**: `http://localhost:3000`
- **Spec OpenAPI**: `http://localhost:3000/api-docs.json`
- **Autenticação**: `POST /login` com `{ "username": "admin", "password": "123456" }` e uso do campo `token` no header `Authorization: Bearer <token>`.

---

## Parte 2 — Testes de Performance com k6 (`test/k6/`)

### Como executar os testes

Com a API rodando na porta `3000`, execute em outro terminal:

```bash
k6 run test/k6/main.test.js
```

Ou via script do `package.json`:

```bash
npm run test:k6
```

Ao final da execução, o relatório HTML será gerado na raiz do projeto como `relatorio-k6.html`. Cada execução substitui o relatório anterior.

Para sobrescrever parâmetros via variáveis de ambiente:

```bash
k6 run -e BASE_URL=http://localhost:3000 -e CLOSED_MAX_VUS=15 -e OPEN_TARGET_RATE=20 -e THINK_TIME_SECONDS=1 test/k6/main.test.js
```

### Onde cada conceito de k6 foi aplicado no código

| Conceito | Onde foi aplicado | Explicação |
| :--- | :--- | :--- |
| **Ramp-up e Ramp-down (`stages`)** | `test/k6/main.test.js` (`options.scenarios`) | Configurados estágios de subida gradual, platô e descida gradual tanto em `modelo_fechado_vus` quanto em `modelo_aberto_throughput`. |
| **Think Time (`sleep`)** | `test/k6/main.test.js` (`fluxoCompletoFechado`) | Uso de `sleep(ENV.THINK_TIME_SECONDS)` entre os grupos de ações para simular o tempo de pausa de um usuário real. |
| **Checks** | `test/k6/services/*.service.js` | Uso de `check(res, { ... })` em todas as requisições para validar status HTTP (`200`, `201`) e presença de campos obrigatórios (`token`, `id`, `status`). |
| **Thresholds** | `test/k6/main.test.js` (`options.thresholds`) | Critérios de aprovação/reprovação sobre métricas nativas (`http_req_failed`, `http_req_duration`) e métricas customizadas (`tempo_cadastro_usuario`, `tempo_cadastro_entidade`, `tempo_consulta_entidade`, `taxa_falha_requisicao`).|
| **Geração dinâmica de dados únicos** | `test/k6/helpers/dataGenerator.js` | Funções `generateUserPayload`, `generateFuncionarioPayload`, `generateClientePayload` e `generateMercadoriaPayload` combinam `__VU`, `__ITER`, `Date.now()` e número aleatório para garantir `username`, `email`, `documento` e `sku` únicos sem colisão (`409`). |
| **Reaproveitamento de dados de outra request** | `test/k6/main.test.js` e `test/k6/services/*.service.js` | O `token` JWT retornado em `POST /login` é reutilizado no header `Authorization: Bearer <token>` das demais rotas, e o `id` retornado nos `POST` de funcionário, cliente e mercadoria é reutilizado nos respectivos `GET /{recurso}/{id}`. |
| **Variáveis de ambiente** | `test/k6/config/env.js` | Leitura de `__ENV.BASE_URL`, `__ENV.API_USER`, `__ENV.API_PASSWORD`, `__ENV.CLOSED_MAX_VUS`, `__ENV.OPEN_TARGET_RATE` e `__ENV.THINK_TIME_SECONDS` com valores padrão. |
| **Massa externa com `SharedArray` (Data Driven Test)** | `test/k6/data/massa-dados.json` e `test/k6/helpers/dataLoader.js` | A massa de cargos, salários e categorias de mercadorias fica em arquivo JSON externo e é carregada em memória compartilhada uma única vez via `SharedArray`. 
| **Uso da função `setup`** | `test/k6/main.test.js` (`export function setup()`) | Executa `GET /status` e `POST /login` antes dos cenários de carga, retornando `{ baseToken }` para ser consumido pelo cenário aberto. |
| **Criação de métricas customizadas** | `test/k6/helpers/metrics.js` | Definição das métricas `Trend` (`tempo_cadastro_usuario`, `tempo_cadastro_entidade`, `tempo_consulta_entidade`), `Counter` (`total_cadastros_sucesso`) e `Rate` (`taxa_falha_requisicao`).|
| **Modelo fechado (baseado em VUs)** | `test/k6/main.test.js` (`modelo_fechado_vus`) | Cenário configurado com `executor: 'ramping-vus'`, onde a carga é controlada diretamente pelo número de Usuários Virtuais concorrentes. |
| **Modelo aberto (baseado em throughput)** | `test/k6/main.test.js` (`modelo_aberto_throughput`) | Cenário configurado com `executor: 'ramping-arrival-rate'`, onde o k6 mantém a taxa alvo de iterações por segundo (`timeUnit: '1s'`) independentemente do tempo de resposta da API. |
| **Modularização de testes** | `test/k6/config/`, `data/`, `helpers/`, `services/` e `main.test.js` | Separação clara de responsabilidades entre configurações, massa de dados, geradores/métricas, serviços de API e orquestração dos cenários. |
