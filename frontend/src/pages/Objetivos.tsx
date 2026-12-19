import { useState } from 'react'
import Campo from '../components/Campo'
import CampoValor from '../components/CampoValor'
import FormularioDeRegistro from '../components/FormularioDeRegistro'
import Linha from '../components/Linha'
import PaginaDeRegistros, { type PropsDoFormulario } from '../components/PaginaDeRegistros'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { DadosObjetivo, Objetivo } from '../types'
import { escreverValor, formatarData, formatarMoeda, lerValor } from '../utils/format'

function Formulario({ item, aoSalvar, aoCancelar }: PropsDoFormulario<Objetivo, DadosObjetivo>) {
  const [nome, setNome] = useState(item?.nome ?? '')
  const [descricao, setDescricao] = useState(item?.descricao ?? '')
  const [valor, setValor] = useState(item ? escreverValor(item.valorNecessario) : '')
  const [dataAlvo, setDataAlvo] = useState(item?.dataAlvo ?? '')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'nome' | 'valor' | 'data-alvo'>(
    () => ({
      ...(nome.trim().length < 2 && { nome: 'Informe um nome com pelo menos 2 letras.' }),
      ...(!lerValor(valor) && { valor: 'Informe um valor maior que zero, como 1234,56.' }),
      ...(!dataAlvo && { 'data-alvo': 'Informe a data alvo.' }),
    }),
    () => aoSalvar({ nome: nome.trim(), descricao: descricao.trim(), valorNecessario: lerValor(valor)!, dataAlvo }),
  )

  return (
    <FormularioDeRegistro aoEnviar={aoEnviar} falha={falha} enviando={enviando} aoCancelar={aoCancelar} rotulo={item ? 'Salvar alterações' : 'Criar objetivo'}>
      <Campo id="nome" rotulo="Nome" erro={erros.nome}>
        {(controle) => <input {...controle} maxLength={100} className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
      </Campo>
      <Campo id="descricao" rotulo="Descrição" opcional>
        {(controle) => <input {...controle} maxLength={255} className="control" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoValor rotulo="Valor necessário (R$)" valor={valor} aoMudar={setValor} erro={erros.valor} />
        <Campo id="data-alvo" rotulo="Data alvo" erro={erros['data-alvo']}>
          {(controle) => <input {...controle} type="date" className="control" value={dataAlvo} onChange={(e) => setDataAlvo(e.target.value)} />}
        </Campo>
      </div>
    </FormularioDeRegistro>
  )
}

export default function Objetivos() {
  return (
    <PaginaDeRegistros<Objetivo, DadosObjetivo>
      titulo="Objetivos"
      subtitulo="O que você quer conquistar, do prazo mais próximo ao mais distante."
      listar={api.objetivos.listar}
      criar={api.objetivos.criar}
      salvar={api.objetivos.salvar}
      excluir={api.objetivos.excluir}
      textos={{
        novo: 'Novo objetivo',
        editar: 'Editar objetivo',
        criado: 'Objetivo criado.',
        atualizado: 'Objetivo atualizado.',
        excluido: 'Objetivo excluído.',
        vazio: 'Nenhum objetivo ainda.',
        carregando: 'Carregando objetivos...',
      }}
      nome={(o) => o.nome}
      busca={(o) => `${o.nome} ${o.descricao ?? ''}`}
      linha={(o) => (
        <Linha titulo={o.nome} detalhe={`${o.descricao ? `${o.descricao} · ` : ''}até ${formatarData(o.dataAlvo)}`} valor={formatarMoeda(o.valorNecessario)} />
      )}
      formulario={(props) => <Formulario {...props} />}
    />
  )
}
