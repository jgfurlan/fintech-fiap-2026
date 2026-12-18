import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useSessao } from '../auth/context'
import { Carregando, Falha } from '../components/Aviso'
import Campo from '../components/Campo'
import CampoSenha from '../components/CampoSenha'
import TelaPublica from '../components/TelaPublica'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import { REGRA_DA_SENHA, senhaValida } from '../utils/senha'

export default function Cadastro() {
  const { usuario, carregando, entrar } = useSessao()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'nome' | 'email' | 'senha'>(
    () => ({
      ...(nome.trim().length < 2 && { nome: 'Informe seu nome, com pelo menos 2 letras.' }),
      ...(!/^\S+@\S+\.\S+$/.test(email) && { email: 'Informe um e-mail válido, como nome@exemplo.com.' }),
      ...(!senhaValida(senha) && { senha: REGRA_DA_SENHA }),
    }),
    async () => {
      await api.cadastrar({ nome: nome.trim(), email: email.trim(), senha })
      await entrar(email.trim(), senha)
    },
  )

  if (carregando) return <Carregando texto="Carregando..." />
  if (usuario) return <Navigate to="/" replace />

  return (
    <TelaPublica titulo="Criar conta">
      {falha && <Falha mensagem={falha} />}
      <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
        <Campo id="nome" rotulo="Nome" erro={erros.nome}>
          {(controle) => <input {...controle} type="text" autoComplete="name" className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
        </Campo>
        <Campo id="email" rotulo="E-mail" erro={erros.email}>
          {(controle) => <input {...controle} type="email" autoComplete="username" className="control" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Campo>
        <CampoSenha id="senha" rotulo="Senha" valor={senha} aoMudar={setSenha} erro={erros.senha} dica={REGRA_DA_SENHA} autoComplete="new-password" />
        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? 'Criando...' : 'Criar conta'}
        </button>
      </form>
      <p className="text-sm">
        Já tem conta?{' '}
        <Link to="/login" className="link">
          Entrar
        </Link>
      </p>
    </TelaPublica>
  )
}
