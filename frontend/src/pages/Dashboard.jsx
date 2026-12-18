import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transacoesApi } from '../services/api';
import StatCard from '../components/StatCard';
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, PlusCircle, ArrowRight, PieChart } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [resumo, setResumo] = useState({
    saldoAtual: 0,
    totalReceitas: 0,
    totalDespesas: 0,
    quantidadeTransacoes: 0,
    ultimasTransacoes: [],
    despesasPorCategoria: {}
  });
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarDados() {
      try {
        const data = await transacoesApi.obterResumoDashboard(user ? user.id : 1);
        setResumo(data);
        setErro('');
      } catch (err) {
        console.error('Erro ao carregar resumo do dashboard:', err);
        setErro(err.message);
      } finally {
        setLoading(false);
      }
    }
    carregarDados();
  }, [user]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Atualizando métricas financeiras...</p>
      </div>
    );
  }

  // Sem resumo da API, zeros ou os valores anteriores passariam por saldo atual.
  if (erro) {
    return (
      <div className="page-container">
        <h1 className="page-title">Painel Geral</h1>
        <div className="alert-error" role="alert">Não foi possível carregar o resumo: {erro}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Painel Geral</h1>
          <p className="page-subtitle">Bem-vindo(a) de volta, {user ? user.nome : 'Usuário'}! Aqui está seu resumo financeiro.</p>
        </div>
        <div className="page-header-actions">
          <Link to="/transacoes" className="btn-primary">
            <PlusCircle size={18} />
            <span>Nova Transação</span>
          </Link>
        </div>
      </div>

      {/* Grid de Cards Métricos */}
      <div className="stats-grid">
        <StatCard
          title="Saldo Atual Consolidado"
          value={resumo.saldoAtual}
          icon={Wallet}
          color={resumo.saldoAtual >= 0 ? 'blue' : 'rose'}
          subtitle={`${resumo.quantidadeTransacoes} transações registradas`}
        />
        <StatCard
          title="Total de Receitas"
          value={resumo.totalReceitas}
          icon={TrendingUp}
          color="emerald"
          subtitle="Entradas acumuladas no período"
        />
        <StatCard
          title="Total de Despesas"
          value={resumo.totalDespesas}
          icon={TrendingDown}
          color="rose"
          subtitle="Saídas acumuladas no período"
        />
      </div>

      {/* Layout de 2 colunas: Últimas Transações e Despesas por Categoria */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Últimas Transações</h3>
            <Link to="/transacoes" className="card-header-link">
              <span>Ver todas</span>
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card-body p-0">
            {resumo.ultimasTransacoes.length === 0 ? (
              <p className="empty-message">Nenhuma transação cadastrada ainda.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>Data</th>
                      <th className="text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumo.ultimasTransacoes.map((t) => (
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
                        <td className="font-medium">{t.descricao}</td>
                        <td>
                          <span className="tag-category">{t.categoriaNome || 'Geral'}</span>
                        </td>
                        <td className="text-muted">{formatDate(t.data)}</td>
                        <td className={`text-right font-semibold ${t.tipo === 'RECEITA' ? 'text-emerald' : 'text-rose'}`}>
                          {t.tipo === 'RECEITA' ? '+ ' : '- '}
                          {formatCurrency(t.valor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <PieChart size={18} className="inline mr-2" /> Gastos por Categoria
            </h3>
            <Link to="/categorias" className="card-header-link">
              <span>Gerenciar</span>
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card-body">
            {Object.keys(resumo.despesasPorCategoria).length === 0 ? (
              <p className="empty-message">Nenhum gasto por categoria registrado no período.</p>
            ) : (
              <div className="category-bars-list">
                {Object.entries(resumo.despesasPorCategoria).map(([catNome, valor]) => {
                  const perc = resumo.totalDespesas > 0
                    ? Math.round((valor / resumo.totalDespesas) * 100)
                    : 0;
                  return (
                    <div key={catNome} className="category-bar-item">
                      <div className="category-bar-info">
                        <span className="cat-name">{catNome}</span>
                        <span className="cat-val">{formatCurrency(valor)} ({perc}%)</span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min(perc, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
