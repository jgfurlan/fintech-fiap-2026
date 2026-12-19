import { useState } from 'react'
import { useSessao, useUsuario } from '../auth/context'
import { Confirmacao, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Campo from '../components/Campo'
import CampoSenha from '../components/CampoSenha'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { Genero } from '../types'
import { diaAnterior, formatarData, hoje } from '../utils/format'
import { REGRA_DA_SENHA, senhaValida } from '../utils/senha'

const GENEROS: Record<Genero, string> = {
  FEMININO: 'Feminino',
  MASCULINO: 'Masculino',
  OUTRO: 'Outro',
  NAO_INFORMADO: 'Prefiro não informar',
}

function DadosDaConta() {
  const usuario = useUsuario()
  const { definirUsuario } = useSessao()
  const [nome, setNome] = useState(usuario.nome)
  const [email, setEmail] = useState(usuario.email)
  const [nascimento, setNascimento] = useState(usuario.nascimento ?? '')
  const [genero, setGenero] = useState<Genero | ''>(usuario.genero ?? '')
  const [salvo, setSalvo] = useState('')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'nome' | 'nascimento' | 'genero' | 'email'>(
    () => ({
      ...(nome.trim().length < 2 && { nome: 'Informe seu nome, com pelo menos 2 letras.' }),
      ...((!nascimento || nascimento >= hoje()) && { nascimento: 'Informe sua data de nascimento, antes de hoje.' }),
      ...(!genero && { genero: 'Escolha uma opção.' }),
      ...(!/^\S+@\S+\.\S+$/.test(email) && { email: 'Informe um e-mail válido, como nome@exemplo.com.' }),
    }),
    async () => {
      setSalvo('')
      definirUsuario(await api.atualizarPerfil({ nome: nome.trim(), email: email.trim(), nascimento, genero: genero as Genero }))
      setSalvo('Dados salvos.')
    },
  )

  return (
    <section className="panel grid max-w-2xl content-start gap-4" aria-labelledby="titulo-dados">
      <h2 id="titulo-dados" className="text-lg font-semibold">
        Dados da conta
      </h2>
      <p className="text-sm text-muted">Conta criada em {formatarData(usuario.dataCadastro)}.</p>
      {falha && <Falha mensagem={falha} />}
      <Confirmacao mensagem={salvo} />
      <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
        <Campo id="nome" rotulo="Nome" erro={erros.nome}>
          {(controle) => <input {...controle} type="text" autoComplete="name" className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nascimento" rotulo="Data de nascimento" erro={erros.nascimento}>
            {(controle) => <input {...controle} type="date" autoComplete="bday" max={diaAnterior(hoje())} className="control" value={nascimento} onChange={(e) => setNascimento(e.target.value)} />}
          </Campo>
          <Campo id="genero" rotulo="Gênero" erro={erros.genero}>
            {(controle) => (
              <select {...controle} className="control" value={genero} onChange={(e) => setGenero(e.target.value as Genero)}>
                <option value="">Escolha uma opção</option>
                {Object.entries(GENEROS).map(([chave, rotulo]) => (
                  <option key={chave} value={chave}>
                    {rotulo}
                  </option>
                ))}
              </select>
            )}
          </Campo>
        </div>
        <Campo id="email" rotulo="E-mail" erro={erros.email}>
          {(controle) => <input {...controle} type="email" autoComplete="username" className="control" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Campo>
        <button type="submit" className="btn-primary justify-self-start" disabled={enviando}>
          {enviando ? 'Salvando...' : 'Salvar dados'}
        </button>
      </form>
    </section>
  )
}

function AlterarSenha() {
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [feito, setFeito] = useState('')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'senha-atual' | 'nova-senha' | 'confirmacao'>(
    () => ({
      ...(!senhaAtual && { 'senha-atual': 'Informe a senha atual.' }),
      ...(!senhaValida(novaSenha) && { 'nova-senha': REGRA_DA_SENHA }),
      ...(confirmacao !== novaSenha && { confirmacao: 'A confirmação não é igual à nova senha.' }),
    }),
    async () => {
      setFeito('')
      await api.alterarSenha({ senhaAtual, novaSenha, confirmacao })
      setSenhaAtual('')
      setNovaSenha('')
      setConfirmacao('')
      setFeito('Senha alterada. Os outros aparelhos conectados foram desconectados.')
    },
  )

  return (
    <section className="panel grid max-w-2xl content-start gap-4" aria-labelledby="titulo-senha">
      <h2 id="titulo-senha" className="text-lg font-semibold">
        Alterar senha
      </h2>
      {falha && <Falha mensagem={falha} />}
      <Confirmacao mensagem={feito} />
      <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
        <CampoSenha id="senha-atual" rotulo="Senha atual" valor={senhaAtual} aoMudar={setSenhaAtual} erro={erros['senha-atual']} autoComplete="current-password" />
        <CampoSenha id="nova-senha" rotulo="Nova senha" valor={novaSenha} aoMudar={setNovaSenha} erro={erros['nova-senha']} dica={REGRA_DA_SENHA} autoComplete="new-password" />
        <CampoSenha id="confirmacao" rotulo="Repita a nova senha" valor={confirmacao} aoMudar={setConfirmacao} erro={erros.confirmacao} autoComplete="new-password" />
        <button type="submit" className="btn-primary justify-self-start" disabled={enviando}>
          {enviando ? 'Salvando...' : 'Alterar senha'}
        </button>
      </form>
    </section>
  )
}

export default function Perfil() {
  return (
    <>
      <Cabecalho titulo="Perfil" subtitulo="Seus dados de cadastro e a sua senha." />
      <DadosDaConta />
      <AlterarSenha />
    </>
  )
}
