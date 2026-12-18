import type { ReactNode } from 'react'
import { useTitulo } from '../hooks/useTitulo'

interface Props {
  titulo: string
  subtitulo: string
  nomeDaAba?: string
  children?: ReactNode
}

export default function Cabecalho({ titulo, subtitulo, nomeDaAba = titulo, children }: Props) {
  useTitulo(nomeDaAba)
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 wrap-anywhere">
        <h1 className="text-2xl font-semibold">{titulo}</h1>
        <p className="text-sm text-muted">{subtitulo}</p>
      </div>
      {children}
    </header>
  )
}
