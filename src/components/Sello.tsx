// Sello circular de texto girando. Decorativo.
export default function Sello() {
  return (
    <div className="sello" aria-hidden="true">
      <svg className="sello__texto" viewBox="0 0 120 120">
        <defs>
          <path id="sello-circulo" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <text>
          <textPath href="#sello-circulo" textLength="284" lengthAdjust="spacing">
            CENTRO DE ESTÉTICA · NOVELDA ·{' '}
          </textPath>
        </text>
      </svg>
      <span className="sello__mv">MV</span>
    </div>
  )
}
