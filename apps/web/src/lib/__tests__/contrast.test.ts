import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contrastRatio, extractCssVariables, parseHslToken } from "../contrast";

const cssPath = resolve(dirname(fileURLToPath(import.meta.url)), "../../index.css");
const css = readFileSync(cssPath, "utf-8");

interface ContrastPair {
  fg: string;
  bg: string;
  minimum: number;
}

// WCAG AA: 4.5:1 for normal text, 3:1 for large text / UI components.
const PAIRS: readonly ContrastPair[] = [
  { fg: "foreground", bg: "background", minimum: 4.5 },
  { fg: "muted-foreground", bg: "background", minimum: 4.5 },
  { fg: "primary-foreground", bg: "primary", minimum: 4.5 },
  { fg: "card-foreground", bg: "card", minimum: 4.5 },
  { fg: "destructive-foreground", bg: "destructive", minimum: 4.5 }
];

const THEMES = [
  { name: "light", selector: ":root" },
  { name: "dark", selector: ".dark" }
] as const;

describe("WCAG AA contrast of semantic theme tokens", () => {
  for (const theme of THEMES) {
    describe(`${theme.name} theme (${theme.selector})`, () => {
      const vars = extractCssVariables(css, theme.selector);

      for (const pair of PAIRS) {
        it(`${pair.fg} on ${pair.bg} is at least ${pair.minimum}:1`, () => {
          const fgToken = vars[pair.fg];
          const bgToken = vars[pair.bg];
          expect(fgToken, `--${pair.fg} missing in ${theme.selector}`).toBeDefined();
          expect(bgToken, `--${pair.bg} missing in ${theme.selector}`).toBeDefined();
          if (fgToken === undefined || bgToken === undefined) return;

          const ratio = contrastRatio(parseHslToken(fgToken), parseHslToken(bgToken));
          expect(
            ratio,
            `--${pair.fg} (${vars[pair.fg]}) on --${pair.bg} (${vars[pair.bg]}) is ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(pair.minimum);
        });
      }
    });
  }
});

describe("contrast utilities", () => {
  it("computes 21:1 for black on white", () => {
    expect(contrastRatio(parseHslToken("0 0% 0%"), parseHslToken("0 0% 100%"))).toBeCloseTo(21, 1);
  });

  it("rejects malformed tokens", () => {
    expect(() => parseHslToken("oklch(0.5 0.1 200)")).toThrow(/Unparseable/);
  });
});
