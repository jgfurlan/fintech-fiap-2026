const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarMoeda = (valor: number) => moeda.format(valor)

export function formatarData(iso: string) {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

/** "2026-03-09T18:45:00" vira "09/03/2026 às 18:45". */
export function formatarDataHora(iso: string) {
  return `${formatarData(iso.slice(0, 10))} às ${iso.slice(11, 16)}`
}

// Sempre o relógio de São Paulo, qualquer que seja o fuso do navegador: é o do painel e da API.
const partesEmSaoPaulo = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function agoraEmSaoPaulo() {
  const partes = Object.fromEntries(partesEmSaoPaulo.formatToParts(new Date()).map((p) => [p.type, p.value]))
  return { data: `${partes.year}-${partes.month}-${partes.day}`, hora: `${partes.hour}:${partes.minute}` }
}

export function hoje() {
  return agoraEmSaoPaulo().data
}

export function agora() {
  const { data, hora } = agoraEmSaoPaulo()
  return `${data}T${hora}`
}

/** O dia anterior a `data` (AAAA-MM-DD), a última data que um campo "antes de hoje" aceita. */
export function diaAnterior(data: string) {
  const dia = new Date(`${data}T00:00:00Z`)
  dia.setUTCDate(dia.getUTCDate() - 1)
  return dia.toISOString().slice(0, 10)
}

/** Lê um valor digitado em pt-BR ("1.234,56", "1234,5" ou "1234.56"); null se não for um valor. */
export function lerValor(texto: string): number | null {
  const agrupado = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(texto)
  const normalizado = (agrupado ? texto.replaceAll('.', '') : texto).replace(',', '.')
  // As colunas de dinheiro são NUMBER(15,2): 13 dígitos antes da vírgula.
  return /^\d{1,13}(\.\d{1,2})?$/.test(normalizado) ? Number(normalizado) : null
}

export const escreverValor = (valor: number) => valor.toFixed(2).replace('.', ',')

// O campo não filtra o que entra: tirar um sinal ou uma letra mudaria o montante. O texto fica
// como foi digitado ou colado, com erro, até a pessoa corrigir.
export const soValor = (texto: string) => /^[\d.,]*$/.test(texto)

export const SO_NUMEROS = 'Use só números, como 1234,56.'
