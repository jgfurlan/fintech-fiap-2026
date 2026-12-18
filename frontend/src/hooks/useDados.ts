import { useCallback, useEffect, useState } from 'react'

/** `carregar` precisa ser estável (useCallback): cada identidade nova refaz o pedido. */
export function useDados<T>(carregar: () => Promise<T>) {
  const [estado, setEstado] = useState<{ dados?: T; erro?: string }>({})
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let atual = true
    carregar().then(
      (dados) => atual && setEstado({ dados }),
      (erro: Error) => atual && setEstado((anterior) => ({ dados: anterior.dados, erro: erro.message })),
    )
    return () => {
      atual = false
    }
  }, [carregar, tentativa])

  const recarregar = useCallback(() => {
    setEstado((anterior) => ({ dados: anterior.dados }))
    setTentativa((n) => n + 1)
  }, [])

  return { ...estado, recarregar }
}
