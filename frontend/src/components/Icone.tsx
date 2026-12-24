const CAMINHOS = {
  inicio: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  alvo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  categorias: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',
  perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
  sair: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  menu: 'M4 6h16M4 12h16M4 18h16',
  fechar: 'M6 6l12 12M18 6 6 18',
  mais: 'M12 5v14M5 12h14',
  editar: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  excluir: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  olhoFechado: 'M3 3l18 18M10 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.8M6.5 6.6A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2',
  email: 'M3 5h18v14H3zM3 7l9 6 9-6',
  alerta: 'M12 3 2 21h20zM12 10v5M12 18h.01',
  certo: 'M5 12l5 5 9-10',
  escudo: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
  grafico: 'M4 4v16h16M7 15l4-5 3 3 5-6',
  carteira: 'M3 7h15v-3H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16V7M17 13.500h.01',
  entrada: 'M7 17 17 7M9 7h8v8',
  saida: 'M7 7l10 10M17 9v8H9',
  tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',
  'shopping-cart': 'M3 4h2l2.5 11h10l2.5-8H6M9 20h.01M17 20h.01',
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  car: 'M3 16v-4l2-1 3-5h8l3 5 2 1v4h-2M3 16h2M9 16h6M7 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14c2 3 6 3 8 0M9 9h.01M15 9h.01',
  briefcase: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  'dollar-sign': 'M12 2v20M17 5H10a3.5 3.5 0 0 0 0 7h4a3.5 3.5 0 0 1 0 7H6',
} as const

export type NomeIcone = keyof typeof CAMINHOS

export default function Icone({ nome, className = 'size-5' }: { nome: NomeIcone; className?: string }) {
  return (
    <svg
      data-icone={nome}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  )
}
