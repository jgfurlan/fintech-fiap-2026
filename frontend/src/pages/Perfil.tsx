import { useCallback, useState } from 'react'
import { useSessao, useUsuario } from '../auth/context'
import { Carregando, Confirmacao, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Campo from '../components/Campo'
import { useDados } from '../hooks/useDados'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { Usuario } from '../types'
import { formatarData } from '../utils/format'

function Formulario({ usuario }: { usuario: Usuario }) {
  const { atualizarUsuario } = useSessao()
  const [nome, setNome] = useState(usuario.nome)
  const [email, setEmail] = useState(usuario.email)
  const [cpf, setCpf] = useState(usuario.cpf)
  const [telefone, setTelefone] = useState(usuario.telefone ?? '')
  const [senha, setSenha] = useState('')
  const [repetida, setRepetida] = useState('')
  const [confirmacao, setConfirmacao] = useState('')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'nome' | 'email' | 'cpf' | 'telefone' | 'senha' | 'repetida'>(
    () => {
      setConfirmacao('')
      return {
        ...(nome.trim().length < 2 && { nome: 'Informe seu nome.' }),
        ...(!/^\S+@\S+\.\S+$/.test(email) && { email: 'Informe um e-mail válido, como nome@exemplo.com.' }),
        ...(!/^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(cpf) && { cpf: 'Informe os 11 números do CPF.' }),
        ...(telefone.replace(/\D/g, '').length < 10 && { telefone: 'Informe o telefone com DDD.' }),
        ...(!(senha.length >= 6 && /[a-z]/i.test(senha) && /\d/.test(senha)) && { senha: 'Use 6 caracteres ou mais, com letras e números.' }),
        ...((!repetida || repetida !== senha) && { repetida: 'Repita a mesma senha.' }),
      }
    },
    async () => {
      const salvo = await api.salvarUsuario(usuario.id, { nome: nome.trim(), email, cpf, telefone, senha })
      atualizarUsuario(salvo)
      setSenha('')
      setRepetida('')
      setConfirmacao('Dados salvos.')
    },
  )

  return (
    <form noValidate onSubmit={(e) => void aoEnviar(e)} className="panel grid max-w-2xl gap-4">
      <Confirmacao mensagem={confirmacao} />
      {falha && <Falha mensagem={falha} />}
      <Campo id="nome" rotulo="Nome" erro={erros.nome}>
        {(controle) => <input {...controle} autoComplete="name" maxLength={100} className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
      </Campo>
      <Campo id="email" rotulo="E-mail" erro={erros.email}>
        {(controle) => <input {...controle} type="email" autoComplete="email" maxLength={120} className="control" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="cpf" rotulo="CPF" erro={erros.cpf}>
          {(controle) => <input {...controle} inputMode="numeric" maxLength={14} className="control" value={cpf} onChange={(e) => setCpf(e.target.value)} />}
        </Campo>
        <Campo id="telefone" rotulo="Telefone" erro={erros.telefone}>
          {(controle) => <input {...controle} type="tel" autoComplete="tel" maxLength={20} className="control" value={telefone} onChange={(e) => setTelefone(e.target.value)} />}
        </Campo>
        <Campo id="senha" rotulo="Senha" erro={erros.senha} dica="A atual para mantê-la, ou uma nova para trocar.">
          {(controle) => <input {...controle} type="password" autoComplete="new-password" maxLength={50} className="control" value={senha} onChange={(e) => setSenha(e.target.value)} />}
        </Campo>
        <Campo id="repetida" rotulo="Repita a senha" erro={erros.repetida}>
          {(controle) => <input {...controle} type="password" autoComplete="new-password" maxLength={50} className="control" value={repetida} onChange={(e) => setRepetida(e.target.value)} />}
        </Campo>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Conta criada em {formatarData(usuario.dataCadastro)}</p>
        <button type="submit" className="btn-primary" disabled={enviando}>
          Salvar alterações
        </button>
      </div>
    </form>
  )
}

export default function Perfil() {
  const { id } = useUsuario()
  const carregar = useCallback(() => api.usuario(id), [id])
  const { dados, erro, recarregar } = useDados(carregar)
  return (
    <>
      <Cabecalho titulo="Perfil" subtitulo="Seus dados de cadastro." />
      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando seus dados..." />}
      {dados && <Formulario usuario={dados} />}
    </>
  )
}
