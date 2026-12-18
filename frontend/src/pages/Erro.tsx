import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { useTitulo } from '../hooks/useTitulo'

export default function Erro() {
  const erro = useRouteError()
  useTitulo('Algo deu errado')
  useEffect(() => console.error(erro), [erro])
  return (
    <main tabIndex={-1} className="mx-auto grid max-w-md justify-items-center gap-4 p-6 py-20 text-center">
      <div role="alert" className="grid gap-4">
        <h1 className="text-2xl font-semibold">Algo deu errado</h1>
        <p className="text-muted">Esta tela não pôde ser mostrada. Recarregue a página ou volte ao início.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
          Recarregar a página
        </button>
        {/* Recarrega o app inteiro: o estado que causou o erro não sobrevive. */}
        <a href="/" className="btn-secondary">
          Voltar ao início
        </a>
      </div>
    </main>
  )
}
