import assert from "node:assert/strict";
import test from "node:test";
import {
  cpSync, existsSync, readFileSync, mkdtempSync, readdirSync, realpathSync, rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function fixture(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "brand-qa-sweep-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const f of ["bin", "scripts", "dist"]) {
    cpSync(join(root, f), join(dir, f), { recursive: true });
  }
  const cli = join(dir, "bin/pyrlyn-brand-copy.mjs");
  return {
    dir,
    run: (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8" }),
  };
}

for (const flag of ["--help", "-h"]) {
  test(`copy CLI ${flag} prints usage and writes nothing`, (t) => {
    const { dir, run } = fixture(t);
    const result = run(flag);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /usage: pyrlyn-brand-copy/);
    assert.deepEqual(readdirSync(dir).sort(), ["bin", "dist", "scripts"]);
  });
}

test("copy CLI rejects an unknown option instead of using it as the destination", (t) => {
  const { dir, run } = fixture(t);
  const result = run("--favicon=pyrlyn/pyrlyn-favicon.svg");
  assert.equal(result.status, 2, result.stdout + result.stderr);
  assert.match(result.stderr, /unknown option/);
  assert.deepEqual(readdirSync(dir).sort(), ["bin", "dist", "scripts"]);
});

test("copy CLI reports a destination that is a file without a stack trace", (t) => {
  const { dir, run } = fixture(t);
  const result = run(join(dir, "bin/pyrlyn-brand-copy.mjs"), "pyrlyn");
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /cannot write/);
  assert.doesNotMatch(result.stderr, /at .*\.mjs:/);
});

test("copy CLI does not copy logo README.md into the destination", (t) => {
  const { dir, run } = fixture(t);
  assert.equal(existsSync(join(dir, "dist/logo/pyrlyn/README.md")), true);
  const result = run(join(dir, "public"), "pyrlyn");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(join(dir, "public/pyrlyn/pyrlyn-favicon.svg")), true);
  assert.equal(existsSync(join(dir, "public/pyrlyn/README.md")), false);
});

test("mailune tokens.css defines --pyr-ring in every theme block", () => {
  const css = readFileSync(join(root, "dist/brands/mailune/tokens.css"), "utf8");
  const blocks = css.split("}").filter((b) => b.includes("color-scheme:"));
  assert.equal(blocks.length, 3);
  const ring = "--pyr-ring: 0 0 0 2px var(--pyr-bg), " +
    "0 0 0 4px var(--pyr-focus, var(--pyr-accent));";
  for (const b of blocks) assert.ok(b.includes(ring), `theme block without --pyr-ring:\n${b}`);
});
