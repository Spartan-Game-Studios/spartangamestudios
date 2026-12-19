import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Container } from '@/components/Container/Container';
import { MeanderRule } from '@/components/MeanderRule/MeanderRule';
import { formatDate, getPost } from '@/data';
import { usePostCopy } from '@/i18n/content';
import { useDocumentMeta } from '@/lib/useDocumentMeta';
import { NotFound } from '@/pages/NotFound/NotFound';
import styles from './DevlogPost.module.css';
import { parseBody, sectionsOf } from './sections';
import { TableOfContents } from './TableOfContents';

export function DevlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPost(slug) : undefined;

  if (!post) {
    return <NotFound />;
  }

  return <DevlogPostView key={post.slug} slug={post.slug} />;
}

function DevlogPostView({ slug }: { slug: string }) {
  const { t, i18n } = useTranslation();
  const post = getPost(slug)!;
  const copy = usePostCopy(post);
  const blocks = useMemo(() => parseBody(copy.body), [copy.body]);
  const sections = useMemo(() => sectionsOf(blocks), [blocks]);
  const hasToc = sections.length >= 2;

  useDocumentMeta({
    title: copy.title,
    description: copy.summary,
    path: `/devlog/${post.slug}`,
  });

  return (
    <article className={styles.article}>
      <Container size="wide">
        <div className={hasToc ? styles.layout : styles.single}>
          <div className={styles.main}>
            <Link to="/devlog" className={styles.back}>
              &larr; {t('common.backToDevlog')}
            </Link>

            <header className={styles.header}>
              <time className={styles.date} dateTime={post.date}>
                {formatDate(post.date, i18n.resolvedLanguage ?? i18n.language)}
              </time>
              <h1 className={styles.title}>{copy.title}</h1>
              <p className={styles.summary}>{copy.summary}</p>
              <MeanderRule />
            </header>

            {hasToc && (
              <div className={styles.tocInline}>
                <TableOfContents sections={sections} variant="inline" />
              </div>
            )}

            <div className={styles.body}>
              {blocks.map((block, index) =>
                block.kind === 'heading' ? (
                  <h2 key={block.id} id={block.id} className={styles.heading}>
                    {block.text}
                  </h2>
                ) : (
                  <p key={index}>{block.text}</p>
                ),
              )}
            </div>
          </div>

          {hasToc && (
            <aside className={styles.sidebar}>
              <TableOfContents sections={sections} variant="sidebar" />
            </aside>
          )}
        </div>
      </Container>
    </article>
  );
}
