import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Tags, Users, ExternalLink } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/transacoes', label: 'Transações', icon: ArrowLeftRight },
    { to: '/categorias', label: 'Categorias', icon: Tags },
    { to: '/usuarios', label: 'Usuários', icon: Users },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        <span className="sidebar-section-title">MENU PRINCIPAL</span>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <div className="api-link-box">
          <span className="api-link-title">Documentação da API</span>
          <a
            href="http://localhost:8080/swagger-ui.html"
            target="_blank"
            rel="noopener noreferrer"
            className="swagger-btn"
          >
            <span>Swagger UI</span>
            <ExternalLink size={14} />
          </a>
        </div>
        <div className="author-box">
          <p className="author-name">João Gabriel Furlan</p>
          <p className="author-group">Grupo 46 • FIAP 1TDSOA</p>
        </div>
      </div>
    </aside>
  );
}
