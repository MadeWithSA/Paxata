import { useEffect } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { useStore } from '../store.js';
import { Reveal } from '../components/ui.jsx';
import { useBooking } from '../components/Booking.jsx';
import { categoryOf, money, roomImage } from '../data.js';

export default function RoomDetail({ id }) {
  const { t } = useI18n();
  const { rooms } = useStore();
  const { open } = useBooking();
  const r = rooms.find((x) => x.id === Number(id) && !x.off);
  useEffect(() => { document.title = r ? `${r.name} №${r.id} — PAXATA` : 'PAXATA'; }, [r]);

  if (!r) {
    return <section className="pt"><span className="meta">404</span><h1>{t('room.notFound')}</h1><p style={{ marginTop: 24 }}><Link className="btn" to="rooms">{t('room.toRooms')}</Link></p></section>;
  }
  const cat = t('rooms.cats').find((c) => c.k === categoryOf(r));
  const floors = t('floors');
  const others = rooms.filter((x) => !x.off && x.id !== r.id && x.f === r.f).slice(0, 3);
  return (
    <>
      <section className="pt">
        <Link to="rooms" className="back">← {t('room.toRooms')}</Link>
        <span className="meta" style={{ display: 'block', marginTop: 20 }}>{t('room.meta')} №{r.id} · {cat.t}</span>
        <h1>{r.name}</h1>
      </section>
      <section className="rd">
        <Reveal className="rd-img"><div className="ph photo" style={{ '--im': `url(${roomImage(r)})` }} role="img" aria-label={r.name} /></Reveal>
        <Reveal className="rd-info" delay={100}>
          <span className={`pill ${r.busy ? 'b' : 'f'}`}>{r.busy ? t('room.unavailable') : t('common.free')}</span>
          <p className="lead">{t('room.desc', { bed: r.bed, view: t(`view.${r.view}`).toLowerCase() })}</p>
          <div className="tb">
            <div><small>{t('common.area')}</small><b>{r.area} {t('common.sqm')}</b></div>
            <div><small>{t('common.floor')}</small><b>{r.f + 1} <span className="mute sm2">{floors[r.f].s}</span></b></div>
            <div><small>{t('common.guests')}</small><b>{r.g}</b></div>
            <div><small>{t('common.pricePerNight')}</small><b>{money(r.price)}</b></div>
            <div className="wide"><small>{t('common.view')}</small><b className="sm">{t(`view.${r.view}`)}</b></div>
          </div>
          <span className="meta" style={{ display: 'block', margin: '24px 0 8px' }}>{t('room.amenMeta')}</span>
          <div className="am">{t('room.amen').map((a) => <span key={a}>{a}</span>)}</div>
          <div className="rd-cta">
            <button className="btn pri" disabled={r.busy} onClick={() => open(r.id)}>{t('plan.bookRoom', { id: r.id })}</button>
            <Link className="btn" to={`plan?room=${r.id}`}>{t('room.see')}</Link>
          </div>
        </Reveal>
      </section>
      <section className="sec">
        <Reveal className="sh"><h2>{t('room.also')}</h2></Reveal>
        <div className="cg">
          {others.map((o) => (
            <article className="cd" key={o.id}>
              <div className="art"><i style={{ '--c': `url(${roomImage(o)})` }} /></div>
              <div className="bd"><span className="meta">№{o.id} · {o.area} {t('common.sqm')}</span><h3>{o.name}</h3><b className="pr">{money(o.price)} <small>/ {t('common.night')}</small></b><Link className="btn" to={`rooms/${o.id}`}>{t('rooms.open')} →</Link></div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
