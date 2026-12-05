const bcrypt = require('bcryptjs');

const users = [];
const funcionarios = [];
const clientes = [];
const mercadorias = [];

let nextUserId = 1;
let nextFuncionarioId = 1;
let nextClienteId = 1;
let nextMercadoriaId = 1;

function seedInitialData() {
  if (users.length === 0) {
    users.push({
      id: nextUserId++,
      username: 'admin',
      name: 'Administrador',
      passwordHash: bcrypt.hashSync('123456', 8),
      createdAt: new Date().toISOString(),
    });
  }

  if (funcionarios.length === 0) {
    funcionarios.push({
      id: nextFuncionarioId++,
      nome: 'Mariana Silva',
      cargo: 'Analista de QA',
      email: 'mariana.silva@empresa.local',
      salario: 6500.0,
      createdAt: new Date().toISOString(),
    });
  }

  if (clientes.length === 0) {
    clientes.push({
      id: nextClienteId++,
      nome: 'Tech Sul Ltda',
      documento: '12345678000190',
      email: 'contato@techsul.local',
      telefone: '11999990001',
      createdAt: new Date().toISOString(),
    });
  }

  if (mercadorias.length === 0) {
    mercadorias.push({
      id: nextMercadoriaId++,
      nome: 'Teclado Mecânico',
      sku: 'TEC-MEC-001',
      categoria: 'Periféricos',
      preco: 349.9,
      estoque: 25,
      createdAt: new Date().toISOString(),
    });
  }
}

seedInitialData();

module.exports = {
  users,
  funcionarios,
  clientes,
  mercadorias,
  getNextUserId: () => nextUserId++,
  getNextFuncionarioId: () => nextFuncionarioId++,
  getNextClienteId: () => nextClienteId++,
  getNextMercadoriaId: () => nextMercadoriaId++,
};
