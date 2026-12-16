import { C, Art, CheckBadge, Floating, Spark, Star } from './kit.tsx'

/** Petit morceau de confetti (pilule tournée), à nous. */
function Bit({ x, y, rotate, color }: { x: number; y: number; rotate: number; color: string }) {
  return (
    <rect
      x={x}
      y={y}
      width="18"
      height="8"
      rx="4"
      fill={color}
      transform={`rotate(${rotate} ${x + 9} ${y + 4})`}
    />
  )
}

/**
 * Fin de leçon réussie (docs/design.md, section 14) : une médaille verte avec
 * sa coche et ses deux rubans bleus, des rayons jaunes, notre étincelle de
 * série, des étoiles et quelques confettis.
 */
export function LessonVictoryArt({ className }: { className?: string }) {
  const rays = []
  for (let index = 0; index < 12; index++) {
    const angle = (Math.PI / 6) * index + Math.PI / 12
    let inner = 84
    let outer = 100
    if (index % 2 === 1) {
      inner = 88
      outer = 96
    }
    rays.push(
      <line
        key={index}
        x1={(160 + inner * Math.cos(angle)).toFixed(1)}
        y1={(112 + inner * Math.sin(angle)).toFixed(1)}
        x2={(160 + outer * Math.cos(angle)).toFixed(1)}
        y2={(112 + outer * Math.sin(angle)).toFixed(1)}
        stroke={C.yellow}
        strokeWidth="7"
        strokeLinecap="round"
      />
    )
  }
  return (
    <Art viewBox="0 0 320 240" className={className} testId="victory-art">
      {/* Fond doux qui suit le thème */}
      <circle cx="160" cy="112" r="76" fill="var(--yk-surface-2)" />
      <g className="art-spin">{rays}</g>

      {/* Rubans de la médaille */}
      <path d="M128 150l-14 62 22-10 14 20 12-58z" fill={C.blueDark} />
      <path d="M192 150l14 62-22-10-14 20-12-58z" fill={C.blueDark} />
      <path d="M128 146l-14 60 22-10 14 20 12-58z" fill={C.blue} />
      <path d="M192 146l14 60-22-10-14 20-12-58z" fill={C.blue} />

      {/* Médaille : coche dans un rond vert en relief */}
      <g className="art-pop">
        <circle cx="160" cy="112" r="60" fill={C.white} />
        <CheckBadge x={160} y={108} r={50} />
      </g>

      <Floating delay={0.4}>
        <Spark x={236} y={26} scale={3} />
      </Floating>
      <Floating delay={1.2}>
        <Star x={64} y={58} size={15} />
      </Floating>
      <Star x={266} y={170} size={11} />
      <Star x={48} y={168} size={9} />
      <Bit x={92} y={22} rotate={-30} color={C.blue} />
      <Bit x={206} y={14} rotate={25} color={C.green} />
      <Bit x={26} y={112} rotate={60} color={C.yellow} />
      <Bit x={282} y={104} rotate={-50} color={C.css} />
      <Bit x={252} y={214} rotate={15} color={C.yellow} />
      <Bit x={58} y={214} rotate={-20} color={C.blue} />
    </Art>
  )
}
