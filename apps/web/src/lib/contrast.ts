export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * Parses a shadcn-style HSL token value like "222.2 84% 4.9%" into sRGB [0..1].
 */
export function parseHslToken(token: string): Rgb {
  const match = token.trim().match(/^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/);
  if (!match) {
    throw new Error(`Unparseable HSL token: "${token}"`);
  }
  const h = Number(match[1]);
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  return hslToRgb(h, s, l);
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = l - c / 2;

  const segment: [number, number, number] =
    hp < 1 ? [c, x, 0]
    : hp < 2 ? [x, c, 0]
    : hp < 3 ? [0, c, x]
    : hp < 4 ? [0, x, c]
    : hp < 5 ? [x, 0, c]
    : [c, 0, x];

  return { r: segment[0] + m, g: segment[1] + m, b: segment[2] + m };
}

function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Extracts CSS custom properties from the body of a CSS block selected by
 * `selector` (e.g. ":root" or ".dark"). Returns a map of name -> raw value.
 */
export function extractCssVariables(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blockMatch = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  if (!blockMatch) {
    throw new Error(`Selector "${selector}" not found in CSS`);
  }
  const vars: Record<string, string> = {};
  const varPattern = /--([\w-]+)\s*:\s*([^;]+);/g;
  const body = blockMatch[1] ?? "";
  for (const match of body.matchAll(varPattern)) {
    const name = match[1];
    const value = match[2];
    if (name !== undefined && value !== undefined) {
      vars[name] = value.trim();
    }
  }
  return vars;
}
