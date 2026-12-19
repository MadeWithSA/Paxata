import { useEffect, useRef, useState } from 'react';
import { LANGS, useI18n } from '../i18n/index.jsx';
import { useTheme } from '../theme.jsx';

export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`rv ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>{children}</Tag>;
}

export function CountUp({ value }) {
  const ref = useRef(null);
  const [text, setText] = useState(value);
  useEffect(() => {
    if (!/^[\d.]+$/.test(value) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current, v = +value, dec = value.includes('.') ? 1 : 0;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const s = performance.now();
      const tick = (n) => {
        const p = Math.min((n - s) / 1400, 1);
        setText((v * (1 - Math.pow(1 - p, 3))).toFixed(dec));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    setText((0).toFixed(dec));
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <b ref={ref}>{text}</b>;
}

export function Modal({ open, onClose, children, label }) {
  const { t } = useI18n();
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={label} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mb">
        <button className="x" aria-label={t('common.close')} onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang" role="group" aria-label={t('langLabel')}>
      {LANGS.map((l) => (
        <button key={l} className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useI18n();
  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark');
  return (
    <button className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z" /></svg>
      )}
    </button>
  );
}

export function Crest({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" className="crest">
      <ellipse cx="24" cy="24" rx="21" ry="22" stroke="var(--bronze)" strokeWidth="1.2" />
      <ellipse cx="24" cy="24" rx="16.5" ry="17.5" stroke="var(--bronze)" strokeWidth=".6" />
      <text x="24" y="31" textAnchor="middle" fontFamily="Cormorant Garamond,serif" fontSize="22" fill="var(--txt)">P</text>
    </svg>
  );
}

export function PageHead({ k }) {
  const { t } = useI18n();
  useEffect(() => { document.title = `${t(`pages.${k}.title`)} — PAXATA`; }, [k, t]);
  return (
    <section className="pt">
      <span className="meta">{t(`pages.${k}.meta`)}</span>
      <h1>{t(`pages.${k}.title`)}</h1>
    </section>
  );
}

export function SectionHead({ meta, h, em, className = '' }) {
  return (
    <div className={`sh ${className}`}>
      {meta && <span className="meta">{meta}</span>}
      <h2>{h}{em && <em>{em}</em>}</h2>
    </div>
  );
}
