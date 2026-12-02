import { renderMarkdown } from '@/lib/markdown';

export default function Prose({ md, className = '' }: { md: string; className?: string }) {
  return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: renderMarkdown(md) }} />;
}
