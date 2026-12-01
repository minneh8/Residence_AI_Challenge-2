/** Logo provisório: uma coruja minimalista (glaux = coruja, em grego). */
export function GlauxLogo({ className = '' }: { className?: string }) {
  return (
    <div
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white shadow-sm dark:bg-blue-500 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 5l3 2.5M19 5l-3 2.5" strokeLinecap="round" />
        <circle cx="8.5" cy="11" r="3" />
        <circle cx="15.5" cy="11" r="3" />
        <circle cx="8.5" cy="11" r="0.9" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="11" r="0.9" fill="currentColor" stroke="none" />
        <path d="M11 15.5l1 1.5 1-1.5" strokeLinejoin="round" />
        <path d="M6 15c.5 3 3 5 6 5s5.5-2 6-5" strokeLinecap="round" />
      </svg>
    </div>
  )
}
