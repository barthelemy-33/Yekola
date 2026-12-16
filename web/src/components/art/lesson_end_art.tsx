import { C, Art, Bulb, CheckBadge, Flame, Floating, SoftDisc, Star } from './kit.tsx'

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
 * sa coche et ses deux rubans bleus, des rayons jaunes, notre flamme de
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
      <SoftDisc x={160} y={112} r={76} />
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
        <Flame x={234} y={14} scale={2.6} />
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

/**
 * QCM raté, encourageant (jamais de rouge) : la fiche de la leçon avec déjà
 * une bonne réponse en vert, un gros rond bleu « on recommence » et une
 * ampoule (une idée pour la prochaine fois).
 */
export function LessonRetryArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 240" className={className} testId="retry-art">
      <SoftDisc x={160} y={120} r={82} />
      {/* Fiche de la leçon */}
      <g transform="rotate(-6 160 126)">
        <rect x="96" y="58" width="128" height="148" rx="18" fill={C.line} />
        <rect
          x="96"
          y="50"
          width="128"
          height="148"
          rx="18"
          fill={C.white}
          stroke={C.line}
          strokeWidth="3"
        />
        <rect x="114" y="70" width="70" height="10" rx="5" fill={C.night} />
        <rect x="114" y="90" width="92" height="7" rx="3.5" fill={C.line} />
        <rect x="114" y="104" width="78" height="7" rx="3.5" fill={C.line} />
        <rect
          x="112"
          y="124"
          width="96"
          height="22"
          rx="8"
          fill={C.greenLight}
          stroke={C.green}
          strokeWidth="2.5"
        />
        <rect x="122" y="132" width="50" height="6" rx="3" fill={C.green} />
        <rect
          x="112"
          y="154"
          width="96"
          height="22"
          rx="8"
          fill={C.white}
          stroke={C.line}
          strokeWidth="2.5"
        />
        <rect x="122" y="162" width="40" height="6" rx="3" fill={C.line} />
      </g>
      {/* On recommence : flèche qui tourne dans un rond bleu en relief */}
      <g className="art-pop">
        <circle cx="226" cy="176" r="36" fill={C.blueDark} />
        <circle cx="226" cy="170" r="36" fill={C.blue} />
        <path
          d="M244 170a18 18 0 1 1-5.3-12.7"
          fill="none"
          stroke={C.white}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M229.7 157.3H238.7V148.3"
          fill="none"
          stroke={C.white}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <Floating delay={0.3}>
        <Bulb x={78} y={70} />
      </Floating>
      <Star x={262} y={56} size={11} />
      <Star x={58} y={190} size={9} />
      <circle cx="270" cy="110" r="5" fill={C.blue} opacity="0.35" />
    </Art>
  )
}
