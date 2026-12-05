const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./swagger');
const store = require('./data/store');
const {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  authenticateToken,
} = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

// Swagger UI e JSON OpenAPI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

function paginate(items, req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const start = (page - 1) * limit;
  return {
    total: items.length,
    page,
    limit,
    data: items.slice(start, start + limit),
  };
}

// Status
app.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Usuários
app.post('/register', (req, res) => {
  const { username, password, name } = req.body || {};
  if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Dados inválidos: username e password são obrigatórios' });
  }

  const normalized = username.trim().toLowerCase();
  if (store.users.some((u) => u.username.toLowerCase() === normalized)) {
    return res.status(409).json({ error: 'Usuário já cadastrado' });
  }

  const user = {
    id: store.getNextUserId(),
    username: username.trim(),
    name: name ? String(name).trim() : username.trim(),
    passwordHash: bcrypt.hashSync(password, 8),
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);

  return res.status(201).json({
    id: user.id,
    username: user.username,
    name: user.name,
    createdAt: user.createdAt,
  });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Dados inválidos: username e password são obrigatórios' });
  }

  const user = store.users.find(
    (u) => u.username.toLowerCase() === String(username).trim().toLowerCase()
  );
  if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }

  const token = jwt.sign(
    { sub: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return res.json({
    token,
    tokenType: 'Bearer',
    expiresIn: JWT_EXPIRES_IN,
  });
});

app.get('/users', authenticateToken, (req, res) => {
  const safeUsers = store.users.map(({ passwordHash, ...rest }) => rest);
  res.json(safeUsers);
});

// Funcionários
app.post('/funcionarios', authenticateToken, (req, res) => {
  const { nome, cargo, email, salario } = req.body || {};
  if (!nome || !cargo || !email || typeof salario !== 'number' || salario < 0) {
    return res.status(400).json({
      error: 'Dados inválidos: nome, cargo, email e salario (número >= 0) são obrigatórios',
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (store.funcionarios.some((f) => f.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'E-mail de funcionário já cadastrado' });
  }

  const funcionario = {
    id: store.getNextFuncionarioId(),
    nome: String(nome).trim(),
    cargo: String(cargo).trim(),
    email: normalizedEmail,
    salario,
    createdBy: req.user.username,
    createdAt: new Date().toISOString(),
  };
  store.funcionarios.push(funcionario);
  return res.status(201).json(funcionario);
});

app.get('/funcionarios', authenticateToken, (req, res) => {
  const { cargo } = req.query;
  let result = store.funcionarios;
  if (cargo) {
    const term = String(cargo).toLowerCase();
    result = result.filter((f) => f.cargo.toLowerCase().includes(term));
  }
  return res.json(paginate(result, req));
});

app.get('/funcionarios/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = store.funcionarios.find((f) => f.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Funcionário não encontrado' });
  }
  return res.json(item);
});

// Clientes
app.post('/clientes', authenticateToken, (req, res) => {
  const { nome, documento, email, telefone } = req.body || {};
  if (!nome || !documento || !email) {
    return res.status(400).json({
      error: 'Dados inválidos: nome, documento e email são obrigatórios',
    });
  }

  const normalizedDoc = String(documento).trim();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (
    store.clientes.some(
      (c) => c.documento === normalizedDoc || c.email.toLowerCase() === normalizedEmail
    )
  ) {
    return res.status(409).json({ error: 'Documento ou e-mail de cliente já cadastrado' });
  }

  const cliente = {
    id: store.getNextClienteId(),
    nome: String(nome).trim(),
    documento: normalizedDoc,
    email: normalizedEmail,
    telefone: telefone ? String(telefone).trim() : null,
    createdBy: req.user.username,
    createdAt: new Date().toISOString(),
  };
  store.clientes.push(cliente);
  return res.status(201).json(cliente);
});

app.get('/clientes', authenticateToken, (req, res) => {
  const { nome } = req.query;
  let result = store.clientes;
  if (nome) {
    const term = String(nome).toLowerCase();
    result = result.filter((c) => c.nome.toLowerCase().includes(term));
  }
  return res.json(paginate(result, req));
});

app.get('/clientes/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = store.clientes.find((c) => c.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Cliente não encontrado' });
  }
  return res.json(item);
});

// Mercadorias
app.post('/mercadorias', authenticateToken, (req, res) => {
  const { nome, sku, categoria, preco, estoque } = req.body || {};
  if (
    !nome ||
    !sku ||
    typeof preco !== 'number' ||
    preco < 0 ||
    typeof estoque !== 'number' ||
    estoque < 0
  ) {
    return res.status(400).json({
      error: 'Dados inválidos: nome, sku, preco (>= 0) e estoque (>= 0) são obrigatórios',
    });
  }

  const normalizedSku = String(sku).trim().toUpperCase();
  if (store.mercadorias.some((m) => m.sku === normalizedSku)) {
    return res.status(409).json({ error: 'SKU já cadastrado' });
  }

  const mercadoria = {
    id: store.getNextMercadoriaId(),
    nome: String(nome).trim(),
    sku: normalizedSku,
    categoria: categoria ? String(categoria).trim() : 'Geral',
    preco,
    estoque: Math.floor(estoque),
    createdBy: req.user.username,
    createdAt: new Date().toISOString(),
  };
  store.mercadorias.push(mercadoria);
  return res.status(201).json(mercadoria);
});

app.get('/mercadorias', authenticateToken, (req, res) => {
  const { categoria } = req.query;
  let result = store.mercadorias;
  if (categoria) {
    const term = String(categoria).toLowerCase();
    result = result.filter((m) => m.categoria.toLowerCase().includes(term));
  }
  return res.json(paginate(result, req));
});

app.get('/mercadorias/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = store.mercadorias.find((m) => m.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Mercadoria não encontrada' });
  }
  return res.json(item);
});

module.exports = app;
