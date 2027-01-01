import { useId, useMemo, type Ref } from 'react';
import { shapes, palettes, type Print } from './art';

export function Drawing({ design, thumbnail = false }: { design: Print; thumbnail?: boolean }) {
  const { ink, mark } = palettes[design.palette];
  const geometry = useMemo(() => shapes(design), [design]);
  const thickness = (design.mode === 'Umbral' ? 126 : 206) / design.density;
  return (
    <g transform={'rotate(' + design.angle + ')'} stroke={ink} strokeWidth={thickness} fill="none">
      {geometry.map((s, i) =>
        s.kind === 'ring' ? (
          <ellipse
            key={i}
            cx={s.x}
            cy={s.y}
            rx={s.rx}
            ry={s.ry}
            transform={'rotate(' + [s.tilt, s.x, s.y].join(' ') + ')'}
          />
        ) : (
          <path key={i} d={s.d} />
        ),
      )}
      {!thumbnail && (
        <circle
          cx={design.centerX * 2}
          cy={design.centerY * 2}
          r={29}
          fill={mark}
          strokeWidth={0}
        />
      )}
    </g>
  );
}

export function Poster({ design, svgRef }: { design: Print; svgRef: Ref<SVGSVGElement> }) {
  const id = 'frame-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const { paper, ink, mark } = palettes[design.palette];
  const title = design.title.toUpperCase().trim();
  return (
    <svg
      ref={svgRef}
      width="720"
      height="960"
      viewBox="0 0 720 960"
      role="img"
      aria-label={'Cartel ' + title + ' · ' + design.mode}
    >
      <defs>
        <clipPath id={id}>
          <rect x="34" y="188" width="652" height="620" />
        </clipPath>
      </defs>
      <rect width="720" height="960" fill={paper} />
      <g fill={ink} fontFamily="Arial, Helvetica, sans-serif">
        {title && (
          <text
            x="27"
            y="146"
            fontSize="150"
            fontWeight="900"
            letterSpacing="-9"
            textLength={Math.min(650, 120 * title.length + 34)}
            lengthAdjust="spacingAndGlyphs"
          >
            {title}
          </text>
        )}
        <path d="M34 178H686 M34 819H686 M34 908H686" fill="none" stroke={ink} strokeWidth="3" />
        <g clipPath={'url(#' + id + ')'}>
          <g transform="translate(360 498)">
            <Drawing design={design} />
          </g>
        </g>
        <circle cx="65" cy="864" r="28" fill={ink} />
        <circle cx="94" cy="864" r="28" fill={mark} />
        <text
          x="144"
          y="872"
          fontSize="23"
          fontWeight="700"
          textLength={design.caption.length > 16 ? 396 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {design.caption.toUpperCase()}
        </text>
        <text x="687" y="879" textAnchor="end" fontSize="46" fontWeight="900" letterSpacing="-3">
          N°{String(design.density).padStart(2, '0')}
        </text>
        <g fontSize="14" fontWeight="bold" letterSpacing="2">
          <text x="35" y="938">
            PLIEGO — TALLER GRÁFICO
          </text>
          <text x="685" y="938" textAnchor="end">
            {design.mode.toUpperCase()} / 03:04
          </text>
        </g>
      </g>
    </svg>
  );
}
