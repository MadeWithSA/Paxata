import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link, useRoute } from '../router.jsx';
import { Crest, LangSwitch, ThemeToggle } from './ui.jsx';
import { useBooking } from './Booking.jsx';

const NAV = ['about', 'plan', 'rooms', 'events', 'spa', 'gallery', 'contacts'];

function Preloader() {
  const [show, setShow] = useState(() => { try { return !sessionStorage.getItem('px_pre'); } catch (e) { return true; } });
  useEffect(() => {
    if (!show) return;
    try { sessionStorage.setItem('px_pre', '1'); } catch (e) { /* ignore */ }
    const id = setTimeout(() => setShow(false), 1900);
    return () => clearTimeout(id);
  }, [show]);
  return show ? <div id="pre" aria-hidden="true"><span>PAXATA</span></div> : null;
}

function ScrollProgress() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const f = () => setW((scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return <div id="sp" style={{ width: `${w}%` }} />;
}

function Header() {
  const { t } = useI18n();
  const { open: openBooking } = useBooking();
  const { path } = useRoute();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(scrollY > 40);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => setMenu(false), [path]);
  return (
    <header className={`hd ${scrolled ? 's' : ''}`}>
      <Link to="" className="brand" aria-label="PAXATA"><Crest /><span>PAXATA</span></Link>
      <nav className={menu ? 'open' : ''} aria-label={t('nav.menu')}>
        {NAV.map((k) => <Link key={k} to={k}>{t(`nav.${k}`)}</Link>)}
      </nav>
      <div className="hb">
        <LangSwitch />
        <ThemeToggle />
        <button className="btn pri hbook" onClick={() => openBooking()}>{t('common.book')}</button>
        <button className="burger" aria-label={t('nav.menu')} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{menu ? '✕' : '☰'}</button>
      </div>
    </header>
  );
}

function Footer() {
  const { t } = useI18n();
  const [sub, setSub] = useState(false);
  return (
    <footer>
      <div className="fg">
        <div><Crest size={72} /></div>
        <div><h4>{t('footer.contacts')}</h4><ul><li>{t('footer.daily')}</li><li>{t('contacts.rows')[0][1]}</li><li><a href="tel:+998712000000">+998 (71) 200-00-00</a></li><li><a href="mailto:hello@paxata.uz">hello@paxata.uz</a></li></ul></div>
        <div><h4>{t('footer.nav')}</h4><ul>{NAV.map((k) => <li key={k}><Link to={k}>{t(`nav.${k}`)}</Link></li>)}</ul></div>
        <div><h4>{t('footer.guests')}</h4><ul><li><Link to="contacts">{t('footer.privacy')}</Link></li><li><Link to="contacts">{t('footer.rules')}</Link></li><li><Link to="admin">{t('footer.admin')}</Link></li></ul></div>
      </div>
      <div className="nl">
        <em>{t('footer.nl')}</em>
        {sub ? <p className="nl-ok">{t('footer.nlOk')}</p> : (
          <form onSubmit={(e) => { e.preventDefault(); setSub(true); }}>
            <input type="email" required placeholder={t('footer.nlPh')} aria-label="Email" />
            <button aria-label={t('footer.nlBtn')}>→</button>
          </form>
        )}
      </div>
      <div className="biglogo" aria-hidden="true">PAXATA</div>
      <div className="cp"><span>{t('footer.rights')}</span><div><a href="#/">Instagram</a><a href="#/">Facebook</a><a href="#/">Telegram</a></div></div>
    </footer>
  );
}

export default function SiteLayout({ children }) {
  const { t } = useI18n();
  const { path } = useRoute();
  return (
    <>
      <Preloader />
      <ScrollProgress />
      <div className="bar"><span className="l">{t('top.season')}</span><div className="w"><span>◷ {t('top.concierge')}</span><a href="tel:+998712000000">☎ +998 (71) 200-00-00</a></div></div>
      <Header />
      <main key={path} className="pgi">{children}</main>
      <Footer />
    </>
  );
}
