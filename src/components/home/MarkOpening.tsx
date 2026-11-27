import type { CSSProperties } from "react";

/*
 * The Dil Raju Dreams mark opening into the name. The mark is three letters: an orange D with an
 * R inside it, and a grey D behind. They are redrawn here as vectors from /brand/drd-mark.png
 * (183 x 202 "mark units", the PNG's pixels; both D's curve around x = 82).
 *
 * On load the mark appears whole. Then the three letters come apart and travel to where the
 * capitals of "Dil", "Raju" and "Dreams" sit, stretching onto each capital's shape, and turn
 * into those capitals (in the mark's colours). Last, the rest of each word slides out from
 * behind its capital. Pure CSS (keyframes in globals.css); with reduced motion it shows the
 * finished name straight away.
 *
 * The name is set in Jost SemiBold (the site's font) at 200px with -6px tracking, and measured,
 * so the positions below are exact: baseline at y = 160, capitals 140 tall, no descenders but j's.
 */

const FONT = { font: "600 200px var(--font-jost), sans-serif", letterSpacing: "-6px" } as const;
const BASE = 160;

/**
 * Each word: where it starts, where the rest of it starts (after the capital, with the font's own
 * spacing), the rest's width, and the capital's ink (left, right, height above and below the baseline).
 */
const WORDS = [
  { cap: "D", rest: "il", x: 0, restX: 137.2, restW: 94, ink: [14, 137, 140, 0], fill: "url(#drd-orange-type)" },
  { cap: "R", rest: "aju", x: 285, restX: 403, restW: 251, ink: [14, 124, 140, 0], fill: "url(#drd-orange-type)" },
  { cap: "D", rest: "reams", x: 708, restX: 845.2, restW: 510, ink: [14, 137, 140, 0], fill: "url(#drd-grey-type)" },
];

/** The name's ink runs from x = 14 to 1357; the closed mark sits over its middle. */
const MID = { x: 685.5, y: 100 };
const CLOSED = { sx: 0.95, sy: 0.95, x: MID.x - 0.95 * 92, y: MID.y - 0.95 * 100.5 };

/**
 * Each letter of the mark, with where it ends up: stretched onto its capital's ink box, so the
 * two line up as one hands over to the other. Box = the piece's bounds in mark units; word = the
 * capital it becomes.
 */
function landing(box: { x0: number; x1: number; y0: number; y1: number }, word: (typeof WORDS)[number]) {
  const [l, r, up, down] = word.ink;
  const sx = (r - l) / (box.x1 - box.x0);
  const sy = (up + down) / (box.y1 - box.y0);
  return { sx, sy, x: word.x + l - sx * box.x0, y: BASE - up - sy * box.y0 };
}
const LAND = {
  orangeD: landing({ x0: 1, x1: 149, y0: 33.5, y1: 167.5 }, WORDS[0]),
  r: landing({ x0: 35, x1: 99, y0: 65, y1: 167.5 }, WORDS[1]),
  greyD: landing({ x0: 35, x1: 182.5, y0: 0, y1: 201 }, WORDS[2]),
};

const travel = "1s cubic-bezier(0.65, 0, 0.35, 1) 0.75s both";

type Place = { sx: number; sy: number; x: number; y: number };

function move(to: Place): CSSProperties {
  return {
    transformOrigin: "0 0",
    transform: `translate(${to.x}px, ${to.y}px) scale(${to.sx}, ${to.sy})`,
    animation: `drd-move ${travel}, drd-fade-out 0.3s linear 1.5s both`,
    "--ax": `${CLOSED.x}px`,
    "--ay": `${CLOSED.y}px`,
    "--asx": `${CLOSED.sx}`,
    "--asy": `${CLOSED.sy}`,
    "--bx": `${to.x}px`,
    "--by": `${to.y}px`,
    "--bsx": `${to.sx}`,
    "--bsy": `${to.sy}`,
  } as CSSProperties;
}

const cx = 82; // both D's curve around this x, in mark units

export function MarkOpening({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="6 0 1359 212" className={className} overflow="visible">
      <defs>
        {/* Gradients in mark units (they travel with the letters) and in type units */}
        <linearGradient id="drd-orange" x1="0" y1="33.5" x2="0" y2="167.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c85a0b" />
          <stop offset="1" stopColor="#ef7522" />
        </linearGradient>
        <linearGradient id="drd-grey" x1="0" y1="0" x2="0" y2="201" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4d4b50" />
          <stop offset="1" stopColor="#7b7b7b" />
        </linearGradient>
        <linearGradient id="drd-orange-type" x1="0" y1="20" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c85a0b" />
          <stop offset="1" stopColor="#ef7522" />
        </linearGradient>
        <linearGradient id="drd-grey-type" x1="0" y1="20" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4d4b50" />
          <stop offset="1" stopColor="#7b7b7b" />
        </linearGradient>
        {WORDS.map((w, i) => (
          <clipPath key={i} id={`drd-word-${i}`}>
            <rect x={w.restX} y="-20" width={w.restW + 40} height="300" />
          </clipPath>
        ))}
      </defs>

      <g style={{ animation: "drd-appear 0.7s cubic-bezier(0.22, 1, 0.36, 1) both", transformOrigin: `${MID.x}px ${MID.y}px` }}>
        {/*
          The grey D (back). In the mark its left stroke is hidden behind the orange D, so the
          middle of that stroke is cut out, and only fills in once the letters have come apart.
        */}
        <g style={move(LAND.greyD)}>
          <path
            fill="url(#drd-grey)"
            fillRule="evenodd"
            d={`M35,0 H${cx} A100.5,100.5 0 0 1 ${cx},201 H35 Z M58,23.5 H${cx} A77,77 0 0 1 ${cx},177.5 H58 Z M35,33 H58 V168 H35 Z`}
          />
          <rect x="35" y="32.5" width="23" height="136" fill="url(#drd-grey)" style={{ animation: "drd-fade-in 0.3s linear 0.85s both" }} />
        </g>

        {/* The orange D */}
        <g style={move(LAND.orangeD)}>
          <path
            fill="url(#drd-orange)"
            d={[
              "M1,33.5 H24 V167.5 H1 Z", // left stroke
              `M1,33.5 H${cx} V57.5 H1 Z`, // top bar
              `M${cx},33.5 A67,67 0 0 1 ${cx},167.5 V143.5 A43,43 0 0 0 ${cx},57.5 Z`, // curve
              `M60,143.5 H${cx} V167.5 H60 Z`, // bottom bar
              "M1,144 H57 V167.5 H1 Z", // foot
            ].join(" ")}
          />
        </g>

        {/* The R */}
        <g style={move(LAND.r)}>
          <path
            fill="url(#drd-orange)"
            d={[
              "M35,65 H57 V167.5 H35 Z", // stem
              "M57,65 H73 A23,23 0 0 1 73,111 H57 Z M57,77 V100 H73.5 A11.5,11.5 0 0 0 73.5,77 Z", // bowl
              "M66,111 H80 L99,134 H84 Z", // leg
            ].join(" ")}
          />
        </g>
      </g>

      {/* The name: each capital takes over from its letter, then the rest of the word slides out */}
      {WORDS.map((w, i) => (
        <g key={i}>
          <text x={w.x} y={BASE} fill={w.fill} style={{ ...FONT, animation: "drd-fade-in 0.3s linear 1.5s both" }}>
            {w.cap}
          </text>
          <g clipPath={`url(#drd-word-${i})`}>
            <text
              x={w.restX}
              y={BASE}
              fill="var(--color-ink)"
              style={{ ...FONT, animation: `drd-unfold 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${1.6 + i * 0.14}s both`, "--from": `${-Math.min(w.restW, 160)}px` } as CSSProperties}
            >
              {w.rest}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}
