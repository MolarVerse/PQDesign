import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = JSON.parse(
  readFileSync(new URL("../tokens.json", import.meta.url), "utf8"),
) as {
  color: Record<string, string>;
  "color-dark": Record<string, string>;
  code: Record<string, string>;
  "code-dark": Record<string, string>;
};

function channel(hex: string, offset: number): number {
  const srgb = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new Error(`Expected 6-digit hex color, got ${hex}`);
  }
  return (
    0.2126 * channel(hex, 1) +
    0.7152 * channel(hex, 3) +
    0.0722 * channel(hex, 5)
  );
}

function contrast(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const TEXT_PAIRS: readonly (readonly [string, string])[] = [
  ["ink", "background"],
  ["ink", "surface"],
  ["ink", "surface-subtle"],
  ["ink-soft", "background"],
  ["ink-soft", "surface"],
  ["ink-soft", "surface-subtle"],
  ["muted", "background"],
  ["muted", "surface"],
  ["muted", "surface-subtle"],
  ["accent", "surface"],
  ["on-selected", "selected"],
  ["on-accent-soft", "accent-soft"],
  ["background", "ink"],
  ["on-accent", "accent"],
  ["accent-dark", "surface"],
  ["accent-dark", "background"],
  ["ink", "selected"],
  ["danger", "danger-soft"],
  ["success", "success-soft"],
  ["warning", "warning-soft"],
];

const UI_PAIRS: readonly (readonly [string, string])[] = [
  ["border-strong", "background"],
  ["border-strong", "surface"],
  ["border-strong", "surface-subtle"],
  ["focus", "background"],
  ["focus", "surface"],
  ["focus", "surface-subtle"],
];

describe("tokens", () => {
  it("defines matching keys for light and dark palettes", () => {
    expect(Object.keys(tokens["color-dark"])).toEqual(Object.keys(tokens.color));
    expect(Object.keys(tokens["code-dark"])).toEqual(Object.keys(tokens.code));
  });

  for (const [name, palette] of [
    ["light", tokens.color],
    ["dark", tokens["color-dark"]],
  ] as const) {
    it(`meets WCAG AA text contrast in the ${name} palette`, () => {
      for (const [fg, bg] of TEXT_PAIRS) {
        expect(
          contrast(palette[fg], palette[bg]),
          `${name}: ${fg} (${palette[fg]}) on ${bg} (${palette[bg]})`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`meets WCAG AA UI contrast in the ${name} palette`, () => {
      for (const [fg, bg] of UI_PAIRS) {
        expect(
          contrast(palette[fg], palette[bg]),
          `${name}: ${fg} (${palette[fg]}) on ${bg} (${palette[bg]})`,
        ).toBeGreaterThanOrEqual(3);
      }
    });
  }
});
