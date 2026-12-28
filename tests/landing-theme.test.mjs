import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { SITE_PARTS } from "../build.mjs";
import { pack } from "../themes/landing/lib/bento.ts";
import { codeBlock, docCodeBlock } from "../themes/landing/lib/code-block.ts";
import { esc, jsString } from "../themes/landing/lib/html.ts";
import { iconSvg } from "../themes/landing/lib/icons.ts";
import { minifyCss } from "../themes/landing/lib/minify.ts";
import { basePathOf } from "../themes/landing/scripts/base-path.ts";
import { highlight } from "../themes/landing/scripts/search.ts";

const theme = join(dirname(fileURLToPath(import.meta.url)), "..", "themes/landing");
const read = (rel) => readFileSync(join(theme, rel), "utf8");

test("the bundle starts with the tokens and takes no part twice", () => {
  assert.equal(SITE_PARTS[0], "tokens.css");
  assert.equal(new Set(SITE_PARTS).size, SITE_PARTS.length);
});

test("the light theme comes after every part it recolours", () => {
  const light = SITE_PARTS.indexOf("site/light.css");
  for (const name of ["components.css", "site/code.css", "site/nav.css", "site/hero.css", "site/cards.css", "site/menu.css", "site/search.css"]) {
    assert.ok(SITE_PARTS.indexOf(name) < light, name);
  }
});

test("every custom property the shared CSS reads is defined, set by a page or has a fallback", () => {
  const css = readdirSync(join(theme, "site")).map((f) => read(`site/${f}`)).join("\n") + read("tokens.css") + read("components.css");
  const scripts = readdirSync(join(theme, "scripts")).map((f) => read(`scripts/${f}`)).join("\n");
  const markup = readdirSync(join(theme, "astro")).map((f) => read(`astro/${f}`)).join("\n");
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const m of (scripts + markup).matchAll(/["'`;](--[\w-]+)["':`]/g)) defined.add(m[1]);
  const missing = [...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]).filter((name) => !defined.has(name));
  assert.deepEqual([...new Set(missing)], []);
});

test("components import only files of this package", () => {
  for (const f of readdirSync(join(theme, "astro"))) {
    for (const [, from] of read(`astro/${f}`).matchAll(/from "([^"]+)"/g)) {
      if (from.startsWith("node:")) continue;
      assert.match(from, /^(\.\/[A-Z]\w+\.astro|\.\.\/lib\/[\w-]+\.ts)$/, `${f}: ${from}`);
      assert.doesNotThrow(() => read(join("astro", from)), `${f}: ${from}`);
    }
  }
});

test("minifyCss drops comments and whitespace but keeps strings and descendant colons", () => {
  assert.equal(minifyCss("a :hover {}"), "a :hover{}");
  assert.equal(minifyCss("a  >  b {\n  color: red ;\n  /* c */ content: \"x  y\";\n}\n"), 'a>b{color:red;content:"x  y"}');
});

test("search highlight marks every case-insensitive match and escapes the rest", () => {
  assert.equal(highlight("Tool <docs> tool", "TOOL"), "<mark>Tool</mark> &lt;docs&gt; <mark>tool</mark>");
  assert.equal(highlight("a & b", "  "), "a &amp; b");
});

test("basePathOf reads the base path from the bundle URL", () => {
  assert.equal(basePathOf("https://pyrlyn.dev/_assets/site.js"), "/");
  assert.equal(basePathOf("https://pyrlyn.dev/landing/_assets/site.js"), "/landing/");
  assert.equal(basePathOf("https://example.com/a/b/_assets/site.js"), "/a/b/");
  assert.equal(basePathOf("not a url"), "/");
});

test("esc and jsString", () => {
  assert.equal(esc('<a href="x">&</a>'), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  assert.equal(jsString("</script>"), '"\\u003c/script>"');
});

test("codeBlock adds a prompt to commands only and copies the text without the last newline", () => {
  const html = codeBlock("tool <x> # note\n");
  assert.match(html, /<span class="tok-p" aria-hidden="true">\$ <\/span>tool &lt;x&gt;<span class="tok-c"> # note<\/span>/);
  assert.match(html, /data-copy="tool &lt;x&gt; # note"/);
  assert.doesNotMatch(codeBlock("plain", "text"), /tok-p/);
});

test("docCodeBlock highlights comments in shell languages only", () => {
  assert.match(docCodeBlock("# setup\nls", "sh"), /<span class="tok-c"># setup<\/span>\nls/);
  assert.match(docCodeBlock("# title", "md"), /<code># title<\/code>/);
  assert.match(docCodeBlock("x"), /<div class="codeblock codeblock--doc">/);
});

test("an unknown icon falls back to the sparkle", () => {
  assert.equal(iconSvg("no-such-icon"), iconSvg("sparkle"));
  assert.notEqual(iconSvg("check"), iconSvg("sparkle"));
});

test("pack leaves no hole at the end of a row and never exceeds the columns", () => {
  const tiles = pack([[2, 1], [1, 2], [1, 1]], 3);
  assert.deepEqual(tiles, [{ w: 2, h: 1, r: 0, c: 0 }, { w: 1, h: 2, r: 0, c: 2 }, { w: 2, h: 1, r: 1, c: 0 }]);
  assert.deepEqual(pack([[5, 1]], 2), [{ w: 2, h: 1, r: 0, c: 0 }]);
});
