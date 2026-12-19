import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link, useRoute } from '../router.jsx';
import { useStore } from '../store.js';
import { Reveal, Modal, PageHead } from '../components/ui.jsx';
import { useBooking } from '../components/Booking.jsx';
import { money, roomImage } from '../data.js';

function Bed({ x, y, bed }) {
  return bed === 'twin'
    ? <><rect x={x} y={y} width="22" height="36" className="fu" /><rect x={x + 26} y={y} width="22" height="36" className="fu" /></>
    : <rect x={x} y={y} width={bed === 'king' ? 54 : 42} height="36" className="fu" />;
}

function Room({ r, sel, onPick, label, sqm }) {
  const col = r.i % 4, top = r.i < 4, x = 22 + col * 185, y = top ? 22 : 280, w = 175, h = 160, ty = top ? y + 40 : y + h - 60;
  const act = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(r); } };
  return (
    <g className={`rm${r.busy ? ' busy' : ''}${sel ? ' sel' : ''}`} tabIndex={r.busy ? -1 : 0} role="button" aria-label={label} aria-disabled={r.busy}
      onClick={() => onPick(r)} onKeyDown={act} style={{ '--d': `${r.i * 70 + col * 20}ms` }}>
      <rect x={x} y={y} width={w} height={h} className="fill" />
      {r.busy && <rect x={x} y={y} width={w} height={h} fill="url(#hatch)" opacity=".5" pointerEvents="none" />}
      <g>
        <Bed x={x + 12} y={top ? y + h - 50 : y + 14} bed={r.bed} />
        <rect x={x + w - 46} y={top ? y + h - 52 : y + 12} width="34" height="40" rx="4" className="fu" />
        <circle cx={x + w - 26} cy={top ? y + h - 32 : y + 32} r="9" className="fu" />
        <circle cx={x + w - 34} cy={top ? y + 76 : y + h - 72} r="11" className="fu" />
        <rect x={x + 84} y={top ? y + h - 44 : y + 14} width="30" height="14" className="fu" />
      </g>
      <text x={x + w / 2} y={ty} textAnchor="middle" className="rn">{r.id}</text>
      <text x={x + w / 2} y={ty + 18} textAnchor="middle" className="a">{r.area} {sqm} · {r.bed.toUpperCase()}</text>
    </g>
  );
}

export function RoomPanel({ r }) {
  const { t } = useI18n();
  const { open } = useBooking();
  const [photo, setPhoto] = useState(false);
  const floors = t('floors');
  if (!r) {
    return (
      <div className="card">
        <div className="in"><span className="meta">{t('plan.none.meta')}</span><h3>{t('plan.none.h')}</h3><p className="mute">{t('plan.none.p')}</p></div>
        <div className="two"><button className="btn" disabled>{t('plan.photo')}</button><button className="btn pri" disabled>{t('common.book')}</button></div>
      </div>
    );
  }
  return (
    <div className="card" key={r.id}>
      <div className="in">
        <span className="meta">{floors[r.f].s}</span>
        <h3>{r.name} №{r.id}</h3>
        <div className="tb">
          <div><small>{t('common.area')}</small><b>{r.area} {t('common.sqm')}</b></div>
          <div><small>{t('common.floor')}</small><b>{r.f + 1}</b></div>
          <div><small>{t('common.guests')}</small><b>{r.g}</b></div>
          <div><small>{t('common.pricePerNight')}</small><b>{money(r.price)}</b></div>
          <div className="wide"><small>{t('common.view')}</small><b className="sm">{t(`view.${r.view}`)}</b></div>
        </div>
        <p className="mute" style={{ marginTop: 16 }}>{t('plan.desc', { bed: r.bed })}</p>
        <div className="am">{t('plan.amen').map((a) => <span key={a}>{a}</span>)}</div>
        <Link className="more" to={`rooms/${r.id}`}>{t('plan.page')} →</Link>
      </div>
      <div className="two">
        <button className="btn" onClick={() => setPhoto(true)}>{t('plan.photo')}</button>
        <button className="btn pri" onClick={() => open(r.id)}>{t('plan.bookRoom', { id: r.id })}</button>
      </div>
      <Modal open={photo} onClose={() => setPhoto(false)} label={t('plan.photo')}>
        <span className="meta">{t('plan.photo')}</span><h3>{r.name} №{r.id}</h3>
        <div className="ph photo" style={{ height: 240, '--im': `url(${roomImage(r)})` }} role="img" aria-label={r.name} />
        <p className="mute" style={{ marginTop: 12 }}>№{r.id}: {t(`view.${r.view}`)}</p>
      </Modal>
    </div>
  );
}

export default function Plan() {
  const { t } = useI18n();
  const { rooms } = useStore();
  const { query } = useRoute();
  const [floor, setFloor] = useState(1);
  const [selId, setSelId] = useState(null);
  const [anim, setAnim] = useState(0);
  const floors = t('floors');

  useEffect(() => {
    const id = Number(query.get('room'));
    const r = rooms.find((x) => x.id === id);
    if (r && !r.off) { setFloor(r.f + 1); setSelId(r.busy ? null : r.id); }
  }, [query.get('room')]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = useMemo(() => rooms.filter((r) => r.f === floor - 1 && !r.off), [rooms, floor]);
  const sel = rooms.find((r) => r.id === selId && !r.off && !r.busy) || null;
  const pick = (r) => { if (!r.busy) setSelId(r.id); };
  const stateLabel = (r) => (r.busy ? t('common.busy') : t('common.free')).toLowerCase();

  return (
    <>
      <PageHead k="plan" />
      <section className="plan">
        <Reveal className="sh"><span className="meta">{t('pages.plan.meta')}</span><h2>{t('plan.h')}<em>{t('plan.em')}</em></h2></Reveal>
        <div className="tabs" role="tablist">
          {floors.map((x, i) => (
            <button key={i} role="tab" aria-selected={floor === i + 1} className={floor === i + 1 ? 'on' : ''}
              onClick={() => { setFloor(i + 1); setSelId(null); setAnim((a) => a + 1); }}>{x.n} ({x.s})</button>
          ))}
        </div>
        <div className="work">
          <div className="map">
            <svg key={anim} viewBox="0 0 780 460" role="group" aria-label={floors[floor - 1].n} className="fi">
              <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" className="hatch" strokeWidth="2" /></pattern></defs>
              <rect x="10" y="10" width="760" height="440" className="outer" />
              <rect x="20" y="190" width="740" height="80" className="corr" />
              <text x="390" y="236" textAnchor="middle" className="lbl big">{t('plan.corridor')}</text>
              <rect x="30" y="200" width="50" height="60" className="fu" /><path d="M30 200l50 60M80 200l-50 60" className="fu" />
              {[0, 1, 2, 3, 4].map((n) => <line key={n} x1="690" y1={204 + n * 12} x2="750" y2={204 + n * 12} className="fu" />)}
              <text x="55" y="196" textAnchor="middle" className="lbl">{t('plan.lift')}</text>
              <text x="720" y="198" textAnchor="middle" className="lbl">{t('plan.stairs')}</text>
              {list.map((r) => <Room key={r.id} r={r} sel={sel?.id === r.id} onPick={pick} label={t('plan.ariaRoom', { id: r.id, area: r.area, state: stateLabel(r) })} sqm={t('common.sqm')} />)}
            </svg>
            <div className="leg">
              <span><i className="free" />{t('plan.legend.free')}</span><span><i className="busy" />{t('plan.legend.busy')}</span><span><i className="sel" />{t('plan.legend.sel')}</span>
            </div>
          </div>
          <RoomPanel r={sel} />
        </div>
      </section>
    </>
  );
}
