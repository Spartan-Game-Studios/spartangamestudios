import { useTranslation } from 'react-i18next';
import { Container } from '@/components/Container/Container';
import { GameCard } from '@/components/GameCard/GameCard';
import { MeanderRule } from '@/components/MeanderRule/MeanderRule';
import { listedSoftware, studio } from '@/data';
import { useDocumentMeta } from '@/lib/useDocumentMeta';
import page from '@/pages/shared/page.module.css';
import styles from './Software.module.css';

export function Software() {
  const { t } = useTranslation();

  useDocumentMeta({
    title: t('software.title'),
    description: t('meta.softwareDescription', { studio: studio.name }),
    path: '/software',
  });

  const items = listedSoftware();

  return (
    <div className={page.page}>
      <Container>
        <header className={page.header}>
          <p className="u-eyebrow">{t('software.eyebrow')}</p>
          <h1 className={`${page.title} u-gold-text`}>{t('software.title')}</h1>
          <p className={page.lede}>{t('software.lede')}</p>
          <MeanderRule />
        </header>

        <div className={`${page.grid} ${styles.grid}`}>
          {items.map((item) => (
            <GameCard key={item.slug} game={item} basePath="/software" />
          ))}
        </div>
      </Container>
    </div>
  );
}
