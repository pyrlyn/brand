// WCAG AA contrast of text on accent backgrounds, for every theme in dist/brands/*.
import assert from "node:assert/strict";
import test from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hexToRgb } from "../build.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (rel) => readFileSync(join(root, rel), "utf8");
const AA = 4.5;
const css = read("dist/base/components.css");

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const mix = (a, b, share) => a.map((v, i) => v * share + b[i] * (1 - share));

// The share of the accent in the default --pyr-accent-hover, read from the built CSS. The match also pins the
// form of the default (accent mixed with the inverse of on-accent), which hover() below evaluates.
const fallback = css.match(/background: var\(--pyr-accent-hover, color-mix\(in srgb, var\(--pyr-accent\) (\d+)%, rgb\(from var\(--pyr-on-accent, var\(--pyr-bg\)\) calc\(255 - r\) calc\(255 - g\) calc\(255 - b\)\)\)\);/);
const hover = (t) =>
  t["accent-hover"] ?? mix(t.accent, t["on-accent"].map((v) => 255 - v), Number(fallback[1]) / 100);

const themes = readdirSync(join(root, "dist/brands")).flatMap((brand) => {
  const resolved = JSON.parse(read(`dist/brands/${brand}/tokens.resolved.json`));
  return ["light", "dark"].map((scheme) => {
    const t = Object.fromEntries(
      Object.entries(resolved[scheme]).filter(([, v]) => /^#[0-9A-F]{6}$/i.test(v)).map(([k, v]) => [k, hexToRgb(v)]));
    t["on-accent"] ??= t.bg;
    t["accent-fg"] ??= t.accent;
    return [`${brand} ${scheme}`, t];
  });
});
test("light and dark set the same roles, so a nested theme inherits none from the other", () => {
  for (const brand of readdirSync(join(root, "dist/brands"))) {
    const { light, dark } = JSON.parse(read(`dist/brands/${brand}/tokens.resolved.json`));
    assert.deepEqual(Object.keys(light).sort(), Object.keys(dark).sort(), brand);
  }
});

// Not a shipped theme: a mid-tone accent with little headroom, which a hover that follows the surface breaks.
const midTone = { accent: hexToRgb("#2474E0"), "on-accent": hexToRgb("#FFFFFF") };

test("the default accent-hover mixes the accent away from on-accent", () => {
  assert.ok(fallback, "unexpected default for --pyr-accent-hover in dist/base/components.css");
});

test("primary button hover is opaque", () => {
  const rules = css.match(/\.pyr-btn--primary:hover \{[^}]*\}/g);
  assert.equal(rules.length, 2);
  for (const rule of rules) assert.doesNotMatch(rule, /-rgb/);
});

for (const [name, t] of [...themes, ["mid-tone accent", midTone]]) {
  test(`${name}: primary button text passes AA at rest and on hover, and hover is visible`, () => {
    const rest = contrast(t.accent, t["on-accent"]);
    const hovered = contrast(hover(t), t["on-accent"]);
    assert.ok(rest >= AA, `rest ${rest.toFixed(2)}`);
    assert.ok(hovered >= AA, `hover ${hovered.toFixed(2)}`);
    const change = contrast(hover(t), t.accent);
    assert.ok(change >= 1.2, `hover against rest ${change.toFixed(2)}`);
  });
}

for (const [name, t] of themes) {
  test(`${name}: the current nav item passes AA`, () => {
    assert.match(css, /\.pyr-nav-item\[aria-current="page"\] \{ background: var\(--pyr-accent-muted\); color: var\(--pyr-accent-fg,/);
    const ratio = contrast(t["accent-muted"], t["accent-fg"]);
    assert.ok(ratio >= AA, ratio.toFixed(2));
  });

  test(`${name}: text on translucent accent tints passes AA on bg, surface and surface-2`, () => {
    for (const [selector, text] of [
      [".pyr-chip[aria-pressed=\"true\"]", "accent-fg"],
      [".pyr-pill--info", "accent-fg"],
      [".pyr-table tbody tr[aria-selected=\"true\"]", "fg"],
    ]) {
      const rule = css.split("\n").find((l) => l.startsWith(`${selector} {`));
      const alpha = Number(rule?.match(/background: rgb\(var\(--pyr-accent-rgb\) \/ ([\d.]+)\)/)?.[1]);
      assert.ok(alpha > 0, `no accent tint in ${selector}`);
      for (const ground of ["bg", "surface", "surface-2"]) {
        const ratio = contrast(mix(t.accent, t[ground], alpha), t[text]);
        assert.ok(ratio >= AA, `${selector} on ${ground}: ${ratio.toFixed(2)}`);
      }
    }
  });
}
