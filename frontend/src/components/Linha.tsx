export default function Linha({ titulo, detalhe, valor, cor = 'text-fg' }: { titulo: string; detalhe: string; valor: string; cor?: string }) {
  return (
    <>
      <span className="min-w-0 flex-1 basis-40">
        <span className="block text-sm font-medium">{titulo}</span>
        <span className="block text-sm text-muted">{detalhe}</span>
      </span>
      <span className={`text-sm font-semibold ${cor}`}>{valor}</span>
    </>
  )
}
