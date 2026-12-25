const paths = {
  copy: <><rect x="8" y="8" width="12" height="12" /><path d="M16 8V4H4v12h4" /></>,
  check: <path className="icon__draw" pathLength="1" d="M4 12.5l5.5 5.5L20 6.5" />,
  share: <path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9" />,
  open: <path d="M8 5h11v11M19 5L5 19" />,
  qr: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" /><path d="M14 14h3v3M20 14v6h-6" /></>,
  trash: <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7" />,
  lock: <><rect x="4" y="11" width="16" height="10" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
  paste: <path d="M9 4H5v17h14V4h-4M9 2h6v4H9z" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
  download: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  alert: <path d="M12 3L2 21h20zM12 10v5M12 18v.01" />,
  strip: <path d="M3 8h10l-3 8H3zM17 8h4v8h-7z" />,
  tag: <><path d="M8 5h13v14H8l-5-7z" /><path d="M9 12v.01" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" /></>,
}

export function Icon({ name, size = 18 }) {
  return (
    <svg
      className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

/** Open scissors. The arms are separate so a press on the button can close them. */
export function SnipIcon() {
  return (
    <svg className="icon snip-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <g className="snip-icon__a"><circle cx="5.5" cy="17.5" r="2.8" /><path d="M7.8 15.9L22 6.5" /></g>
      <g className="snip-icon__b"><circle cx="5.5" cy="6.5" r="2.8" /><path d="M7.8 8.1L22 17.5" /></g>
    </svg>
  )
}

/** A strip cut in two, with the offcut dropping away. */
export function Logo() {
  return (
    <span className="logo">
      <svg width="38" height="24" viewBox="0 0 38 24" aria-hidden="true">
        <path className="logo__keep" d="M0 4h23l-5 13H0z" />
        <path className="logo__off" d="M26 7h12v13H21z" />
      </svg>
      Sniplink
    </span>
  )
}
