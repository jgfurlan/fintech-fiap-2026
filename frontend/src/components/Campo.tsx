import type { ReactNode } from 'react'

export interface PropsControle {
  id: string
  name: string
  required: boolean
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface Props {
  id: string
  rotulo: string
  erro?: string
  dica?: string
  opcional?: boolean
  children: (controle: PropsControle) => ReactNode
}

export default function Campo({ id, rotulo, erro, dica, opcional = false, children }: Props) {
  const descricoes = [dica && `${id}-dica`, erro && `${id}-erro`].filter(Boolean).join(' ')
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
        {opcional && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      {children({
        id,
        name: id,
        required: !opcional,
        'aria-invalid': Boolean(erro),
        'aria-describedby': descricoes || undefined,
      })}
      {dica && (
        <p id={`${id}-dica`} className="text-sm text-muted">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} className="text-sm text-negative">
          {erro}
        </p>
      )}
    </div>
  )
}
