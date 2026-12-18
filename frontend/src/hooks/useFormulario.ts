import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'

export type Erros<C extends string> = Partial<Record<C, string>>

/**
 * Validação própria no lugar da do navegador: a mensagem fica ligada ao campo, em português,
 * e o foco vai para o primeiro campo errado. As chaves dos erros são os `name` dos controles.
 */
export function useFormulario<C extends string>(validar: () => Erros<C>, enviar: () => Promise<void>) {
  const [erros, setErros] = useState<Erros<C>>({})
  const [falha, setFalha] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const novos = validar()
    flushSync(() => {
      setErros(novos)
      setFalha('')
    })
    const primeiro = formulario.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (primeiro) {
      primeiro.focus()
      return
    }
    setEnviando(true)
    try {
      await enviar()
    } catch (erro) {
      setFalha((erro as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return { erros, falha, enviando, aoEnviar }
}
