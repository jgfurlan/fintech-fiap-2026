import Icone from './Icone'

export function Falha({ mensagem, aoTentar }: { mensagem: string; aoTentar?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-negative p-4">
      <Icone nome="alerta" className="size-5 text-negative" />
      <p className="min-w-0 flex-1 basis-48 wrap-anywhere">{mensagem}</p>
      {aoTentar && (
        <button type="button" className="btn-secondary" onClick={aoTentar}>
          Tentar de novo
        </button>
      )}
    </div>
  )
}

export function Carregando({ texto }: { texto: string }) {
  return (
    <p role="status" className="py-10 text-center text-muted">
      {texto}
    </p>
  )
}

/** A região fica sempre no DOM: leitores de tela só anunciam o que muda dentro dela. */
export function Confirmacao({ mensagem }: { mensagem: string }) {
  return (
    <div role="status" aria-live="polite" className={mensagem ? undefined : 'absolute'}>
      {mensagem && (
        <p className="flex items-center gap-3 rounded-xl border border-positive p-4">
          <Icone nome="certo" className="size-5 text-positive" />
          {mensagem}
        </p>
      )}
    </div>
  )
}
