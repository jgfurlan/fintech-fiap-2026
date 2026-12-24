import { useCallback, useState } from 'react'
import { Carregando, Falha } from '../components/Aviso'
import Campo from '../components/Campo'
import CampoValor from '../components/CampoValor'
import FormularioDeRegistro from '../components/FormularioDeRegistro'
import Linha from '../components/Linha'
import PaginaDeRegistros, { type PropsDoFormulario } from '../components/PaginaDeRegistros'
import { useDados } from '../hooks/useDados'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { DadosGasto, Gasto } from '../types'
import { agora, escreverValor, formatarDataHora, formatarMoeda, lerValor } from '../utils/format'

function Formulario({ item, aoSalvar, aoCancelar }: PropsDoFormulario<Gasto, DadosGasto>) {
  const carregar = useCallback(() => api.categorias(), [])
  const { dados: categorias, erro, recarregar } = useDados(carregar)
  const [categoriaId, setCategoriaId] = useState(item ? String(item.categoriaId) : '')
  const [descricao, setDescricao] = useState(item?.descricao ?? '')
  const [valor, setValor] = useState(item ? escreverValor(item.valor) : '')
  const [dataHora, setDataHora] = useState(item?.dataHora.slice(0, 16) ?? agora())

  const { erros, falha, enviando, aoEnviar } = useFormulario<'categoria' | 'valor' | 'data-hora'>(
    () => ({
      ...(!categoriaId && { categoria: 'Escolha uma categoria.' }),
      ...(!lerValor(valor) && { valor: 'Informe um valor maior que zero, como 1234,56.' }),
      ...(!dataHora && { 'data-hora': 'Informe a data e a hora.' }),
    }),
    () => aoSalvar({ categoriaId: Number(categoriaId), descricao: descricao.trim(), valor: lerValor(valor)!, dataHora }),
  )

  // O formulário só aparece com as categorias: sem elas o campo mostraria a escolha vazia.
  if (!categorias) return erro ? <Falha mensagem={erro} aoTentar={recarregar} /> : <Carregando texto="Carregando categorias..." />

  return (
    <FormularioDeRegistro aoEnviar={aoEnviar} falha={falha} enviando={enviando} aoCancelar={aoCancelar} rotulo={item ? 'Salvar alterações' : 'Criar gasto'}>
      <Campo id="categoria" rotulo="Categoria" erro={erros.categoria}>
        {(controle) => (
          <select {...controle} className="control" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">Escolha uma categoria</option>
            {categorias
              .filter((c) => c.tipo !== 'RECEITA')
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
          </select>
        )}
      </Campo>
      <Campo id="descricao" rotulo="Descrição" opcional>
        {(controle) => <input {...controle} maxLength={150} className="control" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoValor rotulo="Valor (R$)" valor={valor} aoMudar={setValor} erro={erros.valor} />
        <Campo id="data-hora" rotulo="Data e hora" erro={erros['data-hora']}>
          {(controle) => <input {...controle} type="datetime-local" className="control" value={dataHora} onChange={(e) => setDataHora(e.target.value)} />}
        </Campo>
      </div>
    </FormularioDeRegistro>
  )
}

const nomeDoGasto = (g: Gasto) => g.descricao ?? g.categoriaNome

export default function Gastos() {
  return (
    <PaginaDeRegistros<Gasto, DadosGasto>
      titulo="Gastos"
      subtitulo="O que você gastou, do mais recente para o mais antigo."
      listar={api.gastos.listar}
      criar={api.gastos.criar}
      salvar={api.gastos.salvar}
      excluir={api.gastos.excluir}
      textos={{
        novo: 'Novo gasto',
        editar: 'Editar gasto',
        criado: 'Gasto criado.',
        atualizado: 'Gasto atualizado.',
        excluido: 'Gasto excluído.',
        vazio: 'Nenhum gasto ainda.',
        carregando: 'Carregando gastos...',
      }}
      nome={nomeDoGasto}
      busca={(g) => `${nomeDoGasto(g)} ${g.categoriaNome}`}
      linha={(g) => (
        <Linha titulo={nomeDoGasto(g)} detalhe={`${g.categoriaNome} · ${formatarDataHora(g.dataHora)}`} valor={`- ${formatarMoeda(g.valor)}`} cor="text-negative" />
      )}
      formulario={(props) => <Formulario {...props} />}
    />
  )
}
