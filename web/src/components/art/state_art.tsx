import { C, Art, Floating, NoWifi, SoftDisc, Star, Window } from './kit.tsx'

/**
 * Dessins des écrans vides et d'erreur (docs/design.md, section 14). Jamais
 * de rouge : on rassure et on montre la suite.
 */

/**
 * Page introuvable : un panneau indicateur à deux flèches (bleue et jaune),
 * le chemin en pointillés qui part dans les deux sens.
 */
export function NotFoundArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 240" className={className} testId="not-found-art">
      <SoftDisc x={160} y={124} r={84} />
      <path
        d="M30 214C90 196 120 220 160 214S240 194 290 210"
        fill="none"
        stroke={C.line}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray="2 18"
      />
      {/* Poteau */}
      <rect x="152" y="58" width="16" height="160" rx="8" fill={C.frameDark} />
      <rect x="150" y="54" width="16" height="160" rx="8" fill={C.frame} />
      {/* Flèche vers la droite (bleue) */}
      <g className="art-pop">
        <path d="M166 66h70l22 22-22 22h-70z" fill={C.blueDark} transform="translate(0 6)" />
        <path d="M166 66h70l22 22-22 22h-70z" fill={C.blue} />
        <rect x="180" y="82" width="50" height="9" rx="4.5" fill={C.white} />
      </g>
      {/* Flèche vers la gauche (jaune) */}
      <path d="M150 122H80l-22 22 22 22h70z" fill={C.yellowDark} transform="translate(0 6)" />
      <path d="M150 122H80l-22 22 22 22h70z" fill={C.yellow} />
      <rect x="88" y="138" width="46" height="9" rx="4.5" fill={C.night} />
      <Floating delay={0.6}>
        <Star x={262} y={150} size={12} />
      </Floating>
      <Star x={70} y={72} size={10} />
    </Art>
  )
}

/** Pas de connexion : un nuage, le wifi barré dans un rond orange, des signaux perdus. */
export function NoConnectionArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 220" className={className} testId="no-connection-art">
      <SoftDisc x={160} y={112} r={82} />
      <path
        d="M92 160a34 34 0 0 1 6-67 48 48 0 0 1 92-10 38 38 0 0 1 38 77z"
        fill={C.line}
        transform="translate(0 8)"
      />
      <path
        d="M92 160a34 34 0 0 1 6-67 48 48 0 0 1 92-10 38 38 0 0 1 38 77z"
        fill={C.white}
        stroke={C.line}
        strokeWidth="3"
      />
      <rect x="116" y="120" width="70" height="9" rx="4.5" fill={C.line} />
      <rect x="116" y="136" width="46" height="9" rx="4.5" fill={C.line} />
      <Floating delay={0}>
        <NoWifi x={232} y={150} />
      </Floating>
      <path
        d="M46 92l12 6M40 118h14M46 144l12-6"
        stroke={C.line}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Star x={262} y={46} size={10} />
    </Art>
  )
}

/**
 * Erreur de l'app : une fenêtre de code et une clé jaune qui la répare
 * (on y travaille), sans rouge.
 */
export function ErrorArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 240" className={className} testId="error-art">
      <SoftDisc x={160} y={124} r={84} />
      <Window x={60} y={46} width={190} height={150} screen={C.night} />
      <rect x="84" y="100" width="34" height="9" rx="4.5" fill={C.code} />
      <rect x="124" y="100" width="60" height="9" rx="4.5" fill={C.white} />
      <rect x="100" y="122" width="74" height="9" rx="4.5" fill={C.yellow} />
      <rect x="100" y="144" width="40" height="9" rx="4.5" fill={C.codeBlue} />
      <rect x="146" y="144" width="22" height="9" rx="4.5" fill={C.codeBlue} opacity="0.4" />
      {/* Clé de réparation */}
      <g className="art-pop">
        <g transform="rotate(-40 236 170)">
          <rect
            x="226"
            y="150"
            width="20"
            height="74"
            rx="10"
            fill={C.yellowDark}
            transform="translate(0 5)"
          />
          <rect x="226" y="150" width="20" height="74" rx="10" fill={C.yellow} />
          <path
            d="M236 112a26 26 0 0 0-14 48h28a26 26 0 0 0-14-48zm0 8h-8v18h16v-18z"
            fill={C.yellow}
            fillRule="evenodd"
          />
          <path
            d="M236 112a26 26 0 0 0-14 48h28a26 26 0 0 0-14-48zm0 8h-8v18h16v-18z"
            fill="none"
            stroke={C.yellowDark}
            strokeWidth="3"
          />
        </g>
      </g>
      <Star x={56} y={40} size={10} />
      <Star x={282} y={78} size={12} />
    </Art>
  )
}

/**
 * Rien ici pour l'instant (aucun cours suivi, catalogue vide) : une boîte
 * ouverte, et des tuiles de cours qui flottent au-dessus, prêtes à y entrer.
 */
export function EmptyArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 320 220" className={className} testId="empty-art">
      <SoftDisc x={160} y={118} r={80} />
      {/* Boîte ouverte en relief */}
      <path d="M92 116l68 28 68-28v66l-68 30-68-30z" fill={C.line} transform="translate(0 8)" />
      <path
        d="M92 116l68 28 68-28v66l-68 30-68-30z"
        fill={C.white}
        stroke={C.line}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M160 144v68" stroke={C.line} strokeWidth="3" />
      <path
        d="M92 116l-22 22 68 28 22-22z"
        fill={C.pale}
        stroke={C.line}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M228 116l22 22-68 28-22-22z"
        fill={C.pale}
        stroke={C.line}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Tuiles de cours prêtes à entrer */}
      <Floating delay={0}>
        <g transform="rotate(-10 120 66)">
          <rect x="100" y="52" width="40" height="40" rx="10" fill={C.htmlDark} />
          <rect x="100" y="46" width="40" height="40" rx="10" fill={C.html} />
        </g>
      </Floating>
      <Floating delay={0.8}>
        <g transform="rotate(8 166 40)">
          <rect x="146" y="26" width="40" height="40" rx="10" fill={C.cssDark} />
          <rect x="146" y="20" width="40" height="40" rx="10" fill={C.css} />
        </g>
      </Floating>
      <Floating delay={1.6}>
        <g transform="rotate(-6 214 70)">
          <rect x="194" y="56" width="40" height="40" rx="10" fill={C.yellowDark} />
          <rect x="194" y="50" width="40" height="40" rx="10" fill={C.yellow} />
        </g>
      </Floating>
      <Star x={58} y={84} size={10} />
      <Star x={270} y={170} size={11} />
    </Art>
  )
}
