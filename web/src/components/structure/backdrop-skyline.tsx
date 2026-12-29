import { Backdrop, Clouds, Sun } from "./backdrop";

const CLOUDS = [
  { top: "8%", width: 190, time: 100, delay: -22 },
  { top: "20%", width: 120, time: 75, delay: -48 },
  { top: "33%", width: 150, time: 125, delay: -95 },
  { top: "3%", width: 100, time: 90, delay: -70 },
];

/** Gedung di kejauhan: letak, lebar, dan tinggi. */
const FAR = [
  [0, 70, 120], [78, 54, 176], [140, 84, 104], [232, 48, 210], [288, 78, 140],
  [374, 60, 184], [442, 92, 112], [542, 52, 196], [602, 80, 130], [690, 56, 222],
  [754, 88, 126], [850, 50, 188], [908, 82, 148], [998, 58, 206], [1064, 74, 118],
  [1146, 54, 170],
];
const NEAR = [
  [20, 92, 76], [122, 64, 118], [196, 104, 62], [310, 70, 104], [390, 96, 70],
  [496, 62, 126], [568, 108, 58], [686, 72, 98], [768, 94, 74], [872, 66, 120],
  [948, 100, 64], [1058, 68, 106], [1136, 64, 80],
];

const outline = (buildings: number[][]) =>
  buildings
    .map(
      ([x, width, height]) =>
        `M${x} 300V${308 - height}q0-8 8-8h${width - 16}q8 0 8 8V300Z`,
    )
    .join("");

/** Jendela yang menyala bergantian dalam dua kelompok. */
const windows = (group: number) =>
  NEAR.flatMap(([x, width, height], building) =>
    Array.from({ length: Math.floor((height - 24) / 18) }, (_, floor) =>
      Array.from({ length: Math.floor((width - 16) / 16) }, (_, column) =>
        (building * 5 + floor * 3 + column * 7) % 6 === group
          ? `M${x + 14 + column * 16} ${316 - height + floor * 18}h7v9h-7Z`
          : "",
      ).join(""),
    ),
  ).join("");
const LIGHTS = [windows(0), windows(3)];

const layer = "absolute inset-x-0 bottom-0 h-3/5 w-full";
const frame = { viewBox: "0 0 1200 300", preserveAspectRatio: "xMidYMax slice" };

/** Latar mode Kota: gedung di kejauhan, awan, dan balon udara. */
export function SkylineBackdrop() {
  return (
    <Backdrop className="bg-linear-to-b from-[color-mix(in_oklab,var(--primary)_14%,var(--highlight-soft))] via-canvas via-60% to-highlight-soft">
      <Sun style={{ top: "14%", left: "10%" }} />
      <Clouds items={CLOUDS} />
      <svg {...frame} className={layer}>
        <path d={outline(FAR)} className="fill-primary opacity-10" />
        <path d={outline(NEAR)} className="fill-primary opacity-15" />
      </svg>
      {LIGHTS.map((path, index) => (
        <svg
          key={index}
          {...frame}
          style={{
            animation: `twinkle ${4 + index}s ease-in-out ${index * -2}s infinite alternate`,
          }}
          className={`${layer} fill-highlight`}
        >
          <path d={path} />
        </svg>
      ))}
      <Balloon className="top-[16%] right-[12%] w-16" time={6} />
      <Balloon className="top-[38%] left-[7%] w-10" time={8} />
    </Backdrop>
  );
}

function Balloon({ className, time }: { className: string; time: number }) {
  return (
    <svg
      viewBox="0 0 60 88"
      style={{ animation: `hover ${time}s ease-in-out infinite alternate` }}
      className={`absolute ${className}`}
    >
      <path
        d="M30 0C48 0 60 13 60 29C60 46 44 56 38 66H22C16 56 0 46 0 29C0 13 12 0 30 0Z"
        className="fill-primary"
      />
      <path
        d="M30 0C40 6 43 18 43 29C43 46 37 56 34 66H26C23 56 17 46 17 29C17 18 20 6 30 0Z"
        className="fill-highlight"
      />
      <path d="M23 66L25 75M37 66L35 75" className="stroke-deep" />
      <rect x={23} y={75} width={14} height={12} rx={4} className="fill-deep" />
    </svg>
  );
}
