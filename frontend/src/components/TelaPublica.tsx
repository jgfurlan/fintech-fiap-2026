import type { ReactNode } from 'react'
import { useTitulo } from '../hooks/useTitulo'
import Marca from './Marca'

/** Moldura das telas sem login: cadastro, esqueci a senha e redefinir a senha. */
export default function TelaPublica({ titulo, children }: { titulo: string; children: ReactNode }) {
  useTitulo(titulo)
  return (
    <main tabIndex={-1} className="grid min-h-dvh content-center justify-items-center gap-6 p-4">
      <Marca grande />
      <div className="panel grid w-full max-w-md gap-5 lg:p-8">
        <h1 className="text-xl font-semibold">{titulo}</h1>
        {children}
      </div>
    </main>
  )
}
