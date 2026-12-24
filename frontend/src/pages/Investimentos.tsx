import { useState } from 'react'
import Campo from '../components/Campo'
import CampoValor from '../components/CampoValor'
import FormularioDeRegistro from '../components/FormularioDeRegistro'
import Linha from '../components/Linha'
import PaginaDeRegistros, { type PropsDoFormulario } from '../components/PaginaDeRegistros'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { DadosInvestimento, Investimento, TipoInvestimento } from '../types'
import { escreverValor, formatarData, formatarMoeda, hoje, lerValor } from '../utils/format'

const TIPOS: Record<TipoInvestimento, string> = { CDB: 'CDB', TESOURO: 'Tesouro', POUPANCA: 'Poupança', FIIS: 'FIIs', ACOES: 'Ações' }

function Formulario({ item, aoSalvar, aoCancelar }: PropsDoFormulario<Investimento, DadosInvestimento>) {
  const [tipo, setTipo] = useState<TipoInvestimento | ''>(item?.tipo ?? '')
  const [nome, setNome] = useState(item?.nome ?? '')
  const [instituicao, setInstituicao] = useState(item?.instituicao ?? '')
  const [valor, setValor] = useState(item ? escreverValor(item.valor) : '')
  const [data, setData] = useState(item?.data ?? hoje())
  const [vencimento, setVencimento] = useState(item?.vencimento ?? '')

  const { erros, falha, enviando, aoEnviar } = useFormulario<'tipo' | 'nome' | 'instituicao' | 'valor' | 'data' | 'vencimento'>(
    () => ({
      ...(!tipo && { tipo: 'Escolha um tipo.' }),
      ...(nome.trim().length < 2 && { nome: 'Informe um nome com pelo menos 2 letras.' }),
      ...(instituicao.trim().length < 2 && { instituicao: 'Informe o banco ou a corretora.' }),
      ...(!lerValor(valor) && { valor: 'Informe um valor maior que zero, como 1234,56.' }),
      ...(!data && { data: 'Informe uma data válida.' }),
      ...(vencimento && data && vencimento < data && { vencimento: 'O vencimento não pode ser antes da data.' }),
    }),
    () =>
      aoSalvar({
        tipo: tipo as TipoInvestimento,
        nome: nome.trim(),
        instituicao: instituicao.trim(),
        valor: lerValor(valor)!,
        data,
        vencimento: vencimento || null,
      }),
  )

  return (
    <FormularioDeRegistro aoEnviar={aoEnviar} falha={falha} enviando={enviando} aoCancelar={aoCancelar} rotulo={item ? 'Salvar alterações' : 'Criar investimento'}>
      <Campo id="tipo" rotulo="Tipo" erro={erros.tipo}>
        {(controle) => (
          <select {...controle} className="control" value={tipo} onChange={(e) => setTipo(e.target.value as TipoInvestimento)}>
            <option value="">Escolha um tipo</option>
            {Object.entries(TIPOS).map(([chave, rotulo]) => (
              <option key={chave} value={chave}>
                {rotulo}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Campo id="nome" rotulo="Nome" erro={erros.nome}>
        {(controle) => <input {...controle} maxLength={100} className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
      </Campo>
      <Campo id="instituicao" rotulo="Banco ou corretora" erro={erros.instituicao}>
        {(controle) => <input {...controle} maxLength={100} className="control" value={instituicao} onChange={(e) => setInstituicao(e.target.value)} />}
      </Campo>
      <CampoValor rotulo="Valor (R$)" valor={valor} aoMudar={setValor} erro={erros.valor} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="data" rotulo="Data" erro={erros.data}>
          {(controle) => <input {...controle} type="date" className="control" value={data} onChange={(e) => setData(e.target.value)} />}
        </Campo>
        <Campo id="vencimento" rotulo="Vencimento" erro={erros.vencimento} opcional>
          {(controle) => <input {...controle} type="date" className="control" value={vencimento} onChange={(e) => setVencimento(e.target.value)} />}
        </Campo>
      </div>
    </FormularioDeRegistro>
  )
}

export default function Investimentos() {
  return (
    <PaginaDeRegistros<Investimento, DadosInvestimento>
      titulo="Investimentos"
      subtitulo="Onde o seu dinheiro está aplicado."
      listar={api.investimentos.listar}
      criar={api.investimentos.criar}
      salvar={api.investimentos.salvar}
      excluir={api.investimentos.excluir}
      textos={{
        novo: 'Novo investimento',
        editar: 'Editar investimento',
        criado: 'Investimento criado.',
        atualizado: 'Investimento atualizado.',
        excluido: 'Investimento excluído.',
        vazio: 'Nenhum investimento ainda.',
        carregando: 'Carregando investimentos...',
      }}
      nome={(i) => i.nome}
      busca={(i) => `${i.nome} ${TIPOS[i.tipo]} ${i.instituicao}`}
      linha={(i) => (
        <Linha
          titulo={i.nome}
          detalhe={`${TIPOS[i.tipo]} · ${i.instituicao} · ${formatarData(i.data)}${i.vencimento ? ` · vence em ${formatarData(i.vencimento)}` : ''}`}
          valor={formatarMoeda(i.valor)}
        />
      )}
      formulario={(props) => <Formulario {...props} />}
    />
  )
}
