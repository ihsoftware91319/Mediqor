import { Marked, type Tokens } from 'marked';

/** Link and image targets allowed in content: web, email, phone and same-site links. */
export function safeHref(href: string): string | null {
  const h = href.trim();
  // Look at the URL the way a browser will: entities decoded, and tabs, newlines and
  // control characters dropped (browsers ignore them, so "java&#9;script:" still runs).
  const n = h
    .replace(/&#x([0-9a-f]+);?/gi, (_, x) => String.fromCodePoint(parseInt(x, 16) || 0))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d) || 0))
    .replace(/&colon;?/gi, ':')
    .replace(/&[a-z]+;?/gi, '')
    .replace(/[\u0000- \u007f-\u009f]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(n);
  if (scheme) return /^(https?|mailto|tel)$/i.test(scheme[1]) ? h : null;
  // Protocol-relative links ("//evil.com", "/\evil.com") leave the site.
  if (/^[/\\]{2}/.test(n)) return null;
  // Relative links: "/path", "#anchor", "?query", "page".
  return h;
}

const md = new Marked({
  gfm: true,
  breaks: false,
  walkTokens(token) {
    if (token.type === 'link' || token.type === 'image') {
      const t = token as Tokens.Link | Tokens.Image;
      t.href = safeHref(t.href) ?? '#';
    }
  },
});

/**
 * Render Markdown written by admins. Raw HTML is escaped (only "<" needs
 * escaping to stop tags; ">" is left alone so blockquotes work) and link
 * targets are limited to safe schemes, so content can never inject scripts.
 * Used by the public site and the admin preview, so both look the same.
 */
export function renderMarkdown(source: string): string {
  const escaped = (source || '')
    // Keep <https://…> and <mailto:…> autolinks working: turn them into bare URLs first.
    .replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/gi, '$1')
    .replace(/</g, '&lt;');
  const html = md.parse(escaped, { async: false }) as string;
  // Make external links open safely in a new tab.
  return html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
}
