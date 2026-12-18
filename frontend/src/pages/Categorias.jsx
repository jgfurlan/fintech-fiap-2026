import React, { useState, useEffect } from 'react';
import { categoriasApi } from '../services/api';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, Tag, CheckCircle2, AlertCircle, ShoppingCart, Home, Car, Smile, Briefcase, DollarSign } from 'lucide-react';

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    icone: 'tag',
    limiteMensal: '',
    tipo: 'DESPESA'
  });

  // Notificação
  const [notification, setNotification] = useState(null);

  const carregarCategorias = async () => {
    try {
      setLoading(true);
      const list = await categoriasApi.listar();
      setCategorias(list);
    } catch (err) {
      console.error('Erro ao carregar categorias:', err);
      showNotification('error', 'Falha ao sincronizar categorias com o backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarCategorias();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData({
      nome: '',
      descricao: '',
      icone: 'tag',
      limiteMensal: '',
      tipo: 'DESPESA'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c) => {
    setEditingId(c.id);
    setFormData({
      nome: c.nome,
      descricao: c.descricao || '',
      icone: c.icone || 'tag',
      limiteMensal: c.limiteMensal !== null && c.limiteMensal !== undefined ? c.limiteMensal : '',
      tipo: c.tipo
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nome: formData.nome,
        descricao: formData.descricao,
        icone: formData.icone,
        limiteMensal: formData.limiteMensal ? parseFloat(formData.limiteMensal) : null,
        tipo: formData.tipo
      };

      if (editingId) {
        await categoriasApi.atualizar(editingId, payload);
        showNotification('success', 'Categoria atualizada com sucesso (HTTP 200 OK)!');
      } else {
        await categoriasApi.criar(payload);
        showNotification('success', 'Categoria criada com sucesso (HTTP 201 Created)!');
      }
      setIsModalOpen(false);
      carregarCategorias();
    } catch (err) {
      showNotification('error', err.message || 'Erro ao processar categoria.');
    }
  };

  const handleDelete = async (id, nome) => {
    if (window.confirm(`Deseja realmente excluir a categoria "${nome}"?`)) {
      try {
        await categoriasApi.deletar(id);
        showNotification('success', 'Categoria removida com sucesso (HTTP 204 No Content)!');
        carregarCategorias();
      } catch (err) {
        showNotification('error', err.message || 'Erro ao remover categoria.');
      }
    }
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined || isNaN(val)) return 'Sem teto definido';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const getCategoryIcon = (icone) => {
    switch (icone) {
      case 'briefcase': return <Briefcase size={22} />;
      case 'shopping-cart': return <ShoppingCart size={22} />;
      case 'home': return <Home size={22} />;
      case 'car': return <Car size={22} />;
      case 'smile': return <Smile size={22} />;
      case 'dollar-sign': return <DollarSign size={22} />;
      default: return <Tag size={22} />;
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categorias Financeiras</h1>
          <p className="page-subtitle">Estrutura de classificação para despesas e receitas com tetos orçamentários.</p>
        </div>
        <button className="btn-primary" onClick={handleOpenCreateModal}>
          <Plus size={18} />
          <span>Nova Categoria</span>
        </button>
      </div>

      {notification && (
        <div className={`notification-toast toast-${notification.type}`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {loading ? (
        <div className="page-loading">
          <div className="spinner"></div>
          <p>Carregando categorias...</p>
        </div>
      ) : categorias.length === 0 ? (
        <div className="card">
          <div className="card-body p-8 text-center text-muted">
            Nenhuma categoria cadastrada no momento. Clique no botão acima para adicionar.
          </div>
        </div>
      ) : (
        <div className="category-grid">
          {categorias.map((c) => (
            <div key={c.id} className="category-card">
              <div className="category-card-header">
                <div className={`category-icon-box cat-type-${c.tipo.toLowerCase()}`}>
                  {getCategoryIcon(c.icone)}
                </div>
                <div className="category-actions">
                  <button
                    className="btn-icon"
                    onClick={() => handleOpenEditModal(c)}
                    title="Editar categoria (PUT)"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="btn-icon btn-danger"
                    onClick={() => handleDelete(c.id, c.nome)}
                    title="Remover categoria (DELETE)"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="category-card-body">
                <h3 className="category-name">{c.nome}</h3>
                <p className="category-desc">{c.descricao || 'Sem descrição cadastrada.'}</p>

                <div className="category-meta">
                  <div className="meta-item">
                    <span className="meta-label">Tipo</span>
                    <span className={`badge ${c.tipo === 'RECEITA' ? 'badge-emerald' : c.tipo === 'DESPESA' ? 'badge-rose' : 'badge-blue'}`}>
                      {c.tipo}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Teto Orçamentário Mensal</span>
                    <span className="meta-value font-medium">{formatCurrency(c.limiteMensal)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Criação / Edição */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Editar Categoria (PUT)' : 'Nova Categoria (POST)'}
      >
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-group">
            <label htmlFor="cat-nome">Nome da Categoria *</label>
            <input
              id="cat-nome"
              type="text"
              placeholder="Ex: Alimentação, Educação, Salário..."
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cat-desc">Descrição</label>
            <textarea
              id="cat-desc"
              rows="2"
              placeholder="Finalidade e escopo desta categoria..."
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            ></textarea>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cat-tipo">Tipo Financeiro *</label>
              <select
                id="cat-tipo"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                required
              >
                <option value="DESPESA">DESPESA</option>
                <option value="RECEITA">RECEITA</option>
                <option value="AMBOS">AMBOS</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cat-icone">Ícone Visual</label>
              <select
                id="cat-icone"
                value={formData.icone}
                onChange={(e) => setFormData({ ...formData, icone: e.target.value })}
              >
                <option value="tag">Etiqueta (Geral)</option>
                <option value="shopping-cart">Mercado / Compras</option>
                <option value="home">Moradia / Casa</option>
                <option value="car">Transporte / Carro</option>
                <option value="smile">Lazer / Entretenimento</option>
                <option value="briefcase">Trabalho / Salário</option>
                <option value="dollar-sign">Finanças / Investimento</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cat-limite">Teto / Limite Mensal Sugerido (R$)</label>
            <input
              id="cat-limite"
              type="number"
              step="0.01"
              min="0"
              placeholder="Opcional. Ex: 1500.00"
              value={formData.limiteMensal}
              onChange={(e) => setFormData({ ...formData, limiteMensal: e.target.value })}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {editingId ? 'Salvar Alterações' : 'Criar Categoria'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
