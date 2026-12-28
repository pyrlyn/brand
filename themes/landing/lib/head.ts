// What the page <head> needs before first paint: the theme choice, the intro class and the font.
import { jsString } from "./html.ts";

/** Theme: a saved choice (localStorage "pyrlyn-theme") wins, otherwise the system setting; applied before first paint. */
export const themeScript = (darkBg: string) =>
  `(function(){const darkBg = ${jsString(darkBg)};\n(function(){var d=document.documentElement,s=null;try{s=localStorage.getItem("pyrlyn-theme")}catch(e){}var m=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");d.setAttribute("data-mode",m);d.dataset.darkBg=darkBg;d.style.colorScheme=m;window.__applyThemeMeta=function(m){var c=document.getElementById("meta-theme-color");if(c)c.setAttribute("content",m==="light"?"#f4f6f9":darkBg);var k=document.getElementById("meta-color-scheme");if(k)k.setAttribute("content",m)};document.addEventListener("DOMContentLoaded",function(){window.__applyThemeMeta(m)});window.__applyThemeMeta(m)})()})();`;

/** Adds the "intro" class (load entrance in site/motion.css) before first paint, only when motion is allowed. */
export const INTRO_SCRIPT = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro")`;

/**
 * Satoshi variable woff2 on the Fontshare CDN: the exact file api.fontshare.com/v2/css?f[]=satoshi@1
 * references; preloaded with an inline @font-face instead of the render-blocking Fontshare stylesheet.
 */
export const FONT_URL = "https://cdn.fontshare.com/wf/NWBQYJIM7GCZ5XWD7D26ARB3VDY55ZRT/K63EV2KZIGKLE7RANQ2U42S6SVHU5RJ7/X6XYTKIVDUW7GZTZPZNN4EUM5KH54KHF.woff2";
export const FONT_FACE_CSS = `@font-face{font-family:"Satoshi";src:url("${FONT_URL}") format("woff2");font-weight:300 900;font-style:normal;font-display:block}`;
