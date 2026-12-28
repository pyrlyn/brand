// Pyrlyn Prompt logo, inlined so the text takes the page colour and the cursor takes the page accent.
import lockupSvg from "../../../logo/pyrlyn/pyrlyn-lockup-on-dark.svg?raw";
import markSvg from "../../../logo/pyrlyn/pyrlyn-mark-on-dark.svg?raw";

const inner = (svg: string) =>
  svg.trim()
    .replace(/^<svg[^>]*>|<\/svg>$/g, "")
    .replace(/#F4F2ED/gi, "currentColor")
    .replace(/<path fill="(#4C8DFF)"/gi, '<path class="brand__cursor" fill="$1"')
    .replace(/#4C8DFF/gi, "var(--accent)");

export const LOGO_LOCKUP = inner(lockupSvg);
export const LOGO_MARK = inner(markSvg);
