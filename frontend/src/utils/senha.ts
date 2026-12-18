/** Regra da Fase 2, a mesma do backend (@SenhaValida): 6 a 128 caracteres, com letras e números. */
export const REGRA_DA_SENHA = 'Use de 6 a 128 caracteres, com letras e números.'

export function senhaValida(senha: string): boolean {
  return senha.length >= 6 && senha.length <= 128 && /\p{L}/u.test(senha) && /\d/u.test(senha)
}
