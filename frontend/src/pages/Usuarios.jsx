import React, { useState, useEffect } from 'react';
import { usuariosApi } from '../services/api';
import Modal from '../components/Modal';
import { Edit2, Trash2, UserPlus, CheckCircle2, AlertCircle, Phone, Mail, Calendar } from 'lucide-react';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    cpf: '',
    telefone: ''
  });

  // Notificações
  const [notification, setNotification] = useState(null);

  const carregarUsuarios = async () => {
    try {
      setLoading(true);
      const list = await usuariosApi.listar();
      setUsuarios(list);
    } catch (err) {
      console.error('Erro ao carregar usuários:', err);
      showNotification('error', 'Falha ao sincronizar usuários com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData({
      nome: '',
      email: '',
      senha: '',
      cpf: '',
      telefone: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (u) => {
    setEditingId(u.id);
    setFormData({
      nome: u.nome,
      email: u.email,
      senha: '',
      cpf: u.cpf,
      telefone: u.telefone || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha || (editingId ? undefined : 'padrao123'),
        cpf: formData.cpf,
        telefone: formData.telefone
      };

      if (editingId) {
        await usuariosApi.atualizar(editingId, payload);
        showNotification('success', 'Usuário atualizado com sucesso (HTTP 200 OK)!');
      } else {
        await usuariosApi.criar(payload);
        showNotification('success', 'Usuário cadastrado com sucesso (HTTP 201 Created)!');
      }
      setIsModalOpen(false);
      carregarUsuarios();
    } catch (err) {
      showNotification('error', err.message || 'Erro ao processar usuário.');
    }
  };

  const handleDelete = async (id, nome) => {
    if (window.confirm(`Deseja realmente remover o usuário "${nome}"? Atenção: suas transações também serão excluídas.`)) {
      try {
        await usuariosApi.deletar(id);
        showNotification('success', 'Usuário removido com sucesso (HTTP 204 No Content)!');
        carregarUsuarios();
      } catch (err) {
        showNotification('error', err.message || 'Erro ao remover usuário.');
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestão de Usuários</h1>
          <p className="page-subtitle">Controle de perfis com permissão de acesso e vínculo com registros contábeis.</p>
        </div>
        <button className="btn-primary" onClick={handleOpenCreateModal}>
          <UserPlus size={18} />
          <span>Novo Usuário</span>
        </button>
      </div>

      {notification && (
        <div className={`notification-toast toast-${notification.type}`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="p-8 text-center text-muted">Carregando usuários...</div>
          ) : usuarios.length === 0 ? (
            <div className="p-8 text-center text-muted">Nenhum usuário cadastrado.</div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Email</th>
                    <th>CPF</th>
                    <th>Telefone</th>
                    <th>Data Cadastro</th>
                    <th className="text-center">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td className="font-medium">
                        <div className="flex items-center gap-2">
                          <span className="user-initials">
                            {u.nome.substring(0, 2).toUpperCase()}
                          </span>
                          <span>{u.nome}</span>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1 text-muted">
                          <Mail size={14} />
                          <span>{u.email}</span>
                        </div>
                      </td>
                      <td>{u.cpf}</td>
                      <td>
                        <div className="flex items-center gap-1 text-muted">
                          <Phone size={14} />
                          <span>{u.telefone || 'Não informado'}</span>
                        </div>
                      </td>
                      <td className="text-muted">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>{formatDate(u.dataCadastro)}</span>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="actions-cell">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => handleOpenEditModal(u)}
                            title="Editar usuário (PUT)"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => handleDelete(u.id, u.nome)}
                            title="Remover usuário (DELETE)"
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
        title={editingId ? 'Editar Usuário (PUT)' : 'Novo Usuário (POST)'}
      >
        <form onSubmit={handleSubmit} className="crud-form">
          <div className="form-group">
            <label htmlFor="usr-nome">Nome Completo *</label>
            <input
              id="usr-nome"
              type="text"
              placeholder="Ex: João Gabriel da Silva"
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="usr-email">Email de Acesso *</label>
              <input
                id="usr-email"
                type="email"
                placeholder="usuario@fintech.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="usr-cpf">CPF *</label>
              <input
                id="usr-cpf"
                type="text"
                placeholder="000.000.000-00"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="usr-tel">Telefone de Contato</label>
              <input
                id="usr-tel"
                type="tel"
                placeholder="(11) 99999-9999"
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="usr-senha">
                {editingId ? 'Nova Senha (deixe em branco para manter)' : 'Senha de Acesso *'}
              </label>
              <input
                id="usr-senha"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={formData.senha}
                onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                required={!editingId}
                minLength={6}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {editingId ? 'Salvar Alterações' : 'Criar Usuário'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
