import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="brand-logo">
          <ShieldCheck size={26} color="#3b82f6" />
        </div>
        <div className="brand-text">
          <span className="brand-title">Fintech</span>
          <span className="brand-badge">FIAP Grand Finale</span>
        </div>
      </div>

      <div className="navbar-actions">
        {user && (
          <div className="user-profile">
            <div className="user-avatar">
              <User size={18} />
            </div>
            <div className="user-info">
              <span className="user-name">{user.nome}</span>
              <span className="user-email">{user.email}</span>
            </div>
            <button className="btn-logout" onClick={logout} title="Sair da sessão">
              <LogOut size={18} />
              <span>Sair</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
