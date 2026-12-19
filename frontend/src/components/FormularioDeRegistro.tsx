import type { FormEvent, ReactNode } from 'react'
import { Falha } from './Aviso'

interface Props {
  aoEnviar: (evento: FormEvent<HTMLFormElement>) => Promise<void>
  falha: string
  enviando: boolean
  rotulo: string
  aoCancelar: () => void
  children: ReactNode
}

export default function FormularioDeRegistro({ aoEnviar, falha, enviando, rotulo, aoCancelar, children }: Props) {
  return (
    <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
      {falha && <Falha mensagem={falha} />}
      {children}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={aoCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={enviando}>
          {rotulo}
        </button>
      </div>
    </form>
  )
}
