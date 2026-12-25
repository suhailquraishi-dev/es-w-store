/* Allowlist HTML sanitizer for provider product descriptions (PRD §17). Server-only.

   Keeps a small set of formatting tags, drops every attribute except a safe http(s) href on
   <a> (rendered with rel="noopener noreferrer nofollow" target="_blank"), and removes
   script/style/iframe and similar elements together with their contents. Text is escaped. */

import { Parser } from "htmlparser2";

const ALLOWED = new Set(["p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "u", "h3", "h4", "h5", "a", "span", "div"]);
const VOID = new Set(["br"]);
/** Elements whose contents are dropped too, not just the tags. */
const DROP_WITH_CONTENT = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "form", "textarea", "select"]);
/** Headings from the provider are demoted so they never outrank the page's own h1/h2. */
const RENAME: Record<string, string> = { h1: "h3", h2: "h3", div: "p" };

const escapeText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, "&quot;");

function safeHref(href: string | undefined): string | null {
  if (!href) return null;
  try {
    const u = new URL(href.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return "";
  let out = "";
  let dropDepth = 0;
  /* One entry per open tag: the tag we emitted, "" for an unwrapped/void one, or DROPPED
     for one that raised dropDepth, so only those lower it again. */
  const DROPPED = "\u0000";
  const stack: string[] = [];

  const parser = new Parser(
    {
      onopentag(rawName, attrs) {
        const name = rawName.toLowerCase();
        if (dropDepth > 0 || DROP_WITH_CONTENT.has(name)) {
          dropDepth++;
          stack.push(DROPPED);
          return;
        }
        const tag = RENAME[name] ?? name;
        if (!ALLOWED.has(tag)) {
          stack.push(""); // unwrap: keep the text, drop the tag
          return;
        }
        if (tag === "a") {
          const href = safeHref(attrs.href);
          if (!href) {
            stack.push("");
            return;
          }
          out += `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer nofollow">`;
        } else {
          out += `<${tag}>`;
        }
        stack.push(VOID.has(tag) ? "" : tag);
      },
      ontext(text) {
        if (dropDepth === 0) out += escapeText(text);
      },
      onclosetag() {
        const tag = stack.pop();
        if (tag === DROPPED) {
          dropDepth = Math.max(0, dropDepth - 1);
          return;
        }
        if (tag) out += `</${tag}>`;
      },
    },
    { decodeEntities: true, lowerCaseTags: true },
  );
  parser.write(input);
  parser.end();
  return out.trim();
}
