/**
 * The intro's kadhai, as fine line art in the logo's manner: one ink line for the rim, the belly
 * and the two loop handles; a single orange disc of curry; three thin wisps of steam. 320 × 270
 * viewBox (y from -10), centred on x = 160.
 * Parts carry data attributes so the loader can animate them with GSAP:
 * [data-draw] lines that draw themselves, [data-curry] the curry, [data-steam] the wisps,
 * [data-float] the pan, which breathes gently once it's drawn.
 */
export function KadhaiArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 -10 320 270" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* A faint shadow under the pan. */}
      <ellipse cx="160" cy="226" rx="92" ry="6" fill="#0f1012" opacity="0.06" />

      <g data-float>
        {/* Loop handles. */}
        <path data-draw d="M58 124 C 34 118, 30 144, 57 146" stroke="#0f1012" strokeWidth="2.5" />
        <path data-draw d="M262 124 C 286 118, 290 144, 263 146" stroke="#0f1012" strokeWidth="2.5" />
        {/* The belly. */}
        <path data-draw d="M56 116 C 58 170, 104 200, 160 200 C 216 200, 262 170, 264 116" stroke="#0f1012" strokeWidth="2.5" />
        {/* The curry: one orange disc, sitting just inside the rim. */}
        <ellipse data-curry cx="160" cy="119" rx="92" ry="14" fill="#fd6a02" />
        {/* The rim. */}
        <ellipse data-draw cx="160" cy="116" rx="104" ry="20" stroke="#0f1012" strokeWidth="2.5" />
      </g>

      {/* Steam: three thin wisps drawing themselves upward. */}
      <g stroke="#5c6066" strokeWidth="2.2" opacity="0.75">
        <path data-steam d="M134 98 C 125 82, 144 72, 135 56 S 125 30, 135 14" />
        <path data-steam d="M160 92 C 151 74, 170 64, 161 46 S 151 18, 161 0" />
        <path data-steam d="M186 98 C 177 82, 196 72, 187 56 S 177 30, 187 14" />
      </g>
    </svg>
  );
}
