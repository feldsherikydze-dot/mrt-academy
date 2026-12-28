import { useMemo } from 'react';
import { marked } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

export function Markdown({ md }: { md: string }) {
  const html = useMemo(() => marked.parse(md, { async: false }) as string, [md]);
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
