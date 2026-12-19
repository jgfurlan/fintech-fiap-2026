import { useState } from 'react'
import Campo from './Campo'
import Icone from './Icone'

interface Props {
  id: string
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  erro?: string
  dica?: string
  autoComplete: 'current-password' | 'new-password'
}

export default function CampoSenha({ id, rotulo, valor, aoMudar, erro, dica, autoComplete }: Props) {
  const [mostrar, setMostrar] = useState(false)
  return (
    <Campo id={id} rotulo={rotulo} erro={erro} dica={dica}>
      {(controle) => (
        <div className="relative">
          <input {...controle} type={mostrar ? 'text' : 'password'} autoComplete={autoComplete} className="control pr-12" value={valor} onChange={(e) => aoMudar(e.target.value)} />
          <button type="button" className="btn-icon absolute top-0 right-0" aria-label={`Mostrar ${rotulo.toLowerCase()}`} aria-pressed={mostrar} onClick={() => setMostrar(!mostrar)}>
            <Icone nome={mostrar ? 'olhoFechado' : 'olho'} />
          </button>
        </div>
      )}
    </Campo>
  )
}
