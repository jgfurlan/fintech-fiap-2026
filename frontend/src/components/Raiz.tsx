import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

// Numa SPA a troca de tela não move o foco; sem isto ele se perde junto com o controle usado.
export default function Raiz() {
  const { pathname } = useLocation()
  const telaAnterior = useRef(pathname)

  useEffect(() => {
    if (telaAnterior.current === pathname) return
    telaAnterior.current = pathname
    document.querySelector('main')?.focus()
  }, [pathname])

  return <Outlet />
}
