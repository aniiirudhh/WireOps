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
  const openMatch = css.match(new RegExp(`${escaped}\\s*\\{`));
  if (!openMatch || openMatch.index === undefined) {
    throw new Error(`Selector "${selector}" not found in CSS`);
  }

  // Brace-depth-aware scan so nested blocks (e.g. @media, comments containing
  // braces are rare but nested rules are not) don't truncate the body.
  const bodyStart = openMatch.index + openMatch[0].length;
  let depth = 1;
  let bodyEnd = -1;
  for (let i = bodyStart; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        bodyEnd = i;
        break;
      }
    }
  }
  if (bodyEnd === -1) {
    throw new Error(`Unbalanced braces: block for selector "${selector}" never closes`);
  }

  const body = css.slice(bodyStart, bodyEnd);
  const varPattern = /--([\w-]+)\s*:\s*([^;]+);/g;
  return Object.fromEntries(
    [...body.matchAll(varPattern)]
      .filter((match) => match[1] !== undefined && match[2] !== undefined)
      .map((match) => [match[1] as string, (match[2] as string).trim()]),
  );
}
