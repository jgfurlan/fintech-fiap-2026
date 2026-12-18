import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, senha);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Falha na autenticação. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  const handlePreencherAdmin = () => {
    setEmail('admin@fintech.com');
    setSenha('admin123');
    setError('');
  };

  const handlePreencherAluno = () => {
    setEmail('aluno@example.com');
    setSenha('fiap2026');
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <ShieldCheck size={36} color="#2563eb" />
          </div>
          <h1 className="login-title">Fintech FIAP</h1>
          <p className="login-subtitle">Gestão Financeira Pessoal Inteligente • Fase 7</p>
        </div>

        {error && (
          <div className="alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="exemplo@fintech.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="senha"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary btn-block" disabled={loading}>
            {loading ? 'Entrando...' : (
              <>
                <span>Acessar Plataforma</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="quick-access-section">
          <p className="quick-access-title">
            <Sparkles size={14} /> Credenciais Rápidas de Avaliação:
          </p>
          <div className="quick-buttons">
            <button type="button" className="btn-secondary btn-sm" onClick={handlePreencherAdmin}>
              Admin: admin@fintech.com
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={handlePreencherAluno}>
              Aluno: aluno@example.com
            </button>
          </div>
        </div>

        <div className="login-footer">
          <p>FIAP ADS • Turma 1TDSOA • Grupo 46</p>
          <p className="subtext">Spring Boot 3 + Oracle FIAP JPA + React 18 SPA</p>
        </div>
      </div>
    </div>
  );
}
