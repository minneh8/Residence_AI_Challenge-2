interface Props {
  nome: string
  url?: string
  size?: 'sm' | 'lg'
}

const iniciais = (nome: string) => {
  const partes = nome.trim().split(/\s+/)
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase()
}

/** Avatar redondo: foto, se houver, ou as iniciais sobre o degradê do Glaux. */
export function Avatar({ nome, url, size = 'sm' }: Props) {
  const dims = size === 'lg' ? 'h-16 w-16 text-xl' : 'h-10 w-10 text-sm'
  return url ? (
    <img src={url} alt="" className={`${dims} shrink-0 rounded-full object-cover ring-2 ring-white dark:ring-slate-700`} />
  ) : (
    <span
      aria-hidden="true"
      className={`${dims} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-teal-500 font-semibold text-white shadow-sm ring-2 ring-white dark:ring-slate-700`}
    >
      {iniciais(nome)}
    </span>
  )
}
