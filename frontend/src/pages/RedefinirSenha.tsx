import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSessao } from '../auth/context'
import { Confirmacao, Falha } from '../components/Aviso'
import CampoSenha from '../components/CampoSenha'
import TelaPublica from '../components/TelaPublica'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import { REGRA_DA_SENHA, senhaValida } from '../utils/senha'

export default function RedefinirSenha() {
  const [params] = useSearchParams()
  const { definirUsuario } = useSessao()
  const token = params.get('token') ?? ''
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [feito, setFeito] = useState(false)

  const { erros, falha, enviando, aoEnviar } = useFormulario<'novaSenha' | 'confirmacao'>(
    () => ({
      ...(!senhaValida(novaSenha) && { novaSenha: REGRA_DA_SENHA }),
      ...(confirmacao !== novaSenha && { confirmacao: 'A confirmação não é igual à nova senha.' }),
    }),
    async () => {
      await api.redefinirSenha({ token, novaSenha, confirmacao })
      // O servidor encerra a sessão do navegador ao redefinir; a tela não pode seguir mostrando a conta antiga.
      definirUsuario(null)
      setFeito(true)
    },
  )

  return (
    <TelaPublica titulo="Criar nova senha">
      {!token && <Falha mensagem="O link está incompleto. Gere um novo em “Esqueci minha senha”." />}
      {falha && <Falha mensagem={falha} />}
      <Confirmacao mensagem={feito ? 'Senha alterada. Entre com a nova senha.' : ''} />
      {!feito && token && (
        <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
          <CampoSenha id="nova-senha" rotulo="Nova senha" valor={novaSenha} aoMudar={setNovaSenha} erro={erros.novaSenha} dica={REGRA_DA_SENHA} autoComplete="new-password" />
          <CampoSenha id="confirmacao" rotulo="Repita a nova senha" valor={confirmacao} aoMudar={setConfirmacao} erro={erros.confirmacao} autoComplete="new-password" />
          <button type="submit" className="btn-primary" disabled={enviando}>
            {enviando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      )}
      <p className="text-sm">
        <Link to={feito ? '/login' : '/esqueci-senha'} className="link">
          {feito ? 'Ir para entrar' : 'Gerar um novo link'}
        </Link>
      </p>
    </TelaPublica>
  )
}
