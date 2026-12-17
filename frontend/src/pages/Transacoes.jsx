import React, { useState, useEffect } from 'react';
import { transacoesApi, categoriasApi, usuariosApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, ArrowUpRight, ArrowDownRight, Search, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Transacoes() {
  const { user } = useAuth();
  const [transacoes, setTransacoes] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [busca, setBusca] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    data: new Date().toISOString().split('T')[0],
    tipo: 'DESPESA',
    usuarioId: '',
    categoriaId: '',
    observacao: ''
  });

  // Notificações
  const [notification, setNotification] = useState(null);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [txList, catList, userList] = await Promise.all([
        transacoesApi.listar(),
        categoriasApi.listar(),
        usuariosApi.listar()
      ]);
      setTransacoes(txList);
      setCategorias(catList);
      setUsuarios(userList);
    } catch (err) {
      console.error('Erro ao carregar transações:', err);
      showNotification('error', 'Falha ao sincronizar dados com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData({
      descricao: '',
      valor: '',
      data: new Date().toISOString().split('T')[0],
      tipo: 'DESPESA',
      usuarioId: user ? user.id : (usuarios[0]?.id || 1),
      categoriaId: categorias[0]?.id || 1,
      observacao: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (t) => {
    setEditingId(t.id);
    setFormData({
      descricao: t.descricao,
      valor: t.valor,
      data: t.data,
      tipo: t.tipo,
      usuarioId: t.usuarioId,
      categoriaId: t.categoriaId,
      observacao: t.observacao || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        descricao: formData.descricao,
        valor: parseFloat(formData.valor),
        data: formData.data,
        tipo: formData.tipo,
        usuarioId: Number(formData.usuarioId),
        categoriaId: Number(formData.categoriaId),
        observacao: formData.observacao
      };

      if (editingId) {
        await transacoesApi.atualizar(editingId, payload);
        showNotification('success', 'Transação atualizada com sucesso (HTTP 200 OK)!');
      } else {
        await transacoesApi.criar(payload);
        showNotification('success', 'Transação cadastrada com sucesso (HTTP 201 Created)!');
      }
      setIsModalOpen(false);
      carregarDados();
    } catch (err) {
      showNotification('error', err.message || 'Erro ao salvar transação.');
    }
  };

  const handleDelete = async (id, descricao) => {
    if (window.confirm(`Deseja realmente excluir a transação "${descricao}"?`)) {
      try {
        await transacoesApi.deletar(id);
        showNotification('success', 'Transação removida com sucesso (HTTP 204 No Content)!');
        carregarDados();
      } catch (err) {
        showNotification('error', err.message || 'Erro ao remover transação.');
      }
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Filtragem
  const transacoesFiltradas = transacoes.filter((t) => {
    const matchTipo = filtroTipo === 'TODOS' || t.tipo === filtroTipo;
    const matchBusca = (t.descricao || '').toLowerCase().includes(busca.toLowerCase()) ||
                       (t.categoriaNome || '').toLowerCase().includes(busca.toLowerCase()) ||
                       (t.usuarioNome || '').toLowerCase().includes(busca.toLowerCase());
    return matchTipo && matchBusca;
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestão de Transações</h1>
          <p className="page-subtitle">Controle completo de entradas e saídas financeiras (CRUD RESTful).</p>
        </div>
        <button className="btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={18} />
          <span>Nova Transação</span>
        </button>
      </div>

      {notification && (
        <div className={`notification-toast toast-${notification.type}`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Barra de Filtros e Busca */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por descrição, categoria ou usuário..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="filter-buttons">
          <button
            className={`btn-filter ${filtroTipo === 'TODOS' ? 'active' : ''}`}
            onClick={() => setFiltroTipo('TODOS')}
          >
            Todas ({transacoes.length})
          </button>
          <button
            className={`btn-filter ${filtroTipo === 'RECEITA' ? 'active' : ''}`}
            onClick={() => setFiltroTipo('RECEITA')}
          >
            <ArrowUpRight size={14} /> Receitas
          </button>
          <button
            className={`btn-filter ${filtroTipo === 'DESPESA' ? 'active' : ''}`}
            onClick={() => setFiltroTipo('DESPESA')}
          >
            <ArrowDownRight size={14} /> Despesas
          </button>
        </div>
      </div>

      {/* Tabela de Transações */}
      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="p-8 text-center text-muted">Carregando transações...</div>
          ) : transacoesFiltradas.length === 0 ? (
            <div className="p-8 text-center text-muted">
              Nenhuma transação encontrada com os filtros selecionados.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Descrição</th>
                    <th>Categoria</th>
                    <th>Usuário</th>
                    <th>Data</th>
                    <th>Valor</th>
                    <th className="text-center">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {transacoesFiltradas.map((t) => (
                    <tr key={t.id}>
                      <td>
                        {t.tipo === 'RECEITA' ? (
                          <span className="badge badge-emerald">
                            <ArrowUpRight size={14} /> Receita
                          </span>
                        ) : (
                          <span className="badge badge-rose">
                            <ArrowDownRight size={14} /> Despesa
                          </span>
                        )}
                      </td>
                      <td className="font-medium">
                        <div>{t.descricao}</div>
                        {t.observacao && <div className="text-xs text-muted">{t.observacao}</div>}
                      </td>
                      <td>
                        <span className="tag-category">{t.categoriaNome || 'Geral'}</span>
                      </td>
                      <td>{t.usuarioNome || 'Admin'}</td>
                      <td className="text-muted">{formatDate(t.data)}</td>
                      <td className={`font-semibold ${t.tipo === 'RECEITA' ? 'text-emerald' : 'text-rose'}`}>
                        {t.tipo === 'RECEITA' ? '+ ' : '- '}
                        {formatCurrency(t.valor)}
                      </td>
                      <td className="text-center">
                        <div className="actions-cell">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => handleOpenEditModal(t)}
                            title="Editar transação (PUT)"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => handleDelete(t.id, t.descricao)}
                            title="Excluir transação (DELETE)"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Criação / Edição */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Editar Transação (PUT)' : 'Nova Transação (POST)'}
      >
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-group">
            <label htmlFor="tx-tipo">Tipo da Transação *</label>
            <div className="radio-group">
              <label className={`radio-card ${formData.tipo === 'DESPESA' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="tipo"
                  value="DESPESA"
                  checked={formData.tipo === 'DESPESA'}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                />
                <ArrowDownRight size={16} color="#e11d48" />
                <span>Despesa</span>
              </label>
              <label className={`radio-card ${formData.tipo === 'RECEITA' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="tipo"
                  value="RECEITA"
                  checked={formData.tipo === 'RECEITA'}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                />
                <ArrowUpRight size={16} color="#059669" />
                <span>Receita</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-desc">Descrição *</label>
            <input
              id="tx-desc"
              type="text"
              placeholder="Ex: Supermercado Semanal, Salário, etc."
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tx-valor">Valor (R$) *</label>
              <input
                id="tx-valor"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="tx-data">Data *</label>
              <input
                id="tx-data"
                type="date"
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tx-categoria">Categoria *</label>
              <select
                id="tx-categoria"
                value={formData.categoriaId}
                onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                required
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} ({c.tipo})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="tx-usuario">Usuário Responsável *</label>
              <select
                id="tx-usuario"
                value={formData.usuarioId}
                onChange={(e) => setFormData({ ...formData, usuarioId: e.target.value })}
                required
              >
                <option value="">Selecione um usuário</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome} ({u.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-obs">Observações adicionais (opcional)</label>
            <input
              id="tx-obs"
              type="text"
              placeholder="Ex: Pago com cartão de crédito, nota fiscal..."
              value={formData.observacao}
              onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {editingId ? 'Salvar Alterações' : 'Criar Transação'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
