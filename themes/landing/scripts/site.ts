// Starts every shared behaviour of the theme. Every page works without JS; this only enhances the server-rendered
// markup, and each part does nothing on pages without its markup. A site calls initSite() from its own bundle entry.
import { initCopy, initMenus, initNavPin, initTheme } from "./chrome.ts";
import { initDocsNav, initToc } from "./docs.ts";
import { idle, qa } from "./dom.ts";
import { initErrorRoute } from "./error-route.ts";
import { initHero, initScrollReveal, initShine, initStepReveal, initStill } from "./motion.ts";
import { initSearch } from "./search.ts";
import { initTeamPhoto } from "./team.ts";
import { initTerminals } from "./terminal.ts";

export interface SiteOptions {
  /** The site's own hero entrance, see initHero. */
  intro?: () => void;
}

export function initSite({ intro }: SiteOptions = {}): void {
  initErrorRoute();
  initMenus(); initTheme(); initNavPin(); initCopy();
  initScrollReveal(); initShine(); initStill(); initStepReveal();
  initHero(intro);
  initTerminals(); initTeamPhoto();
  for (const n of qa("[data-dnav]")) initDocsNav(n);
  idle(() => { for (const t of qa("[data-toc]")) initToc(t); });
  initSearch();
}
