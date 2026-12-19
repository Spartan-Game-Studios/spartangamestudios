import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PostSection } from './sections';
import styles from './TableOfContents.module.css';

/** Tracks which section heading the reader has most recently scrolled past. */
function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || ids.length === 0) return;
    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      () => {
        // The active section is the last heading above the top fifth of the viewport.
        const line = window.innerHeight * 0.2;
        let current = headings[0]?.id;
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top <= line) current = heading.id;
        }
        setActive(current);
      },
      { rootMargin: '0px 0px -80% 0px', threshold: [0, 1] },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

interface TableOfContentsProps {
  sections: PostSection[];
  /** sidebar: sticky list beside the text; inline: a collapsible block above it. */
  variant: 'sidebar' | 'inline';
}

export function TableOfContents({ sections, variant }: TableOfContentsProps) {
  const { t } = useTranslation();
  const active = useActiveSection(sections.map((section) => section.id));

  const list = (
    <ol className={styles.list}>
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className={styles.link}
            aria-current={section.id === active ? 'location' : undefined}
            onClick={(event) => {
              const target = document.getElementById(section.id);
              if (!target) return;
              event.preventDefault();
              target.scrollIntoView({ block: 'start' });
              window.history.replaceState(null, '', `#${section.id}`);
            }}
          >
            {section.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav className={styles[variant]} aria-label={t('devlog.contents')}>
      {variant === 'inline' ? (
        <details>
          <summary className={styles.label}>{t('devlog.contents')}</summary>
          {list}
        </details>
      ) : (
        <>
          <p className={styles.label}>{t('devlog.contents')}</p>
          {list}
        </>
      )}
    </nav>
  );
}
