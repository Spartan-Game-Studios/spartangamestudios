/**
 * A post body is plain strings. An entry that starts with "## " is a section
 * heading; everything else is a paragraph. Headings feed the post's table of
 * contents, so a long post can be skimmed and jumped through.
 */
export type PostBlock =
  { kind: 'heading'; id: string; text: string } | { kind: 'paragraph'; text: string };

export interface PostSection {
  id: string;
  text: string;
}

const HEADING_PREFIX = '## ';

function anchorId(text: string): string {
  const id = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return id || 'section';
}

export function parseBody(body: string[]): PostBlock[] {
  const used = new Map<string, number>();
  return body.map((entry) => {
    if (!entry.startsWith(HEADING_PREFIX)) return { kind: 'paragraph', text: entry };
    const text = entry.slice(HEADING_PREFIX.length).trim();
    const base = anchorId(text);
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    return { kind: 'heading', id: seen ? `${base}-${seen + 1}` : base, text };
  });
}

export function sectionsOf(blocks: PostBlock[]): PostSection[] {
  return blocks.flatMap((block) =>
    block.kind === 'heading' ? [{ id: block.id, text: block.text }] : [],
  );
}
