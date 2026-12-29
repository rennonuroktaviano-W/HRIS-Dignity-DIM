import { Backdrop, Clouds, Sun } from "./backdrop";
import { LEAF } from "./tree-branches";

const CLOUDS = [
  { top: "9%", width: 170, time: 110, delay: -30 },
  { top: "24%", width: 110, time: 80, delay: -62 },
  { top: "4%", width: 90, time: 95, delay: -80 },
];

const COLORS = ["fill-primary", "fill-highlight", "fill-deep-light"];

/** Daun gugur: letak dari kiri (%), lebar, lama jatuh, dan jedanya. */
const LEAVES = [
  [6, 26, 19, -3],
  [17, 18, 24, -15],
  [29, 22, 21, -9],
  [41, 16, 26, -21],
  [54, 24, 20, -1],
  [66, 18, 25, -12],
  [76, 28, 18, -7],
  [86, 16, 23, -18],
  [95, 22, 22, -5],
];

/** Pohon di bukit: letak di gambar bukit dan ukurannya. */
const GROVE = [
  [70, 158, 1.1],
  [118, 150, 0.8],
  [335, 176, 0.9],
  [820, 140, 0.8],
  [866, 134, 1.2],
  [1105, 124, 1],
  [1146, 126, 0.7],
];

/** Latar mode Pohon: bukit, awan, dan daun yang berguguran. */
export function ForestBackdrop() {
  return (
    <Backdrop className="bg-linear-to-b from-highlight-soft via-canvas via-55% to-tint">
      <Sun style={{ top: "3%", right: "4%" }} />
      <Clouds items={CLOUDS} />
      <svg
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-1/2 w-full"
      >
        <path
          d="M0 150C160 70 300 90 460 150S800 40 960 80S1130 130 1200 90V300H0Z"
          className="fill-primary opacity-10"
        />
        {GROVE.map(([x, y, scale]) => (
          <g
            key={x}
            transform={`translate(${x} ${y}) scale(${scale})`}
            className="opacity-30"
          >
            <path d="M0 22V-14" strokeWidth={5} className="stroke-deep" />
            <path
              d="M0 0C-24 0-26-26-14-36C-12-56 12-56 14-36C26-26 24 0 0 0Z"
              className="fill-primary"
            />
          </g>
        ))}
        <path
          d="M0 180C200 130 340 230 560 190S940 110 1200 170V300H0Z"
          className="fill-primary opacity-15"
        />
        <path
          d="M0 250C240 190 420 270 680 240S1020 200 1200 240V300H0Z"
          className="fill-primary opacity-20"
        />
      </svg>
      {LEAVES.map(([left, width, time, delay], index) => (
        <div
          key={left}
          style={{
            left: `${left}%`,
            animation: `fall ${time}s linear ${delay}s infinite`,
          }}
          className="absolute -top-8"
        >
          <svg
            viewBox="0 -9 24 16"
            width={width}
            style={{
              animation: `sway ${2.6 + (index % 3) * 0.7}s ease-in-out infinite alternate`,
            }}
            className={`opacity-70 ${COLORS[index % COLORS.length]}`}
          >
            <path d={LEAF} />
          </svg>
        </div>
      ))}
    </Backdrop>
  );
}
