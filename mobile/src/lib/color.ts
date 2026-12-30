// A token colour at a given opacity: the desktop's `bg-primary/10`. Takes the
// generated tokens' "#rrggbb" form (an rgba() token is returned as it is).
export function withAlpha(color: string, alpha: number): string {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!match) return color;
  const [r, g, b] = match.slice(1).map((hex) => parseInt(hex, 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// A token colour mixed into the surface under it: how `withAlpha(color, alpha)`
// looks on `surface`, but opaque. For a tinted box, which should look the same
// on white and on the brand's paper. Both colours are "#rrggbb".
export function tint(color: string, surface: string, alpha = 0.1): string {
  const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const under = channels(surface);
  return `#${channels(color)
    .map((value, index) => Math.round(value * alpha + under[index] * (1 - alpha)).toString(16).padStart(2, "0"))
    .join("")}`;
}
