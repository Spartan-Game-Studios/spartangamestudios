import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameMedia, WebPlayer as WebPlayerSpec } from '@/data';
import styles from './WebPlayer.module.css';

interface WebPlayerProps {
  player: WebPlayerSpec;
  title: string;
  /** Shown as the click-to-play poster. */
  poster?: GameMedia | undefined;
}

/**
 * A playable web build behind a click-to-play poster. Nothing from the host is
 * loaded until the visitor presses play, so the page stays light and no
 * third-party frame runs for people who only came to read.
 */
export function WebPlayer({ player, title, poster }: WebPlayerProps) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const goFullscreen = () => {
    void frameRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  return (
    <figure className={styles.player}>
      <div
        ref={frameRef}
        className={styles.frame}
        style={{ aspectRatio: `${player.width} / ${player.height}` }}
      >
        {playing ? (
          <iframe
            className={styles.iframe}
            title={t('gameDetail.playerTitle', { title })}
            src={player.url}
            allow="autoplay; fullscreen *; gamepad; cross-origin-isolated"
            allowFullScreen
          />
        ) : (
          <button type="button" className={styles.poster} onClick={() => setPlaying(true)}>
            {poster ? (
              <img src={poster.src} alt="" width={player.width} height={player.height} />
            ) : null}
            <span className={styles.play}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.playIcon}>
                <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
              </svg>
              {t('gameDetail.playInBrowser')}
            </span>
          </button>
        )}
      </div>
      <figcaption className={styles.caption}>
        <span>{t('gameDetail.playerNote')}</span>
        {playing ? (
          <button type="button" className={styles.fullscreen} onClick={goFullscreen}>
            {t('gameDetail.fullscreen')}
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
