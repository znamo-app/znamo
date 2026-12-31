import { baseRadius, darkTheme, lightTheme, printTheme, type Theme } from "./theme";

// `cardForeground` → `--card-foreground`, `chart1` → `--chart-1`.
export function cssName(name: string): string {
  return `--${name.replace(/[A-Z]|\d+/g, (part) => `-${part.toLowerCase()}`)}`;
}

function declarations(theme: Partial<Theme>, indent: string): string {
  return Object.entries(theme)
    .map(([name, value]) => `${indent}${cssName(name)}: ${value};\n`)
    .join("");
}

// The theme as the desktop's CSS variables: what theme.css holds.
export function themeCss(): string {
  return `/* Written from theme.ts by \`npm run brand\`. Don't edit: change theme.ts. */
:root {
${declarations(lightTheme, "  ")}  --radius: ${baseRadius / 16}rem;
}

.dark {
${declarations(darkTheme, "  ")}}

@media print {
  :root,
  .dark {
${declarations(printTheme, "    ")}  }
}
`;
}
