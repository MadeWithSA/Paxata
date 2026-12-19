import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { useStore, visibleRooms } from '../store.js';
import { money } from '../data.js';
import { BookingStatus } from './AdminBookings.jsx';

export default function Dashboard() {
  const { t, locale } = useI18n();
  const { rooms, bookings, messages } = useStore();
  const rs = visibleRooms(rooms);
  const free = rs.filter((r) => !r.busy).length;
  const fresh = bookings.filter((b) => b.st === 'new').length;
  const sum = bookings.filter((b) => b.st === 'ok').reduce((s, b) => s + b.sum, 0);
  const unread = messages.filter((m) => !m.read);
  const tiles = [[rs.length, 'rooms'], [free, 'free'], [rs.length - free, 'busy'], [bookings.length, 'bookings'], [fresh, 'fresh'], [money(sum), 'revenue']];
  const floors = t('floors');
  return (
    <>
      <div className="a-tiles">{tiles.map(([v, k]) => <div key={k} className="a-tile"><small>{t(`admin.dash.tiles.${k}`)}</small><b>{v}</b></div>)}</div>
      <div className="a-cols">
        <section className="a-card">
          <h3>{t('admin.dash.occupancy')}</h3>
          {floors.map((f, i) => {
            const l = rs.filter((r) => r.f === i), busy = l.filter((r) => r.busy).length, pct = l.length ? Math.round((busy / l.length) * 100) : 0;
            return (
              <div key={i} className="meter">
                <div><span>{f.n}</span><b>{busy}/{l.length} · {pct}%</b></div>
                <i role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><u style={{ width: `${pct}%` }} /></i>
              </div>
            );
          })}
        </section>
        <section className="a-card">
          <h3>{t('admin.dash.unread')}</h3>
          {unread.length === 0 ? <p className="mute">{t('admin.dash.noMsg')}</p> : unread.slice(0, 3).map((m) => (
            <div key={m.id} className="mini"><b>{m.name}</b><span>{m.text}</span></div>
          ))}
          <Link className="more" to="admin/messages">{t('admin.dash.open')} →</Link>
        </section>
      </div>
      <section className="a-card">
        <h3>{t('admin.dash.latest')}</h3>
        {bookings.length === 0 ? <p className="mute">{t('admin.dash.none')}</p> : bookings.slice(0, 5).map((b) => (
          <div key={b.id} className="a-row">
            <b className="rid">№{b.room}</b>
            <span>{b.name}<small>{b.phone}</small></span>
            <span>{new Date(b.from).toLocaleDateString(locale)} — {new Date(b.to).toLocaleDateString(locale)}<small>{b.n} {t('common.nights')} · {money(b.sum)}</small></span>
            <BookingStatus st={b.st} />
          </div>
        ))}
        <Link className="more" to="admin/bookings">{t('admin.dash.open')} →</Link>
      </section>
    </>
  );
}
