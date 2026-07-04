interface Props {
  size?: number
  className?: string
}

/** ResearchDesk mark: an architect desk lamp beside a stack of books.
    Uses currentColor so it adapts to the active theme. */
export default function LogoMark({ size = 30, className }: Props): JSX.Element {
  return (
    <svg
      width={size}
      height={(size * 72) / 100}
      viewBox="0 0 100 72"
      fill="none"
      className={className}
      aria-label="ResearchDesk"
    >
      <g fill="currentColor">
        <rect x="14" y="59.5" width="72" height="3" rx="1.5" />
        <path d="M30 59c0-5 3.2-8 9-8s9 3 9 8z" />
        <rect x="36" y="49" width="6" height="6" rx="1" />
        <path d="M43 23.5 60 17q4.2 8-1.6 16H44q-4.4-5.6-1-9.5Z" />
      </g>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="39" y1="51" x2="31" y2="36" />
        <line x1="31" y1="36" x2="45.5" y2="29.5" />
      </g>
      <circle cx="31" cy="36" r="3.2" fill="rgb(var(--c-bg))" stroke="currentColor" strokeWidth="2.4" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <rect x="54" y="47" width="27" height="6.5" rx="2" />
        <rect x="56" y="53.5" width="27" height="6.5" rx="2" />
      </g>
      <path fill="currentColor" d="M71 53.5h5.5v7l-2.75-2.2L71 60.5z" />
    </svg>
  )
}
