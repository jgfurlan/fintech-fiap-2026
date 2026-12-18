import { Link } from 'react-router-dom'
import Marca from '../components/Marca'
import { useTitulo } from '../hooks/useTitulo'

export default function NaoEncontrada() {
  useTitulo('Página não encontrada')
  return (
    <main tabIndex={-1} className="mx-auto grid min-h-dvh max-w-md content-center justify-items-center gap-4 p-6 text-center">
      <Marca />
      <p className="text-7xl font-bold text-accent">404</p>
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-muted">O endereço que você abriu não existe ou mudou de lugar.</p>
      <Link to="/" className="btn-primary">
        Voltar ao início
      </Link>
    </main>
  )
}
