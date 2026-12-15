#!/usr/bin/env node
/**
 * tokens.json → src/styles/tokens.css
 *
 * Every PQ tool reads the same tokens.json: web frontends through this CSS,
 * Python/Tk/Textual apps directly from the JSON. Edit the JSON, run
 * `npm run tokens`, commit both.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens.json"), "utf8"));

const colorLines = (palette, indent) =>
  Object.entries(palette).map(
    ([name, value]) => `${indent}--${name === "focus" ? "focus-color" : name}: ${value};`,
  );

const codeLines = (palette, indent) =>
  Object.entries(palette).map(([name, value]) => `${indent}--code-${name}: ${value};`);

const lines = [
  "/* Generated from tokens.json by scripts/build-tokens.mjs — do not edit. */",
  `/* ${tokens.name}: ${tokens.description} */`,
  ":root {",
  "  color-scheme: light;",
  `  --mono: ${tokens.font.mono};`,
  ...colorLines(tokens.color, "  "),
];

for (const group of ["shape", "space"]) {
  for (const [name, value] of Object.entries(tokens[group])) {
    lines.push(`  --${name}: ${value};`);
  }
}
for (const [name, value] of Object.entries(tokens.type)) {
  lines.push(`  --type-${name}: ${value};`);
}
lines.push(
  ...codeLines(tokens.code, "  "),
  "}",
  "",
  ':root[data-theme="dark"] {',
  "  color-scheme: dark;",
  ...colorLines(tokens["color-dark"], "  "),
  ...codeLines(tokens["code-dark"], "  "),
  "}",
  "",
  "@media (prefers-color-scheme: dark) {",
  '  :root:not([data-theme="light"]) {',
  "    color-scheme: dark;",
  ...colorLines(tokens["color-dark"], "    "),
  ...codeLines(tokens["code-dark"], "    "),
  "  }",
  "}",
  "",
);

writeFileSync(join(root, "src/styles/tokens.css"), lines.join("\n"));
console.log("wrote src/styles/tokens.css");
