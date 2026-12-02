import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

/**
 * Render Markdown written by admins. Raw HTML is escaped so content
 * can never inject scripts into public pages.
 */
export function renderMarkdown(md: string): string {
  const escaped = (md || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = marked.parse(escaped, { async: false }) as string;
  // Make external links open safely in a new tab.
  return html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
}
