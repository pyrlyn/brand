// Escaping for markup and inline scripts written as strings.

/** Attribute/text escape (& < > " only). */
export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A JS string literal that is safe inside an inline <script>. */
export const jsString = (s: string) => JSON.stringify(s).replace(/</g, "\\u003c");
