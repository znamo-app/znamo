const DURATION_MS = 250;

// Slides the picked card to the middle of its row, at the height of the first
// one, while the rest fades out (SLJ-284). Resolves when it's there; at once if
// the person asked their system for less motion. What's faded and moved stays
// so: the next step replaces it.
export async function moveToMiddle({
  fading,
  picked,
  row,
}: {
  fading: Element[];
  picked: HTMLElement;
  row: HTMLElement;
}): Promise<void> {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const area = row.getBoundingClientRect();
  const card = picked.getBoundingClientRect();
  const x = area.left + area.width / 2 - (card.left + card.width / 2);
  const y = area.top - card.top;
  const timing = { duration: DURATION_MS, easing: "ease-in-out", fill: "forwards" } as const;

  await Promise.all([
    // Above the others, which it passes over.
    picked.animate([{ zIndex: 1 }, { transform: `translate(${x}px, ${y}px)`, zIndex: 1 }], timing).finished,
    ...fading.map((element) => element.animate({ opacity: 0 }, timing).finished),
  ]);
}
