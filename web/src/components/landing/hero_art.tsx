import {
  C,
  Art,
  Floating,
  Tile,
  GLYPH_HTML,
  GLYPH_CSS,
  GLYPH_JS,
  CheckBadge,
  Flame,
  Star,
} from '../art/kit.tsx'

/**
 * Haut de page : un téléphone qui montre une leçon (barre de progression,
 * code, QCM avec la bonne réponse en vert), entouré de tuiles HTML, CSS, JS,
 * d'une coche, d'une flamme de série et d'étoiles.
 */
export function HeroArt({ className }: { className?: string }) {
  return (
    <Art viewBox="0 0 400 370" className={className}>
      <g transform="rotate(-5 200 185)">
        {/* Téléphone en relief */}
        <rect x="128" y="40" width="144" height="296" rx="28" fill={C.frameDark} />
        <rect x="128" y="28" width="144" height="296" rx="28" fill={C.frame} />
        <rect x="139" y="42" width="122" height="268" rx="18" fill={C.white} />
        {/* Barre de progression */}
        <rect x="151" y="56" width="98" height="10" rx="5" fill={C.pale} />
        <rect x="151" y="56" width="62" height="10" rx="5" fill={C.green} />
        {/* Carte de code */}
        <rect x="151" y="78" width="98" height="74" rx="12" fill={C.night} />
        <rect x="161" y="92" width="22" height="7" rx="3.5" fill={C.code} />
        <rect x="187" y="92" width="30" height="7" rx="3.5" fill={C.white} />
        <rect x="171" y="106" width="44" height="7" rx="3.5" fill={C.yellow} />
        <rect x="171" y="120" width="30" height="7" rx="3.5" fill={C.codeBlue} />
        <rect x="161" y="134" width="24" height="7" rx="3.5" fill={C.code} />
        {/* QCM : la bonne réponse en vert */}
        <rect
          x="151"
          y="164"
          width="98"
          height="26"
          rx="9"
          fill={C.white}
          stroke={C.line}
          strokeWidth="2.5"
        />
        <rect x="160" y="174" width="44" height="6" rx="3" fill={C.line} />
        <rect
          x="151"
          y="198"
          width="98"
          height="26"
          rx="9"
          fill={C.greenLight}
          stroke={C.green}
          strokeWidth="2.5"
        />
        <rect x="160" y="208" width="52" height="6" rx="3" fill={C.green} />
        <CheckBadge x={234} y={211} r={8} />
        <rect
          x="151"
          y="232"
          width="98"
          height="26"
          rx="9"
          fill={C.white}
          stroke={C.line}
          strokeWidth="2.5"
        />
        <rect x="160" y="242" width="36" height="6" rx="3" fill={C.line} />
        {/* Bouton « Continuer » de la leçon */}
        <rect x="151" y="274" width="98" height="24" rx="9" fill={C.blueDark} />
        <rect x="151" y="270" width="98" height="24" rx="9" fill={C.blue} />
      </g>

      <Floating delay={0}>
        <Tile
          x={26}
          y={46}
          rotate={-12}
          face={C.html}
          shadow={C.htmlDark}
          ink={C.white}
          glyph={GLYPH_HTML}
        />
      </Floating>
      <Floating delay={1.2}>
        <Tile
          x={300}
          y={30}
          rotate={10}
          face={C.css}
          shadow={C.cssDark}
          ink={C.white}
          glyph={GLYPH_CSS}
        />
      </Floating>
      <Floating delay={0.6}>
        <Tile
          x={306}
          y={226}
          rotate={-8}
          face={C.yellow}
          shadow={C.yellowDark}
          ink={C.night}
          glyph={GLYPH_JS}
        />
      </Floating>
      <Floating delay={1.8}>
        <CheckBadge x={62} y={248} r={30} />
      </Floating>
      <Floating delay={0.9}>
        <Flame x={318} y={128} scale={1.15} />
      </Floating>
      <Floating delay={2.4}>
        <Star x={92} y={168} size={14} />
      </Floating>
      <Star x={112} y={330} size={10} />
      <Star x={296} y={336} size={12} />
      <circle cx="40" cy="156" r="6" fill={C.blue} opacity="0.35" />
      <circle cx="364" cy="110" r="5" fill={C.blue} opacity="0.35" />
      <circle cx="260" cy="18" r="5" fill={C.yellow} />
    </Art>
  )
}
