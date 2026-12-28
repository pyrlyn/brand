// The theme's stylesheets as minified strings, to inline into each page: first paint then needs no stylesheet request.
// A site adds its own rules after SITE_CSS; docs pages add DOCS_CSS last.
import docsCss from "../../../dist/landing/docs.css?raw";
import siteCss from "../../../dist/landing/site.css?raw";
import supportCss from "../../../dist/landing/support.css?raw";
import teamCss from "../../../dist/landing/team.css?raw";
import { minifyCss } from "./minify.ts";

export const SITE_CSS = minifyCss(siteCss);
export const DOCS_CSS = minifyCss(docsCss);
/** Page styles: the support form and the team page. */
export const SUPPORT_CSS = minifyCss(supportCss);
export const TEAM_CSS = minifyCss(teamCss);
