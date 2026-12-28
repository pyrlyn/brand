// Code blocks with an accessible copy button, as HTML strings: Markdown renderers need them too.
import { esc } from "./html.ts";

/** Copy button for `text`; hidden until the copy script enables it. */
const copyButton = (text: string, label: string) =>
  `<button class="copy" type="button" data-copy="${esc(text.replace(/\n$/, ""))}" hidden>
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 10.5V4a1.5 1.5 0 0 1 1.5-1.5H10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    <span class="copy__label">Copy</span><span class="sr-only"> ${esc(label)}</span>
  </button>`;

/** Code block with an accessible copy button (button stays hidden until JS enables it). */
export function codeBlock(text: string, lang = "bash", label = "command"): string {
  const lines = text.replace(/\n$/, "").split("\n").map((line) => {
    const m = line.match(/^(.*?)(\s+#\s.*)$/);
    const body = m ? `${esc(m[1])}<span class="tok-c">${esc(m[2])}</span>` : esc(line);
    return lang === "text" ? body : `<span class="tok-p" aria-hidden="true">$ </span>${body}`;
  });
  return `<div class="codeblock">
  <pre class="code" tabindex="0" role="group" aria-label="${esc(label)}"><code data-lang="${esc(lang)}">${lines.join("\n")}</code></pre>
  ${copyButton(text, label)}
</div>`;
}

const SHELL = new Set(["bash", "sh", "shell", "zsh", "console", "powershell", "ps1", "pwsh"]);

/** Docs code block: shell prompts only for shell languages, a language tag, and the shared copy button. */
export function docCodeBlock(text: string, lang = ""): string {
  const shell = SHELL.has(lang);
  const lines = text.replace(/\n$/, "").split("\n").map((line) => {
    if (!shell) return esc(line);
    if (/^\s*#/.test(line)) return `<span class="tok-c">${esc(line)}</span>`;
    const m = line.match(/^(.*?)(\s+#\s.*)$/);
    return m ? `${esc(m[1])}<span class="tok-c">${esc(m[2])}</span>` : esc(line);
  });
  const label = lang ? `${lang} code` : "code";
  return `<div class="codeblock codeblock--doc"${lang ? ` data-lang="${esc(lang)}"` : ""}>
  <pre class="code" tabindex="0" role="group" aria-label="${esc(label)}"><code>${lines.join("\n")}</code></pre>
  ${copyButton(text, label)}
</div>`;
}
