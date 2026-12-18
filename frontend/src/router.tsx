import { createBrowserRouter } from 'react-router-dom'
import Layout from './components/Layout'
import Raiz from './components/Raiz'
import RequireAuth from './components/RequireAuth'
import Categorias from './pages/Categorias'
import Erro from './pages/Erro'
import Login from './pages/Login'
import NaoEncontrada from './pages/NaoEncontrada'
import Painel from './pages/Painel'
import Perfil from './pages/Perfil'
import Transacoes from './pages/Transacoes'

export const router = createBrowserRouter([
  {
    element: <Raiz />,
    errorElement: <Erro />,
    children: [
      { path: '/login', element: <Login /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <Layout />,
            children: [
              {
                // Um erro numa tela mostra a página de erro sem derrubar o menu.
                errorElement: <Erro dentroDoLayout />,
                children: [
                  { path: '/', element: <Painel /> },
                  { path: '/transacoes', element: <Transacoes /> },
                  { path: '/categorias', element: <Categorias /> },
                  { path: '/perfil', element: <Perfil /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NaoEncontrada /> },
    ],
  },
])
