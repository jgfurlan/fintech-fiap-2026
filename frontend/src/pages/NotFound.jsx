import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-icon">
          <FileQuestion size={64} color="#e11d48" />
        </div>
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Página Não Encontrada</h2>
        <p className="not-found-desc">
          O recurso que você tentou acessar no sistema Fintech não existe, foi movido ou você não possui permissão para visualizá-lo.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="btn-primary">
            <Home size={18} />
            <span>Voltar ao Dashboard</span>
          </Link>
          <button onClick={() => window.history.back()} className="btn-secondary">
            <ArrowLeft size={18} />
            <span>Retornar à página anterior</span>
          </button>
        </div>

        <div className="not-found-footer">
          <p>FIAP Grand Finale • Error Handler SPA</p>
        </div>
      </div>
    </div>
  );
}
