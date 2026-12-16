import type { ReactNode } from 'react'
import { C, Art, Floating, Tile, GLYPH_HTML, CheckBadge, Flame, Star } from '../art/kit.tsx'

/**
 * Leçons courtes : un grand chronomètre (10 minutes en bleu) et trois petites
 * cartes d'étapes (explication, exemple, QCM), les deux premières cochées.
 */
export function ShortLessonsArt({ className }: { className?: string }) {
  const ticks = []
  for (let index = 0; index < 12; index++) {
    const angle = (Math.PI / 6) * index
    const x1 = 160 + 80 * Math.sin(angle)
    const y1 = 180 - 80 * Math.cos(angle)
    const x2 = 160 + 90 * Math.sin(angle)
    const y2 = 180 - 90 * Math.cos(angle)
    ticks.push(
      <line
        key={index}
        x1={x1.toFixed(1)}
        y1={y1.toFixed(1)}
        x2={x2.toFixed(1)}
        y2={y2.toFixed(1)}
        stroke={C.line}
        strokeWidth="5"
        strokeLinecap="round"
      />
    )
  }
  return (
    <Art viewBox="0 0 380 340" className={className}>
      {/* Chronomètre en relief */}
      <rect x="146" y="44" width="28" height="26" rx="6" fill={C.night} />
      <rect x="132" y="30" width="56" height="18" rx="9" fill={C.blueDark} />
      <rect x="132" y="26" width="56" height="18" rx="9" fill={C.blue} />
      <g transform="rotate(40 160 180)">
        <rect x="150" y="62" width="20" height="16" rx="5" fill={C.night} />
      </g>
      <circle cx="160" cy="194" r="110" fill={C.frameDark} />
      <circle cx="160" cy="180" r="110" fill={C.frame} />
      <circle cx="160" cy="180" r="96" fill={C.white} />
      {ticks}
      <path d="M160 180V100A80 80 0 0 1 229.3 140z" fill={C.blue} opacity="0.9" />
      <line
        x1="160"
        y1="180"
        x2="222"
        y2="144"
        stroke={C.night}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="160" cy="180" r="11" fill={C.night} />
      <circle cx="160" cy="180" r="4" fill={C.yellow} />

      {/* Étapes de la leçon */}
      <Floating delay={0}>
        <g>
          <rect x="262" y="58" width="100" height="62" rx="15" fill={C.line} />
          <rect
            x="262"
            y="52"
            width="100"
            height="62"
            rx="15"
            fill={C.white}
            stroke={C.line}
            strokeWidth="2.5"
          />
          <rect x="276" y="70" width="50" height="7" rx="3.5" fill={C.night} />
          <rect x="276" y="86" width="36" height="7" rx="3.5" fill={C.line} />
          <CheckBadge x={344} y={58} r={14} />
        </g>
      </Floating>
      <Floating delay={0.8}>
        <g>
          <rect x="250" y="148" width="100" height="62" rx="15" fill={C.nightDark} />
          <rect x="250" y="142" width="100" height="62" rx="15" fill={C.night} />
          <rect x="264" y="160" width="20" height="7" rx="3.5" fill={C.code} />
          <rect x="288" y="160" width="28" height="7" rx="3.5" fill={C.white} />
          <rect x="272" y="176" width="40" height="7" rx="3.5" fill={C.yellow} />
          <CheckBadge x={332} y={148} r={14} />
        </g>
      </Floating>
      <Floating delay={1.6}>
        <g>
          <rect x="262" y="238" width="100" height="62" rx="15" fill={C.line} />
          <rect
            x="262"
            y="232"
            width="100"
            height="62"
            rx="15"
            fill={C.white}
            stroke={C.line}
            strokeWidth="2.5"
          />
          <circle cx="282" cy="254" r="7" fill="none" stroke={C.line} strokeWidth="3" />
          <rect x="296" y="250" width="44" height="7" rx="3.5" fill={C.line} />
          <circle cx="282" cy="274" r="7" fill={C.green} />
          <rect x="296" y="270" width="36" height="7" rx="3.5" fill={C.green} />
        </g>
      </Floating>
      <Star x={44} y={70} size={14} />
      <Star x={60} y={300} size={10} />
      <circle cx="30" cy="200" r="6" fill={C.blue} opacity="0.35" />
    </Art>
  )
}

/** Fenêtre en relief (cadre qui suit le thème), avec ses trois points. */
function Window({
  x,
  y,
  width,
  height,
  screen,
}: {
  x: number
  y: number
  width: number
  height: number
  screen: string
}) {
  return (
    <g>
      <rect x={x} y={y + 10} width={width} height={height} rx="18" fill={C.frameDark} />
      <rect x={x} y={y} width={width} height={height} rx="18" fill={C.frame} />
      <circle cx={x + 20} cy={y + 18} r="5" fill={C.orange} />
      <circle cx={x + 36} cy={y + 18} r="5" fill={C.yellow} />
      <circle cx={x + 52} cy={y + 18} r="5" fill={C.green} />
      <rect x={x + 10} y={y + 34} width={width - 20} height={height - 44} rx="10" fill={screen} />
    </g>
  )
}

/**
 * Corrigé tout de suite : une fenêtre de code, une grosse coche verte, et une
 * bulle d'explication (une ampoule) à côté de la bonne réponse.
 */
export function FeedbackArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 380 340" className={className}>
      <Window x={30} y={60} width={250} height={200} screen={C.night} />
      <rect x="56" y="112" width="40" height="9" rx="4.5" fill={C.code} />
      <rect x="102" y="112" width="70" height="9" rx="4.5" fill={C.white} />
      <rect x="74" y="134" width="90" height="9" rx="4.5" fill={C.yellow} />
      <rect x="74" y="156" width="60" height="9" rx="4.5" fill={C.codeBlue} />
      <rect x="56" y="178" width="44" height="9" rx="4.5" fill={C.code} />
      <rect x="56" y="210" width="120" height="22" rx="8" fill={C.greenLight} />
      <rect x="66" y="218" width="70" height="6" rx="3" fill={C.green} />
      <Floating delay={0}>
        <CheckBadge x={268} y={238} r={44} />
      </Floating>
      <Floating delay={1}>
        <g>
          <path
            d="M244 30h104a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14h-62l-20 18v-18h-22a14 14 0 0 1-14-14v-52a14 14 0 0 1 14-14z"
            fill={C.white}
            stroke={C.line}
            strokeWidth="3"
          />
          <circle cx="258" cy="62" r="11" fill={C.yellow} />
          <rect x="253" y="74" width="10" height="7" rx="2" fill={C.yellowDark} />
          <rect x="278" y="52" width="66" height="8" rx="4" fill={C.night} />
          <rect x="278" y="68" width="50" height="8" rx="4" fill={C.line} />
          <rect x="278" y="84" width="58" height="8" rx="4" fill={C.line} />
        </g>
      </Floating>
      <Star x={30} y={34} size={12} />
      <Star x={348} y={300} size={10} />
    </Art>
  )
}

/**
 * Écris du vrai code : l'éditeur (code en couleurs, curseur) et, à côté,
 * l'aperçu de la page qui se construit.
 */
export function EditorArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 380 340" className={className}>
      <Window x={14} y={50} width={200} height={220} screen={C.night} />
      <rect x="38" y="104" width="34" height="9" rx="4.5" fill={C.code} />
      <rect x="78" y="104" width="54" height="9" rx="4.5" fill={C.white} />
      <rect x="54" y="126" width="80" height="9" rx="4.5" fill={C.yellow} />
      <rect x="54" y="148" width="50" height="9" rx="4.5" fill={C.codeBlue} />
      <rect x="54" y="170" width="70" height="9" rx="4.5" fill={C.white} />
      <rect x="38" y="192" width="38" height="9" rx="4.5" fill={C.code} />
      <rect x="82" y="188" width="4" height="18" rx="2" fill={C.yellow} className="landing-blink" />
      <Floating delay={0.5}>
        <g>
          <rect x="196" y="96" width="170" height="190" rx="18" fill={C.line} />
          <rect
            x="196"
            y="88"
            width="170"
            height="190"
            rx="18"
            fill={C.white}
            stroke={C.line}
            strokeWidth="3"
          />
          <rect x="214" y="108" width="100" height="14" rx="7" fill={C.night} />
          <rect x="214" y="132" width="130" height="8" rx="4" fill={C.line} />
          <rect x="214" y="148" width="110" height="8" rx="4" fill={C.line} />
          <rect x="214" y="168" width="134" height="60" rx="10" fill={C.pale} />
          <circle cx="244" cy="190" r="10" fill={C.yellow} />
          <path d="M214 228l34-26 24 18 22-14 54 22z" fill={C.blue} opacity="0.5" />
          <rect x="214" y="242" width="72" height="22" rx="8" fill={C.blue} />
        </g>
      </Floating>
      <Floating delay={1.4}>
        <Tile
          x={150}
          y={14}
          rotate={8}
          face={C.html}
          shadow={C.htmlDark}
          ink={C.white}
          glyph={GLYPH_HTML}
        />
      </Floating>
      <Star x={30} y={300} size={11} />
    </Art>
  )
}

/** Wifi barré dans un rond (hors ligne). */
function NoWifi({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 6} r="34" fill={C.htmlDark} />
      <circle cx={x} cy={y} r="34" fill={C.orange} />
      <g
        transform={`translate(${x - 18} ${y - 18}) scale(1.5)`}
        fill="none"
        stroke={C.white}
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.4a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M3 3l18 18" />
        <circle cx="12" cy="19.5" r="0.8" fill={C.white} />
      </g>
    </g>
  )
}

/**
 * Même sans connexion : un téléphone avec le wifi barré, qui garde les cartes
 * de leçons (déjà ouvertes, et la suivante).
 */
export function OfflineArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 380 340" className={className}>
      <g transform="rotate(4 170 170)">
        <rect x="96" y="38" width="150" height="290" rx="28" fill={C.frameDark} />
        <rect x="96" y="26" width="150" height="290" rx="28" fill={C.frame} />
        <rect x="107" y="40" width="128" height="262" rx="18" fill={C.white} />
        <rect x="119" y="56" width="104" height="58" rx="12" fill={C.pale} />
        <rect x="131" y="70" width="60" height="8" rx="4" fill={C.night} />
        <rect x="131" y="86" width="44" height="8" rx="4" fill={C.line} />
        <rect x="119" y="124" width="104" height="58" rx="12" fill={C.pale} />
        <rect x="131" y="138" width="54" height="8" rx="4" fill={C.night} />
        <rect x="131" y="154" width="70" height="8" rx="4" fill={C.line} />
        <rect
          x="119"
          y="192"
          width="104"
          height="58"
          rx="12"
          fill={C.white}
          stroke={C.blue}
          strokeWidth="3"
          strokeDasharray="8 6"
        />
        <path
          d="M171 208v20M162 220l9 9 9-9"
          fill="none"
          stroke={C.blue}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="119" y="262" width="104" height="24" rx="9" fill={C.blue} />
      </g>
      <Floating delay={0}>
        <NoWifi x={292} y={70} />
      </Floating>
      <Floating delay={1.1}>
        <CheckBadge x={300} y={232} r={28} />
      </Floating>
      <Star x={50} y={90} size={13} />
      <Star x={64} y={280} size={10} />
      <circle cx="40" cy="190" r="6" fill={C.blue} opacity="0.35" />
    </Art>
  )
}

/**
 * Garde le rythme : une grande flamme de série, la semaine avec ses jours
 * faits (coches jaunes) et une étoile de points (XP).
 */
export function StreakArt({ className }: { className?: string }) {
  const days = []
  for (let index = 0; index < 7; index++) {
    const x = 50 + index * 46
    if (index < 5) {
      days.push(
        <g key={index}>
          <circle cx={x} cy={292} r="17" fill={C.yellowDark} />
          <circle cx={x} cy={288} r="17" fill={C.yellow} />
          <path
            d={`M${x - 7} ${288}l5 5 9-10`}
            fill="none"
            stroke={C.night}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )
    } else {
      days.push(
        <circle key={index} cx={x} cy={288} r="17" fill="none" stroke={C.line} strokeWidth="4" />
      )
    }
  }
  return (
    <Art viewBox="0 0 380 340" className={className}>
      <g className="landing-flicker">
        <Flame x={110} y={20} scale={4} />
      </g>
      <Floating delay={0.7}>
        <g>
          <circle cx="318" cy="92" r="40" fill={C.yellowDark} />
          <circle cx="318" cy="86" r="40" fill={C.yellow} />
          <Star x={318} y={86} size={24} />
        </g>
      </Floating>
      <Floating delay={1.5}>
        <CheckBadge x={56} y={92} r={24} />
      </Floating>
      {days}
    </Art>
  )
}

/** Nœud du chemin en relief. */
function Node({
  x,
  y,
  color,
  shadow,
  children,
}: {
  x: number
  y: number
  color: string
  shadow: string
  children?: ReactNode
}) {
  return (
    <g>
      <circle cx={x} cy={y + 9} r="34" fill={shadow} />
      <circle cx={x} cy={y} r="34" fill={color} />
      {children}
    </g>
  )
}

/**
 * Gratuit pour commencer : le chemin de leçons. Les deux premières sont
 * faites, la troisième s'ouvre (cadenas qui s'ouvre), la dernière attend.
 */
export function FreeArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 380 340" className={className}>
      <path
        d="M110 300C200 280 250 240 200 200S120 130 190 100 280 60 250 40"
        fill="none"
        stroke={C.line}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray="2 22"
      />
      <Node x={110} y={292} color={C.blue} shadow={C.blueDark}>
        <path
          d="M96 292l10 10 18-20"
          fill="none"
          stroke={C.white}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Node>
      <Node x={204} y={206} color={C.blue} shadow={C.blueDark}>
        <Star x={204} y={206} size={18} />
      </Node>
      <Node x={176} y={112} color={C.blue} shadow={C.blueDark}>
        <path
          d="M162 112h28M176 98v28"
          fill="none"
          stroke={C.white}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </Node>
      <Node x={262} y={44} color={C.locked} shadow={C.lockedDark}>
        <rect x="250" y="40" width="24" height="18" rx="4" fill={C.white} />
        <path d="M255 40v-6a7 7 0 0 1 14 0v6" fill="none" stroke={C.white} strokeWidth="4" />
      </Node>
      {/* Cadenas qui s'ouvre au-dessus de la troisième leçon */}
      <Floating delay={0}>
        <g transform="translate(250 112)">
          <rect x="0" y="22" width="56" height="44" rx="10" fill={C.yellowDark} />
          <rect x="0" y="18" width="56" height="44" rx="10" fill={C.yellow} />
          <path
            d="M14 18V6a14 14 0 0 1 27-5"
            fill="none"
            stroke={C.night}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="28" cy="38" r="6" fill={C.night} />
        </g>
      </Floating>
      <Star x={300} y={250} size={14} />
      <Star x={60} y={180} size={11} />
      <circle cx="330" cy="190" r="6" fill={C.blue} opacity="0.35" />
    </Art>
  )
}

/**
 * Installe l'app : un écran d'accueil de téléphone, l'icône Yekola (un Y
 * blanc sur bleu) qui arrive parmi les autres apps.
 */
export function InstallArt({ className }: { className?: string }) {
  const apps = []
  const colors = [C.pale, C.line, C.pale, C.line, C.pale, C.line, C.pale, C.line]
  for (let index = 0; index < 8; index++) {
    const column = index % 4
    const row = Math.floor(index / 4)
    apps.push(
      <rect
        key={index}
        x={58 + column * 34}
        y={66 + row * 36}
        width="24"
        height="24"
        rx="7"
        fill={colors[index]}
      />
    )
  }
  return (
    <Art viewBox="0 0 300 300" className={className}>
      <rect x="40" y="24" width="180" height="276" rx="30" fill={C.frameDark} />
      <rect x="40" y="12" width="180" height="280" rx="30" fill={C.frame} />
      <rect x="51" y="26" width="158" height="266" rx="20" fill={C.white} />
      <rect x="110" y="34" width="40" height="8" rx="4" fill={C.line} />
      {apps}
      <Floating delay={0}>
        <g>
          <rect x="146" y="150" width="96" height="96" rx="24" fill={C.blueDark} />
          <rect x="146" y="142" width="96" height="96" rx="24" fill={C.blue} />
          <path
            d="M172 168l22 28 22-28M194 196v24"
            fill="none"
            stroke={C.white}
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="234" cy="150" r="18" fill={C.yellow} stroke={C.white} strokeWidth="4" />
          <path d="M234 141v18M225 150h18" stroke={C.night} strokeWidth="4" strokeLinecap="round" />
        </g>
      </Floating>
      <Star x={30} y={70} size={12} />
      <Star x={270} y={270} size={10} />
    </Art>
  )
}
