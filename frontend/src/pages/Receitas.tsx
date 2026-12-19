import { useState } from 'react'
import Campo from '../components/Campo'
import CampoValor from '../components/CampoValor'
import FormularioDeRegistro from '../components/FormularioDeRegistro'
import Linha from '../components/Linha'
import PaginaDeRegistros, { type PropsDoFormulario } from '../components/PaginaDeRegistros'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { DadosReceita, Receita } from '../types'
import { escreverValor, formatarData, formatarMoeda, hoje, lerValor } from '../utils/format'

function Formulario({ item, aoSalvar, aoCancelar }: PropsDoFormulario<Receita, DadosReceita>) {
  const [descricao, setDescricao] = useState(item?.descricao ?? '')
  const [valor, setValor] = useState(item ? escreverValor(item.valor) : '')
  const [data, setData] = useState(item?.data ?? hoje())

  const { erros, falha, enviando, aoEnviar } = useFormulario<'descricao' | 'valor' | 'data'>(
    () => ({
      ...(descricao.trim().length < 2 && { descricao: 'Informe uma descrição com pelo menos 2 letras.' }),
      ...(!lerValor(valor) && { valor: 'Informe um valor maior que zero, como 1234,56.' }),
      ...(!data && { data: 'Informe uma data válida.' }),
    }),
    () => aoSalvar({ descricao: descricao.trim(), valor: lerValor(valor)!, data }),
  )

  return (
    <FormularioDeRegistro aoEnviar={aoEnviar} falha={falha} enviando={enviando} aoCancelar={aoCancelar} rotulo={item ? 'Salvar alterações' : 'Criar receita'}>
      <Campo id="descricao" rotulo="Descrição" erro={erros.descricao}>
        {(controle) => <input {...controle} maxLength={150} className="control" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoValor rotulo="Valor (R$)" valor={valor} aoMudar={setValor} erro={erros.valor} />
        <Campo id="data" rotulo="Data" erro={erros.data}>
          {(controle) => <input {...controle} type="date" className="control" value={data} onChange={(e) => setData(e.target.value)} />}
        </Campo>
      </div>
    </FormularioDeRegistro>
  )
}

export default function Receitas() {
  return (
    <PaginaDeRegistros<Receita, DadosReceita>
      titulo="Receitas"
      subtitulo="O que você recebeu, da mais recente para a mais antiga."
      listar={api.receitas.listar}
      criar={api.receitas.criar}
      salvar={api.receitas.salvar}
      excluir={api.receitas.excluir}
      textos={{
        novo: 'Nova receita',
        editar: 'Editar receita',
        criado: 'Receita criada.',
        atualizado: 'Receita atualizada.',
        excluido: 'Receita excluída.',
        vazio: 'Nenhuma receita ainda.',
        carregando: 'Carregando receitas...',
      }}
      nome={(r) => r.descricao}
      busca={(r) => r.descricao}
      linha={(r) => <Linha titulo={r.descricao} detalhe={formatarData(r.data)} valor={`+ ${formatarMoeda(r.valor)}`} cor="text-positive" />}
      formulario={(props) => <Formulario {...props} />}
    />
  )
}
