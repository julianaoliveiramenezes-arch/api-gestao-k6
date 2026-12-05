function uniqueSuffix() {
  const rand = Math.floor(Math.random() * 100000);
  return `${__VU}-${__ITER}-${Date.now()}-${rand}`;
}

export function generateUserPayload() {
  const id = uniqueSuffix();
  return {
    username: `user_${id}`,
    password: `Pass@${id}`,
    name: `Usuário Teste ${id}`,
  };
}

export function generateFuncionarioPayload(massa) {
  const id = uniqueSuffix();
  return {
    nome: `Funcionário ${id}`,
    cargo: massa.cargo,
    email: `func.${id}@empresa.local`,
    salario: massa.salarioBase,
  };
}

export function generateClientePayload() {
  const id = uniqueSuffix();
  return {
    nome: `Cliente ${id}`,
    documento: `DOC-${id}`,
    email: `cli.${id}@cliente.local`,
    telefone: '11999990000',
  };
}

export function generateMercadoriaPayload(massa) {
  const id = uniqueSuffix();
  return {
    nome: `${massa.nomeMercadoriaBase} ${id}`,
    sku: `SKU-${id}`,
    categoria: massa.categoriaMercadoria,
    preco: massa.precoBase,
    estoque: 50,
  };
}
