import { SO_NUMEROS, soValor } from '../utils/format'
import Campo from './Campo'

interface Props {
  rotulo: string
  valor: string
  aoMudar: (texto: string) => void
  erro?: string
}

/** Valor em reais, digitado como texto: o que não é número fica à vista, com erro. */
export default function CampoValor({ rotulo, valor, aoMudar, erro }: Props) {
  return (
    <Campo id="valor" rotulo={rotulo} erro={soValor(valor) ? erro : SO_NUMEROS}>
      {(controle) => <input {...controle} inputMode="decimal" autoComplete="off" placeholder="0,00" className="control" value={valor} onChange={(e) => aoMudar(e.target.value)} />}
    </Campo>
  )
}
