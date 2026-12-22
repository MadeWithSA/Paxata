import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link, navigate, useRoute } from '../router.jsx';
import { actions, cloud, useStore } from '../store.js';
import { Crest, LangSwitch, ThemeToggle } from '../components/ui.jsx';
import Dashboard from './Dashboard.jsx';
import AdminRooms from './AdminRooms.jsx';
import AdminBookings from './AdminBookings.jsx';
import AdminMessages from './AdminMessages.jsx';
import AdminSettings from './AdminSettings.jsx';

const ICONS = {
  dash: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  rooms: 'M3 20V8l9-5 9 5v12M9 20v-6h6v6',
  bookings: 'M5 4h14v17H5zM9 2v4M15 2v4M5 10h14',
  messages: 'M3 5h18v12H8l-5 4z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 .5a7 7 0 0 0-2-1L14 4h-4l-1 2.5a7 7 0 0 0-2 1L5 7l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-.5a7 7 0 0 0 2 1L10 22h4l1-2.5a7 7 0 0 0 2-1l2 .5 2-4-2-1a7 7 0 0 0 0-2z',
  site: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  logout: 'M9 4H4v16h5M16 8l4 4-4 4M20 12H9',
};
export const Icon = ({ n }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>
);

function Login() {
  const { t } = useI18n();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="a-login">
      <div className="a-login-tools"><Link to="" className="back">{t('admin.login.back')}</Link><span><LangSwitch /><ThemeToggle /></span></div>
      <form className="a-login-box form" onSubmit={async (e) => { e.preventDefault(); setBusy(true); const r = await actions.login(u.trim(), p); setBusy(false); if (!r.ok) setErr(r.error === 'forbidden' ? t('admin.login.noAccess') : r.error || t('admin.login.err')); }}>
        <Crest size={56} />
        <span className="meta">{t('admin.login.meta')}</span>
        <h2>{t('admin.login.h')}</h2>
        <label>{cloud ? t('common.email') : t('admin.login.user')}<input type={cloud ? 'email' : 'text'} value={u} onChange={(e) => { setU(e.target.value); setErr(''); }} autoComplete="username" required autoFocus /></label>
        <label>{t('admin.login.pass')}<input type="password" value={p} onChange={(e) => { setP(e.target.value); setErr(''); }} autoComplete="current-password" required /></label>
        <p className="err" role="alert">{err}</p>
        <button className="btn pri" disabled={busy}>{busy ? '…' : t('admin.login.btn')}</button>
        {!cloud && <p className="hint">{t('admin.login.hint')}</p>}
      </form>
    </div>
  );
}

const TABS = [['', 'dash'], ['rooms', 'rooms'], ['bookings', 'bookings'], ['messages', 'messages'], ['settings', 'settings']];

export default function Admin({ sub }) {
  const { t } = useI18n();
  const { authed, bookings, messages } = useStore();
  const { path } = useRoute();
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { setDrawer(false); document.title = `${t('admin.title')} — PAXATA`; }, [path, t]);
  if (!authed) return <Login />;

  const fresh = bookings.filter((b) => b.st === 'new').length;
  const unread = messages.filter((m) => !m.read).length;
  const badge = { bookings: fresh, messages: unread };
  const cur = TABS.find(([k]) => k === (sub || '')) || TABS[0];
  const page = { '': <Dashboard />, rooms: <AdminRooms />, bookings: <AdminBookings />, messages: <AdminMessages />, settings: <AdminSettings /> }[cur[0]];

  return (
    <div className={`a-shell ${drawer ? 'open' : ''}`}>
      <aside className="a-side">
        <Link to="admin" className="a-brand"><Crest size={36} /><span>PAXATA<small>{t('admin.title')}</small></span></Link>
        <nav>
          {TABS.map(([k, ic]) => (
            <Link key={ic} to={k ? `admin/${k}` : 'admin'} className="a-link"><Icon n={ic} /><span>{t(`admin.nav.${ic}`)}</span>{badge[ic] > 0 && <b className="badge">{badge[ic]}</b>}</Link>
          ))}
        </nav>
        <div className="a-bot">
          <Link to="" className="a-link"><Icon n="site" /><span>{t('admin.nav.site')}</span></Link>
          <button className="a-link" onClick={() => { actions.logout(); navigate('admin'); }}><Icon n="logout" /><span>{t('admin.nav.logout')}</span></button>
        </div>
      </aside>
      {drawer && <div className="a-scrim" onClick={() => setDrawer(false)} />}
      <div className="a-main">
        <header className="a-top">
          <button className="icon-btn a-burger" aria-label={t('admin.nav.menu')} onClick={() => setDrawer((d) => !d)}>☰</button>
          <h1>{t(`admin.nav.${cur[1]}`)}</h1>
          <div className="a-tools"><LangSwitch /><ThemeToggle /></div>
        </header>
        <div className="a-body">{page}</div>
      </div>
    </div>
  );
}
