import { useCallback } from 'react'
import { useUsuario } from '../auth/context'
import { Carregando, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import { useDados } from '../hooks/useDados'
import { api } from '../services/api'
import { formatarData } from '../utils/format'

// Só consulta: a API atual exige a senha em qualquer gravação do cadastro e não confere a antiga.
export default function Perfil() {
  const { id } = useUsuario()
  const carregar = useCallback(() => api.usuario(id), [id])
  const { dados, erro, recarregar } = useDados(carregar)
  return (
    <>
      <Cabecalho titulo="Perfil" subtitulo="Seus dados de cadastro." />
      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando seus dados..." />}
      {dados && (
        <dl className="panel grid max-w-2xl gap-4 sm:grid-cols-2">
          {[
            ['Nome', dados.nome],
            ['E-mail', dados.email],
            ['CPF', dados.cpf],
            ['Telefone', dados.telefone || 'Não informado'],
            ['Conta criada em', formatarData(dados.dataCadastro)],
          ].map(([rotulo, valor]) => (
            <div key={rotulo} className="min-w-0">
              <dt className="text-sm text-muted">{rotulo}</dt>
              <dd className="wrap-anywhere">{valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}
