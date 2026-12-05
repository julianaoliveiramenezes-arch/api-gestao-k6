const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'API de Gestão Comercial',
    version: '1.0.0',
    description:
      'API para cadastro e consulta de funcionários, clientes e mercadorias, com autenticação JWT para testes de performance (k6).',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor Local',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      RegisterRequest: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', example: 'qa.user' },
          password: { type: 'string', example: '123456' },
          name: { type: 'string', example: 'Usuário QA' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string', example: 'admin' },
          password: { type: 'string', example: '123456' },
        },
      },
      FuncionarioRequest: {
        type: 'object',
        required: ['nome', 'cargo', 'email', 'salario'],
        properties: {
          nome: { type: 'string', example: 'Carlos Eduardo' },
          cargo: { type: 'string', example: 'Engenheiro de Software' },
          email: { type: 'string', example: 'carlos@empresa.local' },
          salario: { type: 'number', example: 8500.5 },
        },
      },
      ClienteRequest: {
        type: 'object',
        required: ['nome', 'documento', 'email'],
        properties: {
          nome: { type: 'string', example: 'Mercado Central' },
          documento: { type: 'string', example: '98765432000110' },
          email: { type: 'string', example: 'compras@mercadocentral.local' },
          telefone: { type: 'string', example: '11988887777' },
        },
      },
      MercadoriaRequest: {
        type: 'object',
        required: ['nome', 'sku', 'preco', 'estoque'],
        properties: {
          nome: { type: 'string', example: 'Monitor 27" 4K' },
          sku: { type: 'string', example: 'MON-27-4K' },
          categoria: { type: 'string', example: 'Monitores' },
          preco: { type: 'number', example: 1899.9 },
          estoque: { type: 'integer', example: 15 },
        },
      },
    },
  },
  tags: [
    { name: 'Status', description: 'Saúde e status da API' },
    { name: 'Usuários', description: 'Registro, login JWT e consulta de usuários' },
    { name: 'Funcionários', description: 'Cadastro e consulta de funcionários' },
    { name: 'Clientes', description: 'Cadastro e consulta de clientes' },
    { name: 'Mercadorias', description: 'Cadastro e consulta de mercadorias' },
  ],
  paths: {
    '/status': {
      get: {
        tags: ['Status'],
        summary: 'Consulta o status da API',
        responses: {
          200: { description: 'API operacional' },
        },
      },
    },
    '/register': {
      post: {
        tags: ['Usuários'],
        summary: 'Registrar novo usuário',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Usuário registrado com sucesso' },
          400: { description: 'Dados inválidos' },
          409: { description: 'Usuário já cadastrado' },
        },
      },
    },
    '/login': {
      post: {
        tags: ['Usuários'],
        summary: 'Login do usuário (gera token JWT)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: { description: 'Autenticado com sucesso, retorna token JWT' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Credenciais inválidas' },
        },
      },
    },
    '/users': {
      get: {
        tags: ['Usuários'],
        summary: 'Consulta de usuários',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Lista de usuários' },
          401: { description: 'Token ausente ou inválido' },
        },
      },
    },
    '/funcionarios': {
      post: {
        tags: ['Funcionários'],
        summary: 'Cadastrar funcionário',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FuncionarioRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Funcionário cadastrado' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Token ausente ou inválido' },
          409: { description: 'E-mail de funcionário já cadastrado' },
        },
      },
      get: {
        tags: ['Funcionários'],
        summary: 'Consulta de todos os funcionários',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'query',
            name: 'cargo',
            schema: { type: 'string' },
            description: 'Filtrar por cargo (parcial)',
          },
          {
            in: 'query',
            name: 'page',
            schema: { type: 'integer', default: 1 },
          },
          {
            in: 'query',
            name: 'limit',
            schema: { type: 'integer', default: 50 },
          },
        ],
        responses: {
          200: { description: 'Lista de funcionários' },
          401: { description: 'Token ausente ou inválido' },
        },
      },
    },
    '/funcionarios/{id}': {
      get: {
        tags: ['Funcionários'],
        summary: 'Consulta funcionário por ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Funcionário encontrado' },
          401: { description: 'Token ausente ou inválido' },
          404: { description: 'Funcionário não encontrado' },
        },
      },
    },
    '/clientes': {
      post: {
        tags: ['Clientes'],
        summary: 'Cadastrar cliente',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ClienteRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Cliente cadastrado' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Token ausente ou inválido' },
          409: { description: 'Documento ou e-mail já cadastrado' },
        },
      },
      get: {
        tags: ['Clientes'],
        summary: 'Consulta de todos os clientes',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'query',
            name: 'nome',
            schema: { type: 'string' },
            description: 'Filtrar por nome (parcial)',
          },
          {
            in: 'query',
            name: 'page',
            schema: { type: 'integer', default: 1 },
          },
          {
            in: 'query',
            name: 'limit',
            schema: { type: 'integer', default: 50 },
          },
        ],
        responses: {
          200: { description: 'Lista de clientes' },
          401: { description: 'Token ausente ou inválido' },
        },
      },
    },
    '/clientes/{id}': {
      get: {
        tags: ['Clientes'],
        summary: 'Consulta cliente por ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Cliente encontrado' },
          401: { description: 'Token ausente ou inválido' },
          404: { description: 'Cliente não encontrado' },
        },
      },
    },
    '/mercadorias': {
      post: {
        tags: ['Mercadorias'],
        summary: 'Cadastrar mercadoria',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MercadoriaRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Mercadoria cadastrada' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Token ausente ou inválido' },
          409: { description: 'SKU já cadastrado' },
        },
      },
      get: {
        tags: ['Mercadorias'],
        summary: 'Consulta de todas as mercadorias',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'query',
            name: 'categoria',
            schema: { type: 'string' },
            description: 'Filtrar por categoria (parcial)',
          },
          {
            in: 'query',
            name: 'page',
            schema: { type: 'integer', default: 1 },
          },
          {
            in: 'query',
            name: 'limit',
            schema: { type: 'integer', default: 50 },
          },
        ],
        responses: {
          200: { description: 'Lista de mercadorias' },
          401: { description: 'Token ausente ou inválido' },
        },
      },
    },
    '/mercadorias/{id}': {
      get: {
        tags: ['Mercadorias'],
        summary: 'Consulta mercadoria por ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Mercadoria encontrada' },
          401: { description: 'Token ausente ou inválido' },
          404: { description: 'Mercadoria não encontrada' },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
