import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Reveal, PageHead, SectionHead } from '../components/ui.jsx';
import { GALLERY, img } from '../data.js';

export default function Gallery() {
  const { t } = useI18n();
  const caps = t('gallery.captions');
  const [lb, setLb] = useState(null);
  const go = (d) => setLb((i) => (i + d + GALLERY.length) % GALLERY.length);
  useEffect(() => {
    if (lb === null) return;
    const k = (e) => { if (e.key === 'Escape') setLb(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [lb]);
  return (
    <>
      <PageHead k="gallery" />
      <section className="sec">
        <div className="gal">
          {GALLERY.map((n, i) => (
            <Reveal as="button" key={n} className={`g g${i}`} delay={i * 60} onClick={() => setLb(i)} aria-label={caps[i]}>
              <img src={img(n)} alt={caps[i]} loading="lazy" /><span>{caps[i]}</span>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="sec alt vid">
        <Reveal><SectionHead meta={t('gallery.videoMeta')} h={t('gallery.videoH')} /></Reveal>
        <Reveal className="vbox"><video src="./video/hero.mp4" poster="./video/poster.jpg" controls playsInline preload="none" /></Reveal>
      </section>
      {lb !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={caps[lb]} onClick={(e) => e.target === e.currentTarget && setLb(null)}>
          <button className="lb-x" onClick={() => setLb(null)} aria-label={t('gallery.closeLb')}>×</button>
          <button className="lb-n p" onClick={() => go(-1)} aria-label={t('gallery.prev')}>‹</button>
          <figure><img src={img(GALLERY[lb])} alt={caps[lb]} /><figcaption>{caps[lb]} · {lb + 1}/{GALLERY.length}</figcaption></figure>
          <button className="lb-n n" onClick={() => go(1)} aria-label={t('gallery.next')}>›</button>
        </div>
      )}
    </>
  );
}
