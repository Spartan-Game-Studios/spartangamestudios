import { describe, expect, it } from 'vitest';
import { parseBody, sectionsOf } from './sections';

describe('parseBody', () => {
  it('treats "## " entries as headings and the rest as paragraphs', () => {
    const blocks = parseBody(['Intro.', '## Why we built it', 'Because.']);
    expect(blocks).toEqual([
      { kind: 'paragraph', text: 'Intro.' },
      { kind: 'heading', id: 'why-we-built-it', text: 'Why we built it' },
      { kind: 'paragraph', text: 'Because.' },
    ]);
  });

  it('gives repeated headings unique anchors', () => {
    const ids = sectionsOf(parseBody(['## Results', '## Results', '## Résults'])).map((s) => s.id);
    expect(ids).toEqual(['results', 'results-2', 'results-3']);
  });

  it('leaves a body without headings as paragraphs only', () => {
    expect(sectionsOf(parseBody(['One.', 'Two.']))).toEqual([]);
  });
});
