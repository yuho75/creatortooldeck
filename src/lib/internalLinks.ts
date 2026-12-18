export interface InternalLinkTarget {
  title: string;
  relativePath: string;
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Replaces Gemini's verified [[LINK:index|anchor text]] placeholders with real,
 * domain-agnostic relative <a href="..."> links.
 *
 * Strict safety guarantees:
 * - Only accepts numeric indices that exist in `targets` (0% hallucinated URLs).
 * - Deduplicates target URLs (each target linked at most once in body text).
 * - Caps total inline links at `maxLinks` (default 4) so articles stay clean & non-spammy.
 * - Any invalid, duplicate, or excess token cleanly unwraps to plain anchor text (never leaves raw brackets).
 */
export function resolveInlineInternalLinks(
  html: string,
  targets: InternalLinkTarget[],
  mode: "blogger" | "site2",
  maxLinks = 4
): string {
  const usedPaths = new Set<string>();
  let appliedCount = 0;

  // Match [[LINK:3|표시할 단어]] with optional whitespace
  const tokenRegex = /\[\[\s*LINK\s*:\s*(\d+)\s*\|\s*([^\]]+?)\s*\]\]/gi;

  const replaced = html.replace(tokenRegex, (_full, rawIdx: string, rawAnchor: string) => {
    const anchor = rawAnchor.trim();
    if (!anchor) return "";

    const idx = Number.parseInt(rawIdx, 10);
    const target = Number.isInteger(idx) && idx >= 0 && idx < targets.length ? targets[idx] : null;

    if (!target || appliedCount >= maxLinks || usedPaths.has(target.relativePath)) {
      return anchor;
    }

    // Guard against clunky copy-pasted full article titles inside body sentences
    const maxAnchorLen = mode === "blogger" ? 24 : 42;
    const looksLikeFullTitle =
      anchor.length > maxAnchorLen ||
      anchor === target.title.trim() ||
      /[!?|]/.test(anchor);
    if (looksLikeFullTitle) {
      return anchor;
    }

    usedPaths.add(target.relativePath);
    appliedCount += 1;

    const href = escapeAttr(target.relativePath);
    return `<a href="${href}" style="color:#2563eb;text-decoration:underline;text-underline-offset:3px;font-weight:600;">${anchor}</a>`;
  });

  // Safety sweep: unwrap any slightly malformed [[LINK:...|text]] if Gemini ever produced non-numeric index
  let finalHtml = replaced.replace(/\[\[\s*LINK\s*:[^|\]]*\|\s*([^\]]+?)\s*\]\]/gi, "$1");

  // Site 2 guarantee: ensure the primary calculator target (targets[0]) is ALWAYS linked in-body
  if (mode === "site2" && targets[0] && !usedPaths.has(targets[0].relativePath)) {
    const primaryHref = escapeAttr(targets[0].relativePath);
    const shortLabel = targets[0].title.replace(/\s*\(Free Tool\)\s*/i, "").trim();
    const fallbackNote = `<p>Want to test your own numbers right now? Open our free <a href="${primaryHref}" style="color:#2563eb;text-decoration:underline;text-underline-offset:3px;font-weight:600;">${shortLabel}</a> to run instant side-by-side profit scenarios in your browser.</p>`;
    const firstH2 = finalHtml.indexOf("<h2>");
    if (firstH2 !== -1) {
      finalHtml = `${finalHtml.slice(0, firstH2)}${fallbackNote}\n${finalHtml.slice(firstH2)}`;
    } else {
      finalHtml = `${finalHtml}\n${fallbackNote}`;
    }
  }

  return finalHtml;
}
