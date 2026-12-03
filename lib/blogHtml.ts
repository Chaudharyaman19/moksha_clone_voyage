/**
 * Server-safe clean-up for blog HTML saved from the admin editor.
 *
 * Posts written before the editor cleaned pasted content still carry Word / Google Docs /
 * web-page markup: inline backgrounds and colours on tables, line-height and margins that
 * double the spacing, empty paragraphs, font-size spans that break the heading scale.
 * This strips that presentation markup so `.blog-content` CSS alone decides how a post
 * looks: one heading scale, single spacing, plain tables.
 */

const KEEP_ALIGN = /text-align\s*:\s*(center|right|justify)/i;

/** Drop every attribute except the ones listed, keep `text-align` out of a style attribute. */
function cleanAttributes(tag: string, attrs: string): string {
  const name = tag.toLowerCase();
  const keep: string[] = [];
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrs))) {
    const attr = m[1].toLowerCase();
    const raw = m[2] ?? "";
    const value = raw.replace(/^["']|["']$/g, "");
    if ((attr === "href" || attr === "src") && /^\s*(javascript|vbscript|data:text)/i.test(value)) continue;
    if (attr === "style") {
      const align = value.match(KEEP_ALIGN);
      if (align && /^(p|h[1-6]|li|td|th|blockquote|div)$/.test(name)) keep.push(`style="text-align:${align[1].toLowerCase()}"`);
      continue;
    }
    const allowed =
      (name === "a" && ["href", "target", "rel", "title"].includes(attr)) ||
      (name === "img" && ["src", "alt", "title", "loading"].includes(attr)) ||
      ((name === "td" || name === "th") && ["colspan", "rowspan"].includes(attr)) ||
      (name === "iframe" && ["src", "title", "allow", "allowfullscreen", "frameborder"].includes(attr)) ||
      (name === "ol" && ["start", "type"].includes(attr));
    if (allowed) keep.push(raw ? `${attr}=${raw.startsWith('"') || raw.startsWith("'") ? raw : `"${raw}"`}` : attr);
  }
  return keep.length ? " " + keep.join(" ") : "";
}

export function cleanBlogHtml(input: string | null | undefined): string {
  if (!input) return "";
  let html = String(input);

  // Plain text (no tags): one paragraph per non-empty line.
  if (!/<[a-z!/][^>]*>/i.test(html)) {
    return html
      .split(/\r?\n/)
      .map((l) => l.replace(/[ \t ]+/g, " ").trim())
      .filter(Boolean)
      .map((l) => `<p>${l.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;")}</p>`)
      .join("");
  }

  html = html
    // Word / Docs noise
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(style|script|title|xml|meta|link|colgroup)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(meta|link|col)\b[^>]*\/?>/gi, "")
    .replace(/<\/?o:p\b[^>]*>/gi, "")
    .replace(/<\/?(html|head|body)\b[^>]*>/gi, "");

  // Google Docs wraps the whole paste in <b style="font-weight:normal" id="docs-internal-guid-…">.
  const docsWrap = /<b\b[^>]*id=["']docs-internal-guid[^"']*["'][^>]*>/i;
  if (docsWrap.test(html)) {
    html = html.replace(docsWrap, "");
    const last = html.toLowerCase().lastIndexOf("</b>");
    if (last >= 0) html = html.slice(0, last) + html.slice(last + 4);
  }

  // Styled spans (Docs/Word express bold/italic this way) -> semantic tags, before styles are dropped.
  const inner = "((?:(?!<\\/?span\\b)[\\s\\S])*)";
  html = html
    .replace(new RegExp(`<span\\b[^>]*font-weight\\s*:\\s*(?:bold|[6-9]00)[^>]*>${inner}<\\/span>`, "gi"), "<strong>$1</strong>")
    .replace(new RegExp(`<span\\b[^>]*font-style\\s*:\\s*italic[^>]*>${inner}<\\/span>`, "gi"), "<em>$1</em>");

  html = html
    // presentational wrappers carry nothing once styles are gone
    .replace(/<\/?(span|font)\b[^>]*>/gi, "")
    .replace(/<(\/?)b(\s[^>]*)?>/gi, "<$1strong>")
    .replace(/<(\/?)i(\s[^>]*)?>/gi, "<$1em>")
    // every remaining tag: whitelist attributes
    .replace(/<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)(\/?)>/g, (_m, tag: string, attrs: string, self: string) =>
      `<${tag.toLowerCase()}${cleanAttributes(tag, attrs)}${self ? " /" : ""}>`
    )
    // a <div> holding only inline content is a paragraph; any other <div> is just a wrapper
    .replace(/<div\b([^>]*)>((?:(?!<\/?(?:div|p|h[1-6]|ul|ol|li|table|blockquote|figure|pre)\b)[\s\S])*)<\/div>/gi, "<p$1>$2</p>")
    .replace(/<\/?div\b[^>]*>/gi, "")
    // a list / table / heading can't sit inside a paragraph (Chrome's list command does that)
    .replace(/<p\b[^>]*>\s*(<(ul|ol|table|h[1-6]|blockquote)\b[\s\S]*?<\/\2>)\s*<\/p>/gi, "$1")
    // a lone paragraph inside a table cell only adds margins
    .replace(/(<t[dh]\b[^>]*>)\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*(<\/t[dh]>)/gi, "$1$2$3")
    // spacing: no double spaces, no empty blocks, no stacked line breaks
    .replace(/&nbsp;|&#160;| /g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/(<(p|h[1-6]|li|blockquote|td|th)\b[^>]*>)\s+/gi, "$1")
    .replace(/\s+(<\/(p|h[1-6]|li|blockquote|td|th)>)/gi, "$1")
    .replace(/(?:<br\s*\/?>\s*)+(<\/(p|h[1-6]|li|blockquote)>)/gi, "$1")
    .replace(/(<(p|h[1-6]|li|blockquote)\b[^>]*>)(?:\s*<br\s*\/?>)+/gi, "$1")
    .replace(/(<br\s*\/?>\s*){2,}/gi, "<br>")
    // a <br> between two blocks is an extra blank line
    .replace(/(<\/(?:p|h[1-6]|ul|ol|table|blockquote|div|figure)>)\s*(?:<br\s*\/?>\s*)+/gi, "$1")
    .replace(/^\s*(?:<br\s*\/?>\s*)+/i, "")
    .replace(/<(p|h[1-6]|blockquote|strong|em|u|s)\b[^>]*>(?:\s|<br\s*\/?>)*<\/\1>/gi, "")
    .replace(/<(p|h[1-6]|blockquote|strong|em|u|s)\b[^>]*>(?:\s|<br\s*\/?>)*<\/\1>/gi, "")
    .replace(/<div\b[^>]*>(?:\s|<br\s*\/?>)*<\/div>/gi, "")
    .replace(/\n{2,}/g, "\n")
    .trim();

  return html;
}
