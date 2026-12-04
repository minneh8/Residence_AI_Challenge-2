import { STATUS_INFO, type StatusMateria } from '../../lib/materias'
import { TONES } from '../../lib/tones'

export function StatusChip({ status }: { status: StatusMateria }) {
  const info = STATUS_INFO[status]
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[info.tone].chip}`}>
      {info.label}
    </span>
  )
}
