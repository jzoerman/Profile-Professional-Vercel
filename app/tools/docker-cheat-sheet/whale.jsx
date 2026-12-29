// Pixel artwork from Docker-Cheat-Sheet.html.
function Cargo({ x, y, edge, base, light, shade }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="15" height="9" fill={edge} />
      <rect x="1" y="1" width="13" height="7" fill={base} />
      <path fill={light} d="M1 1h13v1H1z M3 3h1v4H3z M6 3h1v4H6z M9 3h1v4H9z M12 3h1v4h-1z" />
      <path fill={shade} d="M1 7h13v1H1z M2 3h1v4H2z M5 3h1v4H5z M8 3h1v4H8z M11 3h1v4h-1z" />
    </g>
  );
}

export default function Whale() {
  return (
    <svg className="whale" viewBox="0 0 156 52" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--cloud)" d="M6 21v-2h3v-2h5v-3h3v-2h7v2h3v3h4v2h3v2z M116 17v-2h4v-3h4V9h3V7h7v2h3v5h5v1h3v2z M37 10V8h4V6h6v2h3v2z" />
      <path fill="var(--bird)" d="M106 7h3v1h1v1h1V8h1V7h3v1h-2v1h-1v1h-1v1h-1v-1h-1V9h-1V8h-2z M98 12h2v1h1v1h1v-1h1v-1h2v1h-1v1h-1v1h-3v-1h-1v-1h-1z M140 4h2v1h1v1h1V5h1V4h2v1h-1v1h-1v1h-3V6h-1V5h-1z" />
      <path fill="var(--sea)" d="M1 38h9v1h-9z M13 38h43v1h-43z M105 38h22v1h-22z M130 38h17v1h-17z M149 38h5v1h-5z M8 40h21v2h-21z M34 40h105v2h-105z M15 42h21v1h-21z M39 42h83v1h-83z M127 42h4v1h-4z M134 42h12v1h-12z M28 44h69v1h-69z M100 44h24v1h-24z M20 46h6v1h-6z M36 46h19v1h-19z M57 46h51v1h-51z M111 46h24v1h-24z M44 48h56v1h-56z M103 48h12v1h-12z M60 50h10v1h-10z M74 50h20v1h-20z" />
      <path fill="#62c7fa" d="M16 39h9v1h-9z M30 41h16v1h-16z M41 43h9v1h-9z M44 46h4v1h-4z M53 46h16v1h-16z M75 46h30v1h-30z M68 48h11v1h-11z M85 48h10v1h-10z M115 41h11v1h-11z M127 40h10v1h-10z M130 44h6v1h-6z" />
      <Cargo x="51" y="17" edge="#0b4288" base="#0874e9" light="#309aff" shade="#0057bb" />
      <Cargo x="66" y="17" edge="#066276" base="#13babb" light="#69e1d2" shade="#05959a" />
      <Cargo x="81" y="17" edge="#0b4288" base="#5bb8ff" light="#a7e4ff" shade="#2189e1" />
      <Cargo x="96" y="17" edge="#0b4288" base="#0874e9" light="#309aff" shade="#0057bb" />
      <Cargo x="66" y="8" edge="#0b4288" base="#5bb8ff" light="#a7e4ff" shade="#2189e1" />
      <Cargo x="81" y="8" edge="#a5511a" base="#ff9632" light="#ffcb6c" shade="#df6a22" />
      <path fill="#0b4288" d="M49 24H115v2h2v8h-2v4h-3v3h-5v2h-6v2H69v-1h-6v-2h-5v-2h-5v-2h-4v-2h-4v-2h-4v-2h-3v-2h-5v-2h-3v-2h-2v-3h-1v-3h5v1h4v2h2v-3h2v-2h3v-1h4v4h-1v3h-2v3h-2v2h2v1h5z" />
      <path fill="#0874e9" d="M50 25h64v2h1v6h-2v4h-3v2h-4v2h-6v2H69v-1h-6v-2h-5v-2h-5v-2h-4v-2h-4v-2h-4v-2h-2v-1h-5v-2h-3v-2h-2v-3h3v1h4v2h3v-4h2v-1h3v-1h1v3h-1v2h-2v2h-2v4h3v1h7z" />
      <path fill="#309aff" d="M50 25h64v2H53v4h-3z M29 22h3v1h3v1h-5z M39 22h2v-2h3v1h-2v2h-2v2h-1z" />
      <path fill="#0057bb" d="M46 32h8v2h6v2h7v2h14v3h9v2H69v-1h-6v-2h-5v-2h-5v-2h-4v-2h-3z" />
      <path fill="#d9f5ff" d="M69 42h13v-1h9v-2h8v-2h5v1h8v1h-2v1h-4v2h-6v1H69z" />
      <path fill="#0b4288" d="M100 35h2v1h2v1h7v-1h3v-2h2v3h-3v1h-3v1h-6v-1h-2v-1h-2z" />
      <path fill="#072d5c" d="M101 29h4v5h-4v-1h-1v-3h1z" />
      <path fill="#fff" d="M101 29h2v2h-2z" />
      <path fill="#ffb28c" d="M97 34h3v1h-3z" />
      <path fill="#0b4288" d="M76 35h2v1h6v-1h2v3h-2v2h-4v1h-4v-1h-3v-2h3z" />
      <path fill="#309aff" d="M77 35h2v1h5v1h-2v1h-3v1h-4v-1h2z" />
      <path fill="#87caff" d="M91 28h4v1h-4z M89 28h1v1h-1z M56 26h7v1h-7z M66 26h2v1h-2z" />
      <path fill="#62c7fa" d="M115 39v-3h3v-3h2v-3h3v3h-2v3h-1v1h3v-1h3v2h-3v1z M30 38h3v-1h4v-2h-3v-2h-2v2h1v1h-3z M125 27h2v2h-2z M120 25h1v1h-1z M129 33h2v2h-2z M24 31h2v2h-2z M28 35h1v1h-1z M117 21h1v1h-1z M41 35h1v1h-1z" />
    </svg>
  );
}
