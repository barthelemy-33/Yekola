import { useId, type CSSProperties, type ReactNode } from 'react'
import { choiceOf, normalizeAvatar, type AvatarLayer } from '../../lib/avatar.ts'

/**
 * Avatar dessiné en calques (docs/design.md, section 15) : fond, vêtement,
 * cheveux de derrière, tête, visage, lunettes, cheveux de devant. Les
 * couleurs des cheveux, des lunettes et du vêtement sont des couches à part.
 * Les listes ci-dessous suivent les numéros de lib/avatar.ts : on ajoute
 * toujours à la fin.
 */

// Couleurs choisies par l'élève (couches « couleur »), posées sur le dessin
// en variables CSS : chaque forme les reprend.
const HAIR = 'var(--yk-avatar-hair)'
const HAIR_DARK = 'var(--yk-avatar-hair-dark)'
const GLASSES = 'var(--yk-avatar-glasses)'
const CLOTH = 'var(--yk-avatar-cloth)'
const CLOTH_DARK = 'var(--yk-avatar-cloth-dark)'
const CLOTH_DOTS = 'var(--yk-avatar-cloth-dots)'
const INK = '#1E1612'

interface Paint {
  face: string
  shade: string
}

/** Cheveux : noir, brun, châtain, auburn, blond, gris, bleu, violet. */
const HAIR_COLORS: Paint[] = [
  { face: '#1E1612', shade: '#120C09' },
  { face: '#3D2516', shade: '#28170C' },
  { face: '#6B3F22', shade: '#4E2C16' },
  { face: '#8E3B1E', shade: '#6A2A13' },
  { face: '#C99A3E', shade: '#A57A2A' },
  { face: '#9AA0A6', shade: '#767C82' },
  { face: '#2E5C8A', shade: '#1E4266' },
  { face: '#6A3FB5', shade: '#4E2C8A' },
]

/** Montures : noir, bleu, vert, jaune, orange, violet, rose. */
const GLASSES_COLORS = ['#1E1612', '#1B86EE', '#2BB673', '#E0A800', '#FF8A3D', '#7C4DDB', '#E86FA8']

/** Vêtements : bleu, vert, orange, jaune, violet, rose, nuit, gris. */
const CLOTH_COLORS: Paint[] = [
  { face: '#1B86EE', shade: '#1270CC' },
  { face: '#2BB673', shade: '#1A7F4B' },
  { face: '#FF8A3D', shade: '#D9661F' },
  { face: '#FFC72C', shade: '#E0A800' },
  { face: '#7C4DDB', shade: '#5B34B0' },
  { face: '#E86FA8', shade: '#C2508A' },
  { face: '#12324F', shade: '#0A2238' },
  { face: '#8595A5', shade: '#6B7B8B' },
]
/** Vêtement jaune : les ronds du pagne passent en blanc pour rester visibles. */
const YELLOW_CLOTH = 3

interface Skin {
  face: string
  shade: string
  cheek: string
}

const SKINS: Skin[] = [
  { face: '#3F2619', shade: '#2E1B11', cheek: '#6E3A2C' },
  { face: '#5A3825', shade: '#432817', cheek: '#8A4A3A' },
  { face: '#7B4B2A', shade: '#603820', cheek: '#A65E44' },
  { face: '#A86F45', shade: '#8A5733', cheek: '#C9785E' },
]

const BACKGROUNDS = ['#DCEBFA', '#FFF1C2', '#DDF5E8', '#FFE0CC', '#EAE0FA', '#1D3550']

/** Cercles qui se touchent : afro, macarons. Copie foncée décalée = relief. */
function puffs(points: [number, number][], r: number) {
  const shadow = []
  const face = []
  for (const [x, y] of points) {
    shadow.push(<circle key={`s${x}-${y}`} cx={x} cy={y + 3} r={r} fill={HAIR_DARK} />)
    face.push(<circle key={`f${x}-${y}`} cx={x} cy={y} r={r} fill={HAIR} />)
  }
  return (
    <>
      {shadow}
      {face}
    </>
  )
}

function braids() {
  const parts = []
  for (const x of [30, 38, 82, 90]) {
    for (let y = 50; y <= 82; y += 8) {
      parts.push(
        <ellipse key={`s${x}-${y}`} cx={x} cy={y + 1.5} rx={4.6} ry={5} fill={HAIR_DARK} />,
        <ellipse key={`f${x}-${y}`} cx={x} cy={y} rx={4.6} ry={5} fill={HAIR} />
      )
    }
    parts.push(
      <circle key={`bs${x}`} cx={x} cy={90} r={3.6} fill="#E0A800" />,
      <circle key={`bf${x}`} cx={x} cy={89} r={3.6} fill="#FFC72C" />
    )
  }
  return <>{parts}</>
}

function locks() {
  const list: [number, number, number][] = [
    [31, 50, 92],
    [37, 46, 100],
    [44, 44, 84],
    [76, 44, 86],
    [83, 46, 102],
    [89, 50, 90],
  ]
  const parts = []
  for (const [x, y1, y2] of list) {
    const middle = (y1 + y2) / 2
    const d = `M${x} ${y1}C${x - 3} ${middle} ${x + 3} ${middle + 8} ${x} ${y2}`
    parts.push(
      <path
        key={`s${x}`}
        d={d}
        transform="translate(0 2)"
        fill="none"
        stroke={HAIR_DARK}
        strokeWidth={8}
        strokeLinecap="round"
      />,
      <path key={`f${x}`} d={d} fill="none" stroke={HAIR} strokeWidth={8} strokeLinecap="round" />
    )
  }
  return <>{parts}</>
}

const AFRO: [number, number][] = [
  [60, 22],
  [42, 26],
  [78, 26],
  [30, 38],
  [90, 38],
  [26, 54],
  [94, 54],
  [30, 68],
  [90, 68],
  [60, 40],
]
const PUFFS: [number, number][] = [
  [34, 26],
  [42, 20],
  [78, 20],
  [86, 26],
]

/** Front court : base des coiffures sans volume devant. */
const SHORT_FRONT =
  'M35 52C35 34 46 29 60 29C74 29 85 34 85 52C80 42 70 39 60 39C50 39 40 42 35 52Z'

interface Hair {
  back: ReactNode
  front: ReactNode
}

const HAIRS: Hair[] = [
  // 0. Court
  { back: null, front: <path d={SHORT_FRONT} fill={HAIR} /> },
  // 1. Afro
  {
    back: puffs(AFRO, 15),
    front: (
      <path
        d="M35 54C35 36 46 30 60 30C74 30 85 36 85 54C80 45 70 42 60 42C50 42 40 45 35 54Z"
        fill={HAIR}
      />
    ),
  },
  // 2. Tresses perlées
  {
    back: braids(),
    front: (
      <>
        <path
          d="M33 58C31 36 44 27 60 27C76 27 89 36 87 58C84 46 76 40 70 39L60 44L50 39C44 40 36 46 33 58Z"
          fill={HAIR}
        />
        <path
          d="M60 28V44M50 30V40M70 30V40"
          stroke={HAIR_DARK}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </>
    ),
  },
  // 3. Locks, chignon et bande verte
  {
    back: locks(),
    front: (
      <>
        <path
          d="M33 56C31 36 44 27 60 27C76 27 89 36 87 56C82 44 72 38 60 38C48 38 38 44 33 56Z"
          fill={HAIR}
        />
        <path
          d="M40 44C39 48 37 52 36 56M50 39C50 42 49 44 48 46M70 39C70 42 71 44 72 46M80 44C81 48 83 52 84 56"
          fill="none"
          stroke={HAIR}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <circle cx={60} cy={24} r={9} fill={HAIR_DARK} />
        <circle cx={60} cy={22} r={9} fill={HAIR} />
        <rect x={52} y={27} width={16} height={4} rx={2} fill="#2BB673" />
      </>
    ),
  },
  // 4. Macarons (deux puffs), attaches jaunes
  {
    back: puffs(PUFFS, 11),
    front: (
      <>
        <path d={SHORT_FRONT} fill={HAIR} />
        <rect
          x={35}
          y={31}
          width={10}
          height={4}
          rx={2}
          fill="#FFC72C"
          transform="rotate(-30 40 33)"
        />
        <rect
          x={75}
          y={31}
          width={10}
          height={4}
          rx={2}
          fill="#FFC72C"
          transform="rotate(30 80 33)"
        />
      </>
    ),
  },
  // 5. Nattes collées
  {
    back: null,
    front: (
      <>
        <path
          d="M34 54C32 34 45 27 60 27C75 27 88 34 86 54C83 43 75 37 60 37C45 37 37 43 34 54Z"
          fill={HAIR}
        />
        <path
          d="M42 40C43 35 46 31 49 29M51 37C51 33 53 30 55 28M60 37V27M69 37C69 33 67 30 65 28M78 40C77 35 74 31 71 29"
          fill="none"
          stroke={HAIR_DARK}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </>
    ),
  },
]

function eyes(choice: number, skin: Skin) {
  const nose = (
    <path
      d="M58 61Q60 64 62 61"
      fill="none"
      stroke={skin.shade}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  )
  const cheeks = (
    <>
      <circle cx={43} cy={65} r={4} fill={skin.cheek} opacity={0.45} />
      <circle cx={77} cy={65} r={4} fill={skin.cheek} opacity={0.45} />
    </>
  )
  if (choice === 1) {
    // Rieurs : yeux plissés, grand sourire
    return (
      <>
        <path
          d="M45 48Q50 45 55 48M65 48Q70 45 75 48M46 57Q50 53 54 57M66 57Q70 53 74 57"
          fill="none"
          stroke={INK}
          strokeWidth={2.7}
          strokeLinecap="round"
        />
        {nose}
        {cheeks}
        <path d="M51 68H69Q68 78 60 78Q52 78 51 68Z" fill={INK} />
        <path d="M53.5 68.4H66.5Q66 71 60 71Q54 71 53.5 68.4Z" fill="#fff" />
      </>
    )
  }
  if (choice === 2) {
    // Grands yeux, sourire calme
    return (
      <>
        <path
          d="M45 46L54 45M66 45L75 46"
          fill="none"
          stroke={INK}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
        <ellipse cx={50} cy={55} rx={4.6} ry={5} fill="#fff" />
        <ellipse cx={70} cy={55} rx={4.6} ry={5} fill="#fff" />
        <circle cx={50.6} cy={56} r={2.8} fill={INK} />
        <circle cx={70.6} cy={56} r={2.8} fill={INK} />
        {nose}
        <path
          d="M54 70Q60 73 66 70"
          fill="none"
          stroke={INK}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      </>
    )
  }
  // 0. Ronds, sourire
  return (
    <>
      <path
        d="M46 47Q50 45 54 47M66 47Q70 45 74 47"
        fill="none"
        stroke={INK}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <circle cx={50} cy={56} r={3.4} fill={INK} />
      <circle cx={70} cy={56} r={3.4} fill={INK} />
      <circle cx={51.2} cy={54.8} r={1.1} fill="#fff" />
      <circle cx={71.2} cy={54.8} r={1.1} fill="#fff" />
      {nose}
      {cheeks}
      <path
        d="M52 69Q60 76 68 69"
        fill="none"
        stroke={INK}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
    </>
  )
}

function glasses(choice: number) {
  if (choice === 1) {
    // Rondes, fines
    return (
      <g fill="none" stroke={GLASSES} strokeWidth={2.2}>
        <circle cx={50} cy={56} r={7.5} />
        <circle cx={70} cy={56} r={7.5} />
        <path d="M57.5 55Q60 53 62.5 55M42.5 55L36 53M77.5 55L84 53" strokeLinecap="round" />
      </g>
    )
  }
  if (choice === 2) {
    // Carrées, épaisses
    return (
      <g fill="none" stroke={GLASSES} strokeWidth={3}>
        <rect x={41} y={49} width={17} height={13} rx={4} />
        <rect x={62} y={49} width={17} height={13} rx={4} />
        <path d="M58 54H62M41 53L36 52M79 53L84 52" strokeLinecap="round" />
      </g>
    )
  }
  if (choice === 3) {
    // Épaisses et arrondies
    return (
      <g fill="none" stroke={GLASSES} strokeWidth={3.2}>
        <rect x={41} y={48} width={17} height={15} rx={7} />
        <rect x={62} y={48} width={17} height={15} rx={7} />
        <path d="M58 54Q60 52 62 54M41 54L36 52M79 54L84 52" strokeLinecap="round" />
      </g>
    )
  }
  return null
}

function clothes(choice: number, skin: Skin, clipId: string) {
  const shoulders = 'M22 120C22 98 38 88 60 88C82 88 98 98 98 120Z'
  const shoulderShadow = 'M22 124C22 100 38 90 60 90C82 90 98 100 98 124Z'
  const neck = <rect x={51} y={70} width={18} height={24} rx={8} fill={skin.shade} />
  if (choice === 1) {
    // Sweat à capuche
    return (
      <>
        <path d={shoulderShadow} fill={CLOTH_DARK} />
        <path d={shoulders} fill={CLOTH} />
        <path
          d="M40 92C44 84 52 82 60 86C68 82 76 84 80 92C72 88 66 90 60 94C54 90 48 88 40 92Z"
          fill={CLOTH_DARK}
        />
        {neck}
        <path d="M54 96V108M66 96V108" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      </>
    )
  }
  if (choice === 2) {
    // Chemise en pagne : ronds jaunes (blancs sur du jaune), losanges bleu nuit, col blanc
    const dots = []
    const dotPoints: [number, number][] = [
      [32, 106],
      [46, 100],
      [74, 100],
      [88, 106],
      [40, 116],
      [80, 116],
    ]
    for (const [x, y] of dotPoints) {
      dots.push(<circle key={`d${x}-${y}`} cx={x} cy={y} r={3.2} fill={CLOTH_DOTS} />)
    }
    const diamonds = []
    const diamondPoints: [number, number][] = [
      [38, 98],
      [82, 98],
      [30, 116],
      [90, 116],
      [50, 112],
      [70, 112],
    ]
    for (const [x, y] of diamondPoints) {
      diamonds.push(
        <path
          key={`l${x}-${y}`}
          d={`M${x} ${y - 3}L${x + 3} ${y}L${x} ${y + 3}L${x - 3} ${y}Z`}
          fill="#12324F"
        />
      )
    }
    return (
      <>
        <clipPath id={clipId}>
          <path d={shoulders} />
        </clipPath>
        <path d={shoulderShadow} fill={CLOTH_DARK} />
        <path d={shoulders} fill={CLOTH} />
        <g clipPath={`url(#${clipId})`}>
          {dots}
          {diamonds}
        </g>
        {neck}
        <path d="M50 88L60 98L56 102ZM70 88L60 98L64 102Z" fill="#fff" />
      </>
    )
  }
  // 0. T-shirt
  return (
    <>
      <path d={shoulderShadow} fill={CLOTH_DARK} />
      <path d={shoulders} fill={CLOTH} />
      {neck}
      <path
        d="M51 88Q60 96 69 88"
        fill="none"
        stroke={CLOTH_DARK}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  )
}

/** Élément `index` d'une liste, ou le premier (avatar normalisé : jamais utile). */
function pick<T>(list: T[], index: number): T {
  return list[index] ?? (list[0] as T)
}

/**
 * Paupières qui se ferment de temps en temps (créateur seulement). Les yeux
 * rieurs sont déjà fermés : pas de clignement.
 */
function blink(choice: number, skin: Skin) {
  if (choice === 1) {
    return null
  }
  return (
    <g className="avatar-blink" data-testid="avatar-blink">
      <ellipse cx={50} cy={55.5} rx={6} ry={6.2} fill={skin.face} />
      <ellipse cx={70} cy={55.5} rx={6} ry={6.2} fill={skin.face} />
    </g>
  )
}

/**
 * Pastille d'un choix de couleur (peau, fond) dans le créateur ; null pour
 * les couches qui montrent l'avatar.
 */
export function swatchOf(layer: AvatarLayer, choice: number): string | null {
  if (layer === 'skin') {
    return pick(SKINS, choice).face
  }
  if (layer === 'background') {
    return pick(BACKGROUNDS, choice)
  }
  if (layer === 'hairColor') {
    return pick(HAIR_COLORS, choice).face
  }
  if (layer === 'glassesColor') {
    return pick(GLASSES_COLORS, choice)
  }
  if (layer === 'clothesColor') {
    return pick(CLOTH_COLORS, choice).face
  }
  return null
}

/** Couleur de fond d'un avatar (bannière du profil). */
export function avatarBackground(avatar: number[]): string {
  return pick(BACKGROUNDS, choiceOf(normalizeAvatar(avatar), 'background'))
}

interface AvatarArtProps {
  avatar: number[]
  className?: string
  /** `circle` : rond (menu, profil) ; `banner` : buste sur un fond rectangulaire. */
  frame?: 'circle' | 'banner'
  /**
   * Vivant (créateur) : il respire, cligne des yeux et saute un peu à chaque
   * changement. Coupé avec moins de mouvement (index.css).
   */
  animated?: boolean
}

/** Avatar dessiné. Décoratif : le nom est donné par le texte à côté. */
export function AvatarArt({
  avatar,
  className,
  frame = 'circle',
  animated = false,
}: AvatarArtProps) {
  const id = useId()
  const chosen = normalizeAvatar(avatar)
  const skin = pick(SKINS, choiceOf(chosen, 'skin'))
  const hair = pick(HAIRS, choiceOf(chosen, 'hair'))
  const eyesChoice = choiceOf(chosen, 'eyes')
  const background = pick(BACKGROUNDS, choiceOf(chosen, 'background'))
  const clipId = `${id}-frame`
  const hairColor = pick(HAIR_COLORS, choiceOf(chosen, 'hairColor'))
  const clothColor = pick(CLOTH_COLORS, choiceOf(chosen, 'clothesColor'))
  let dots = '#FFC72C'
  if (choiceOf(chosen, 'clothesColor') === YELLOW_CLOTH) {
    dots = '#FFFFFF'
  }
  const paints = {
    '--yk-avatar-hair': hairColor.face,
    '--yk-avatar-hair-dark': hairColor.shade,
    '--yk-avatar-glasses': pick(GLASSES_COLORS, choiceOf(chosen, 'glassesColor')),
    '--yk-avatar-cloth': clothColor.face,
    '--yk-avatar-cloth-dark': clothColor.shade,
    '--yk-avatar-cloth-dots': dots,
  } as CSSProperties

  let viewBox = '0 0 120 120'
  let shape = <circle cx={60} cy={60} r={60} />
  if (frame === 'banner') {
    viewBox = '-40 0 200 120'
    shape = <rect x={-40} y={0} width={200} height={120} />
  }

  let lids = null
  let breathe = ''
  let pop = ''
  if (animated) {
    lids = blink(eyesChoice, skin)
    breathe = 'avatar-breathe'
    pop = 'avatar-pop'
  }

  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      className={className}
      data-testid="avatar-art"
      data-frame={frame}
      style={paints}
    >
      <defs>
        <clipPath id={clipId}>{shape}</clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g fill={background}>{shape}</g>
        {/* Nouvelle clé à chaque changement : le petit saut recommence */}
        <g key={chosen.join('-')} className={pop}>
          <g className={breathe}>
            <g transform="translate(60 66) scale(1.18) translate(-60 -60)">
              {clothes(choiceOf(chosen, 'clothes'), skin, `${id}-cloth`)}
              {hair.back}
              <circle cx={36} cy={60} r={6} fill={skin.shade} />
              <circle cx={84} cy={60} r={6} fill={skin.shade} />
              <ellipse cx={60} cy={57} rx={24} ry={27} fill={skin.face} />
              {eyes(eyesChoice, skin)}
              {lids}
              {glasses(choiceOf(chosen, 'glasses'))}
              {hair.front}
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}
