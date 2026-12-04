interface Props<T extends string> {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
  ariaLabel: string
}

export function SegmentedControl<T extends string>({ options, value, onChange, ariaLabel }: Props<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex flex-wrap rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
      {options.map((o) => {
        const active = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
              active
                ? 'bg-white text-accent-700 shadow-sm ring-1 ring-accent-500/30 dark:bg-slate-900 dark:text-accent-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
