export default function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-bold ${grande ? 'text-3xl' : 'text-xl'}`}>
      <svg viewBox="6 6 21 21" className={`fill-accent ${grande ? 'size-7' : 'size-5'}`} aria-hidden="true">
        <path d="M9 7h17l-3 5H12zm2 7h11l-3 5h-5l-4 7H7z" />
      </svg>
      Furlan
    </span>
  )
}
