import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Confirmacao, Falha } from '../components/Aviso'
import Campo from '../components/Campo'
import TelaPublica from '../components/TelaPublica'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'

export default function EsqueciSenha() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)

  const { erros, falha, enviando, aoEnviar } = useFormulario<'email'>(
    () => (/^\S+@\S+\.\S+$/.test(email) ? {} : { email: 'Informe um e-mail válido, como nome@exemplo.com.' }),
    async () => {
      await api.relembrarSenha(email.trim())
      setEnviado(true)
    },
  )

  return (
    <TelaPublica titulo="Esqueci minha senha">
      {falha && <Falha mensagem={falha} />}
      <Confirmacao
        mensagem={enviado ? 'Se esse e-mail tiver cadastro, o link para criar uma nova senha foi gerado e vale por 30 minutos.' : ''}
      />
      <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
        <Campo id="email" rotulo="E-mail" erro={erros.email}>
          {(controle) => <input {...controle} type="email" autoComplete="username" className="control" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Campo>
        <button type="submit" className="btn-primary" disabled={enviando}>
          {enviando ? 'Enviando...' : 'Gerar link'}
        </button>
      </form>
      <p className="text-sm">
        <Link to="/login" className="link">
          Voltar para entrar
        </Link>
      </p>
    </TelaPublica>
  )
}
