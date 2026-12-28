import { useState, type SyntheticEvent } from "react";

const personOf = (event: SyntheticEvent) => {
  const seat = (event.target as Element).closest<HTMLElement>("[data-person]");
  return seat ? Number(seat.dataset.person) : null;
};

/** Orang yang sedang disorot atau difokus, dipantau dari satu tempat saja. */
export function usePointedPerson() {
  const [pointed, setPointed] = useState<number | null>(null);
  const point = (event: SyntheticEvent) => setPointed(personOf(event));
  const clear = () => setPointed(null);
  return {
    pointed,
    watch: {
      onPointerOver: point,
      onPointerLeave: clear,
      onFocus: point,
      onBlur: clear,
    },
  };
}
