import { C, Art, Floating, OpenLock, SoftDisc, Star } from './kit.tsx'

/** Marche en relief du dessin de niveau. */
function Step({
  x,
  y,
  height,
  face,
  shadow,
}: {
  x: number
  y: number
  height: number
  face: string
  shadow: string
}) {
  return (
    <g>
      <rect x={x} y={y + 8} width="62" height={height} rx="12" fill={shadow} />
      <rect x={x} y={y} width="62" height={height} rx="12" fill={face} />
    </g>
  )
}

/**
 * Exercice de fin de niveau réussi (niveau terminé ou sauté par test) : trois
 * marches qui montent (les niveaux), le drapeau planté sur la marche
 * franchie, le cadenas du niveau suivant qui s'ouvre au-dessus.
 */
export function LevelUpArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 240" className={className} testId="level-up-art">
      <SoftDisc x={160} y={128} r={84} />
      <Step x={64} y={170} height={46} face={C.blue} shadow={C.blueDark} />
      <Step x={129} y={134} height={82} face={C.blue} shadow={C.blueDark} />
      <Step
        x={194}
        y={98}
        height={118}
        face="var(--yk-art-frame)"
        shadow="var(--yk-art-frame-shadow)"
      />
      {/* Coches blanches sur les marches franchies */}
      <path
        d="M84 190l7 7 13-14"
        fill="none"
        stroke={C.white}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M149 160l7 7 13-14"
        fill="none"
        stroke={C.white}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Drapeau planté sur la marche franchie */}
      <g className="art-pop">
        <path d="M160 134V70" stroke={C.frame} strokeWidth="6" strokeLinecap="round" />
        <path d="M163 70h40l-10 14 10 14h-40z" fill={C.yellowDark} transform="translate(0 4)" />
        <path d="M163 70h40l-10 14 10 14h-40z" fill={C.yellow} strokeLinejoin="round" />
      </g>
      <Floating delay={0.5}>
        <OpenLock x={222} y={14} />
      </Floating>
      <Star x={70} y={84} size={14} />
      <Star x={282} y={150} size={11} />
      <Star x={112} y={40} size={9} />
      <circle cx="40" cy="140" r="6" fill={C.blue} opacity="0.35" />
    </Art>
  )
}
