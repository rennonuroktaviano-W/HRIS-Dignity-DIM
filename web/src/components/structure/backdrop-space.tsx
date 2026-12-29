import { Backdrop } from "./backdrop";

/** Bintang disebar dengan rasio emas, supaya merata tanpa angka acak. */
const stars = (group: number) =>
  Array.from({ length: 46 }, (_, index) => {
    const step = index * 3 + group;
    return {
      x: (step * 0.754877 * 1200) % 1200,
      y: (step * 0.56984 * 700) % 700,
      r: 0.8 + ((step * 7) % 5) * 0.32,
    };
  });
const STARS = [stars(0), stars(1), stars(2)];

/** Planet kecil di lintasannya: jari-jari, ukuran, lama berputar, dan warna. */
const PLANETS = [
  { radius: 330, size: 14, time: 70, color: "bg-highlight" },
  { radius: 470, size: 22, time: 110, color: "bg-primary" },
  { radius: 620, size: 12, time: 150, color: "bg-on-deep" },
];

/** Latar mode Orbit: langit malam dengan bintang, planet, dan bintang jatuh. */
export function SpaceBackdrop() {
  return (
    <Backdrop className="bg-deep bg-[radial-gradient(circle_at_50%_45%,var(--deep-light),transparent_70%)]">
      {STARS.map((group, index) => (
        <svg
          key={index}
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMid slice"
          style={
            // Kelompok pertama diam, supaya langitnya tidak pernah kosong.
            index
              ? {
                  animation: `twinkle ${2.5 + index}s ease-in-out infinite alternate`,
                }
              : undefined
          }
          className="absolute inset-0 size-full fill-white"
        >
          {group.map((star) => (
            <circle key={star.x} cx={star.x} cy={star.y} r={star.r} />
          ))}
        </svg>
      ))}
      <div className="absolute top-1/2 left-1/2">
        {PLANETS.map(({ radius, size, time, color }, index) => (
          <div key={radius}>
            <div
              style={{ inset: -radius }}
              className="absolute rounded-full border border-on-deep opacity-20"
            />
            <div
              style={{
                width: radius + size / 2,
                height: size,
                top: -size / 2,
                animation: `circle ${time}s linear ${index * -37}s infinite`,
              }}
              className="absolute left-0 origin-left"
            >
              <div
                style={{ width: size }}
                className={`ml-auto h-full rounded-full ${color}`}
              />
            </div>
          </div>
        ))}
      </div>
      <Saturn />
      <div className="absolute top-[12%] left-[72%] -rotate-30">
        <div className="h-0.5 w-32 animate-[shoot_9s_ease-in_2s_infinite_backwards] rounded-full bg-linear-to-r from-white to-transparent" />
      </div>
    </Backdrop>
  );
}

function Saturn() {
  return (
    <svg
      viewBox="0 0 120 80"
      style={{ animation: "hover 7s ease-in-out infinite alternate" }}
      className="absolute right-[7%] bottom-[14%] w-32"
    >
      <circle cx={60} cy={40} r={25} className="fill-highlight" />
      <path
        d="M36 33H82M35 42H85M39 53H79"
        strokeWidth={4}
        className="stroke-deep opacity-15"
      />
      <path
        d="M37 34C12 44 4 54 10 58C20 64 60 52 88 38C112 26 118 18 110 16C104 14 94 17 82 22"
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        className="stroke-on-deep"
      />
    </svg>
  );
}
