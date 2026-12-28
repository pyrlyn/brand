#!/usr/bin/env node
// Copy logo files from this package into a static folder (e.g. Astro/Vite `public/`), for files that need a
// stable public URL (favicons, <img src>, og:image). Run it from a consumer's own build script; there is no
// postinstall hook.
//
//   pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]
//
//   <dest>     target folder; each set lands in <dest>/<set>/ (created if missing)
//   set        logo sets: pyrlyn, listepo (dist/logo/<set>/) and the brands built here, mailune
//              (dist/brands/<brand>/logo/); default: all
//   --favicon  also copy the image <set>/<file> to <dest>/favicon.svg (or .png, by the source extension)
//
// Example (package.json): "prebuild": "pyrlyn-brand-copy public pyrlyn --favicon listepo/listepo-favicon.svg"
import { copyFileSync, mkdirSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { dirname, extname, join, resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ranAsScript } from "../scripts/cli.mjs";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const dirsIn = (d) => (existsSync(d) ? readdirSync(d).filter((x) => statSync(join(d, x)).isDirectory()) : []);
// set name -> folder with its files
const SETS = Object.fromEntries([
  ...dirsIn(join(dist, "logo")).map((s) => [s, join(dist, "logo", s)]),
  ...dirsIn(join(dist, "brands")).filter((b) => existsSync(join(dist, "brands", b, "logo"))).map((b) => [b, join(dist, "brands", b, "logo")]),
]);

// The usage check used to live in the script body, which exits the process. Tests call this instead.
export function parseCopyArgs(argv) {
  const args = [...argv];
  const fi = args.indexOf("--favicon");
  const favicon = fi >= 0 ? args.splice(fi, 2)[1] : null;
  const [dest, ...wanted] = args;
  if (!dest || (fi >= 0 && !favicon)) return null;
  return { dest, wanted, favicon };
}

// Empty `wanted` means every set that dist/ currently ships.
export function selectSets(wanted, known) {
  return wanted.length ? wanted : known;
}

export function unknownSetMessage(set, known) {
  if (known.includes(set)) return null;
  return `unknown logo set "${set}" (have: ${known.join(", ")})`;
}

// `<set>/<file>` as the CLI splits it. The file part is still joined onto the set directory by the caller.
export function faviconParts(favicon) {
  const [set, ...rest] = favicon.split("/");
  if (!set || rest.length === 0 || [set, ...rest].some((part) => !part || part === "." || part === ".." || /[\\:\0]/.test(part))) return null;
  return { set, file: rest.join("/") };
}

// Logo sets also hold docs (logo/pyrlyn/README.md); only image assets belong in a public folder.
export const isLogoAsset = (name) => /\.(svg|png|gif|ico|webp|jpe?g|avif)$/i.test(name);

if (ranAsScript(import.meta.url)) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log("usage: pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]");
    process.exit(0);
  }
  const unknownOption = argv.find((a) => a.startsWith("-") && a !== "--favicon");
  if (unknownOption) {
    console.error(`unknown option: ${unknownOption}`);
    console.error("usage: pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]");
    process.exit(2);
  }
  const parsed = parseCopyArgs(argv);
  if (!parsed) {
    console.error("usage: pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]");
    process.exit(2);
  }
  const { dest, wanted, favicon } = parsed;
  const all = Object.keys(SETS);
  const sets = selectSets(wanted, all);
  let faviconSource;
  if (favicon) {
    const parts = faviconParts(favicon);
    if (!parts || !Object.hasOwn(SETS, parts.set) || !isLogoAsset(parts.file)) {
      console.error(`invalid favicon: ${favicon}`); process.exit(1);
    }
    try {
      const base = realpathSync(SETS[parts.set]);
      faviconSource = realpathSync(join(base, parts.file));
      const rel = relative(base, faviconSource);
      if (!rel || rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel) || !isLogoAsset(faviconSource) || !statSync(faviconSource).isFile()) {
        console.error(`invalid favicon: ${favicon}`); process.exit(1);
      }
    } catch {
      console.error(`no such logo file: ${favicon}`); process.exit(1);
    }
  }
  // Check every set before the first copy, so a typo leaves no half-filled destination.
  for (const set of sets) {
    const message = unknownSetMessage(set, all);
    if (message) { console.error(message); process.exit(1); }
  }
  let n = 0;
  for (const set of sets) {
    const to = resolve(dest, set);
    try {
      mkdirSync(to, { recursive: true });
      for (const f of readdirSync(SETS[set])) {
        if (!isLogoAsset(f) || !statSync(join(SETS[set], f)).isFile()) continue;
        copyFileSync(join(SETS[set], f), join(to, f));
        n++;
      }
    } catch (e) {
      console.error(`cannot write ${to}: ${e.code ?? e.message}`);
      process.exit(1);
    }
  }
  if (faviconSource) {
    const faviconDest = resolve(dest, `favicon${extname(faviconSource)}`);
    try {
      mkdirSync(resolve(dest), { recursive: true });
      copyFileSync(faviconSource, faviconDest);
    } catch (e) {
      console.error(`cannot write ${faviconDest}: ${e.code ?? e.message}`);
      process.exit(1);
    }
    n++;
  }
  if (n === 0) { console.error("no logo files to copy; rebuild or reinstall the package"); process.exit(1); }
  console.log(`pyrlyn-brand-copy: ${n} files -> ${dest}`);
}
