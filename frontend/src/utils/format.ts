const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarMoeda = (valor: number) => moeda.format(valor)

export function formatarData(iso: string) {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

// toISOString() daria a data em UTC: depois das 21h em São Paulo, já o dia seguinte.
export function hoje() {
  const agora = new Date()
  const doisDigitos = (n: number) => String(n).padStart(2, '0')
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
}

/** Lê um valor digitado em pt-BR ("1.234,56", "1234,5" ou "1234.56"); null se não for um valor. */
export function lerValor(texto: string): number | null {
  const agrupado = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(texto)
  const normalizado = (agrupado ? texto.replaceAll('.', '') : texto).replace(',', '.')
  // As colunas de dinheiro têm 10 dígitos antes da vírgula.
  return /^\d{1,10}(\.\d{1,2})?$/.test(normalizado) ? Number(normalizado) : null
}

export const escreverValor = (valor: number) => valor.toFixed(2).replace('.', ',')

export const soValor = (texto: string) => /^[\d.,]*$/.test(texto)

export const SO_NUMEROS = 'Use só números, como 1234,56.'

/** Letra digitada não entra. Um texto colado fica no campo, com erro: descartá-lo ou limpá-lo
 * deixaria salvar um montante que a pessoa não informou. */
export function recusarTecla(evento: { key: string; ctrlKey: boolean; metaKey: boolean; preventDefault: () => void }) {
  if (evento.key.length === 1 && !evento.ctrlKey && !evento.metaKey && !soValor(evento.key)) evento.preventDefault()
}
