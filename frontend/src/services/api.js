// Serviço de comunicação REST com o backend Spring Boot 3
// Suporta fallback transparente para localStorage para permitir navegação mesmo se o backend estiver pausado

const API_BASE_URL = 'http://localhost:8080/api';

// Dados iniciais de fallback (caso o backend não esteja em execução)
const INITIAL_MOCK_DATA = {
  usuarios: [
    {
      id: 1,
      nome: 'Administrador Fintech',
      email: 'admin@fintech.com',
      senha: 'admin123',
      cpf: '123.456.789-00',
      telefone: '(11) 98765-4321',
      dataCadastro: '2026-09-01'
    },
    {
      id: 2,
      nome: 'Aluno Teste',
      email: 'aluno@example.com',
      senha: 'fiap2026',
      cpf: '000.000.000-00',
      telefone: '(11) 90000-0000',
      dataCadastro: '2026-10-01'
    }
  ],
  categorias: [
    { id: 1, nome: 'Salário & Remuneração', descricao: 'Salário fixo e rendimentos', icone: 'briefcase', limiteMensal: null, tipo: 'RECEITA' },
    { id: 2, nome: 'Alimentação & Mercado', descricao: 'Mercado e restaurantes', icone: 'shopping-cart', limiteMensal: 1200.00, tipo: 'DESPESA' },
    { id: 3, nome: 'Moradia & Contas', descricao: 'Aluguel, condomínio e luz', icone: 'home', limiteMensal: 2500.00, tipo: 'DESPESA' },
    { id: 4, nome: 'Transporte', descricao: 'Combustível e passagens', icone: 'car', limiteMensal: 600.00, tipo: 'DESPESA' },
    { id: 5, nome: 'Lazer & Cultura', descricao: 'Cinema e entretenimento', icone: 'smile', limiteMensal: 500.00, tipo: 'DESPESA' }
  ],
  transacoes: [
    { id: 1, descricao: 'Salário Mensal Tech Lead', valor: 8500.00, data: '2026-10-30', tipo: 'RECEITA', usuarioId: 1, usuarioNome: 'Administrador Fintech', categoriaId: 1, categoriaNome: 'Salário & Remuneração', observacao: 'Depósito em conta corrente' },
    { id: 2, descricao: 'Supermercado do Mês', valor: 650.40, data: '2026-10-31', tipo: 'DESPESA', usuarioId: 1, usuarioNome: 'Administrador Fintech', categoriaId: 2, categoriaNome: 'Alimentação & Mercado', observacao: 'Compras no Pão de Açúcar' },
    { id: 3, descricao: 'Aluguel Apartamento', valor: 2100.00, data: '2026-11-01', tipo: 'DESPESA', usuarioId: 1, usuarioNome: 'Administrador Fintech', categoriaId: 3, categoriaNome: 'Moradia & Contas', observacao: 'Boleto QuintoAndar' },
    { id: 4, descricao: 'Combustível Posto Shell', valor: 180.00, data: '2026-11-02', tipo: 'DESPESA', usuarioId: 1, usuarioNome: 'Administrador Fintech', categoriaId: 4, categoriaNome: 'Transporte', observacao: 'Abastecimento semanal' },
    { id: 5, descricao: 'Cinema com Pipoca', valor: 75.00, data: '2026-11-03', tipo: 'DESPESA', usuarioId: 1, usuarioNome: 'Administrador Fintech', categoriaId: 5, categoriaNome: 'Lazer & Cultura', observacao: 'Ingresso IMAX' }
  ]
};

function getStorage(key, defaultVal) {
  try {
    const raw = localStorage.getItem(`fintech_${key}`);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStorage(key, val) {
  try {
    localStorage.setItem(`fintech_${key}`, JSON.stringify(val));
  } catch (e) {
    console.error('Erro ao salvar no localStorage:', e);
  }
}

// Inicializa dados no storage se não existirem
if (!localStorage.getItem('fintech_initialized')) {
  setStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
  setStorage('categorias', INITIAL_MOCK_DATA.categorias);
  setStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
  localStorage.setItem('fintech_initialized', 'true');
}

// Só a falta de resposta liga o modo offline; uma recusa da API tem de chegar à tela.
class SemResposta extends Error {}

function exigirSemResposta(err) {
  if (!(err instanceof SemResposta)) throw err;
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
  } catch (err) {
    console.warn(`[API] Falha de conexão com ${url}. Utilizando mock fallback local:`, err.message);
    throw new SemResposta(err.message);
  }
  if (!res.ok) {
    const problema = await res.json().catch(() => ({}));
    const campos = Object.values(problema.errors || {}).join('. ');
    throw new Error(campos || problema.detail || `Erro HTTP ${res.status}: ${res.statusText}`);
  }
  if (res.status === 204) return null;
  return await res.json();
}

// ==========================================
// 1. AUTENTICAÇÃO
// ==========================================
export const authApi = {
  login: async (email, senha) => {
    try {
      return await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha })
      });
    } catch (err) {
      exigirSemResposta(err);
      const users = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) throw new Error('Usuário não encontrado');
      if (user.senha && user.senha !== senha) throw new Error('Senha incorreta');
      return {
        token: 'mock-jwt-token-fiap-fintech',
        tokenType: 'Bearer',
        usuario: user,
        message: 'Login realizado via modo offline/fallback'
      };
    }
  }
};

// ==========================================
// 2. USUÁRIOS
// ==========================================
export const usuariosApi = {
  listar: async () => {
    try {
      return await request('/usuarios');
    } catch (err) {
      exigirSemResposta(err);
      return getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
    }
  },
  buscarPorId: async (id) => {
    try {
      return await request(`/usuarios/${id}`);
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
      const found = list.find(u => u.id === Number(id));
      if (!found) throw new Error('Usuário não encontrado');
      return found;
    }
  },
  criar: async (dados) => {
    try {
      return await request('/usuarios', {
        method: 'POST',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
      const novo = {
        ...dados,
        id: Date.now(),
        dataCadastro: new Date().toISOString().split('T')[0]
      };
      list.push(novo);
      setStorage('usuarios', list);
      return novo;
    }
  },
  atualizar: async (id, dados) => {
    try {
      return await request(`/usuarios/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
      const idx = list.findIndex(u => u.id === Number(id));
      if (idx === -1) throw new Error('Usuário não encontrado');
      list[idx] = { ...list[idx], ...dados };
      setStorage('usuarios', list);
      return list[idx];
    }
  },
  deletar: async (id) => {
    try {
      return await request(`/usuarios/${id}`, { method: 'DELETE' });
    } catch (err) {
      exigirSemResposta(err);
      let list = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);
      list = list.filter(u => u.id !== Number(id));
      setStorage('usuarios', list);
      return null;
    }
  }
};

// ==========================================
// 3. CATEGORIAS
// ==========================================
export const categoriasApi = {
  listar: async () => {
    try {
      return await request('/categorias');
    } catch (err) {
      exigirSemResposta(err);
      return getStorage('categorias', INITIAL_MOCK_DATA.categorias);
    }
  },
  buscarPorId: async (id) => {
    try {
      return await request(`/categorias/${id}`);
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      const found = list.find(c => c.id === Number(id));
      if (!found) throw new Error('Categoria não encontrada');
      return found;
    }
  },
  criar: async (dados) => {
    try {
      return await request('/categorias', {
        method: 'POST',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      const novo = {
        ...dados,
        id: Date.now(),
        limiteMensal: dados.limiteMensal ? Number(dados.limiteMensal) : null
      };
      list.push(novo);
      setStorage('categorias', list);
      return novo;
    }
  },
  atualizar: async (id, dados) => {
    try {
      return await request(`/categorias/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      const idx = list.findIndex(c => c.id === Number(id));
      if (idx === -1) throw new Error('Categoria não encontrada');
      list[idx] = {
        ...list[idx],
        ...dados,
        limiteMensal: dados.limiteMensal ? Number(dados.limiteMensal) : null
      };
      setStorage('categorias', list);
      return list[idx];
    }
  },
  deletar: async (id) => {
    try {
      return await request(`/categorias/${id}`, { method: 'DELETE' });
    } catch (err) {
      exigirSemResposta(err);
      let list = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      list = list.filter(c => c.id !== Number(id));
      setStorage('categorias', list);
      return null;
    }
  }
};

// ==========================================
// 4. TRANSAÇÕES
// ==========================================
export const transacoesApi = {
  listar: async () => {
    try {
      return await request('/transacoes');
    } catch (err) {
      exigirSemResposta(err);
      return getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
    }
  },
  listarPorUsuario: async (usuarioId) => {
    try {
      return await request(`/transacoes/usuario/${usuarioId}`);
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
      return list.filter(t => t.usuarioId === Number(usuarioId));
    }
  },
  obterResumoDashboard: async (usuarioId = 1) => {
    try {
      return await request(`/transacoes/dashboard/${usuarioId}`);
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
      let totalReceitas = 0;
      let totalDespesas = 0;
      const despesasPorCategoria = {};

      list.forEach(t => {
        const val = Number(t.valor) || 0;
        if (t.tipo === 'RECEITA') {
          totalReceitas += val;
        } else {
          totalDespesas += val;
          const cat = t.categoriaNome || 'Outros';
          despesasPorCategoria[cat] = (despesasPorCategoria[cat] || 0) + val;
        }
      });

      return {
        saldoAtual: totalReceitas - totalDespesas,
        totalReceitas,
        totalDespesas,
        quantidadeTransacoes: list.length,
        ultimasTransacoes: [...list].reverse().slice(0, 5),
        despesasPorCategoria
      };
    }
  },
  criar: async (dados) => {
    try {
      return await request('/transacoes', {
        method: 'POST',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
      const cats = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      const users = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);

      const cat = cats.find(c => c.id === Number(dados.categoriaId));
      const user = users.find(u => u.id === Number(dados.usuarioId));

      const novo = {
        ...dados,
        id: Date.now(),
        valor: Number(dados.valor),
        data: dados.data || new Date().toISOString().split('T')[0],
        categoriaNome: cat ? cat.nome : 'Categoria',
        usuarioNome: user ? user.nome : 'Usuário'
      };
      list.unshift(novo);
      setStorage('transacoes', list);
      return novo;
    }
  },
  atualizar: async (id, dados) => {
    try {
      return await request(`/transacoes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dados)
      });
    } catch (err) {
      exigirSemResposta(err);
      const list = getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
      const cats = getStorage('categorias', INITIAL_MOCK_DATA.categorias);
      const users = getStorage('usuarios', INITIAL_MOCK_DATA.usuarios);

      const idx = list.findIndex(t => t.id === Number(id));
      if (idx === -1) throw new Error('Transação não encontrada');

      const cat = cats.find(c => c.id === Number(dados.categoriaId));
      const user = users.find(u => u.id === Number(dados.usuarioId));

      list[idx] = {
        ...list[idx],
        ...dados,
        valor: Number(dados.valor),
        categoriaNome: cat ? cat.nome : list[idx].categoriaNome,
        usuarioNome: user ? user.nome : list[idx].usuarioNome
      };
      setStorage('transacoes', list);
      return list[idx];
    }
  },
  deletar: async (id) => {
    try {
      return await request(`/transacoes/${id}`, { method: 'DELETE' });
    } catch (err) {
      exigirSemResposta(err);
      let list = getStorage('transacoes', INITIAL_MOCK_DATA.transacoes);
      list = list.filter(t => t.id !== Number(id));
      setStorage('transacoes', list);
      return null;
    }
  }
};
