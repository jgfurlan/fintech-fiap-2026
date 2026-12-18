import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import Icone from './Icone'

interface Props {
  titulo: string
  aoFechar: () => void
  children: ReactNode
}

export default function Dialogo({ titulo, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()

  // close() antes de o elemento sair do DOM é o que devolve o foco a quem abriu o diálogo.
  useLayoutEffect(() => {
    const dialogo = ref.current
    dialogo?.showModal()
    return () => {
      dialogo?.close()
      // Quem abriu pode já ter saído da tela, como o link do painel.
      if (document.activeElement === document.body) document.querySelector('main')?.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onCancel={(evento) => {
        evento.preventDefault()
        aoFechar()
      }}
      className="m-auto max-h-[90dvh] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-line bg-surface p-5 text-fg backdrop:bg-black/70"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={idTitulo} className="text-lg font-semibold">
          {titulo}
        </h2>
        <button type="button" className="btn-icon" onClick={aoFechar} aria-label="Fechar">
          <Icone nome="fechar" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
