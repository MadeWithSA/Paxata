import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { actions, useStore } from '../store.js';
import { BEDS, VIEW_KEYS, money } from '../data.js';
import { Modal } from '../components/ui.jsx';

const statusOf = (r) => (r.off ? 'off' : r.busy ? 'busy' : 'free');
const PILL = { free: 'f', busy: 'b', off: 'o' };

function EditRoom({ room, onClose }) {
  const { t } = useI18n();
  const [f, setF] = useState({ name: room.name, area: room.area, g: room.g, price: room.price, view: room.view, bed: room.bed, st: statusOf(room) });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    actions.updateRoom(room.id, { name: f.name.trim(), area: +f.area, g: +f.g, price: +f.price, view: f.view, bed: f.bed, off: f.st === 'off', busy: f.st === 'busy' });
    onClose();
  };
  const Seg = ({ k, opts }) => (
    <div className="seg">{opts.map(([v, l]) => <button type="button" key={v} className={f[k] === v ? 'on' : ''} onClick={() => setF({ ...f, [k]: v })}>{l}</button>)}</div>
  );
  return (
    <Modal open onClose={onClose} label={t('admin.rooms.editH')}>
      <span className="meta">{t('common.room')} {room.id}</span><h3>{t('admin.rooms.editH')}</h3>
      <form className="form" onSubmit={submit}>
        <label>{t('admin.rooms.name')}<input value={f.name} onChange={set('name')} required /></label>
        <div className="g2">
          <label>{t('admin.rooms.area')}<input type="number" min="10" value={f.area} onChange={set('area')} required /></label>
          <label>{t('admin.rooms.guests')}<input type="number" min="1" max="8" value={f.g} onChange={set('g')} required /></label>
        </div>
        <div className="g2">
          <label>{t('admin.rooms.price')}<input type="number" min="1" value={f.price} onChange={set('price')} required /></label>
          <label>{t('admin.rooms.view')}<select value={f.view} onChange={set('view')}>{VIEW_KEYS.map((v) => <option key={v} value={v}>{t(`view.${v}`)}</option>)}</select></label>
        </div>
        <label>{t('admin.rooms.bed')}<Seg k="bed" opts={BEDS.map((b) => [b, b.toUpperCase()])} /></label>
        <label>{t('admin.rooms.status')}<Seg k="st" opts={['free', 'busy', 'off'].map((s) => [s, t(`admin.rooms.statuses.${s}`)])} /></label>
        <button className="btn pri">{t('common.save')}</button>
      </form>
    </Modal>
  );
}

export default function AdminRooms() {
  const { t } = useI18n();
  const { rooms } = useStore();
  const [q, setQ] = useState('');
  const [fl, setFl] = useState('');
  const [st, setSt] = useState('');
  const [edit, setEdit] = useState(null);
  const [full, setFull] = useState(false);
  const floors = t('floors');
  const list = useMemo(() => rooms.filter((r) => {
    const s = q.trim().toLowerCase();
    return (!s || String(r.id).includes(s) || r.name.toLowerCase().includes(s)) && (fl === '' || r.f === +fl) && (!st || statusOf(r) === st);
  }), [rooms, q, fl, st]);
  const editing = rooms.find((r) => r.id === edit);

  const add = async () => { const id = await actions.addRoom(); if (id) setEdit(id); else setFull(true); };

  return (
    <>
      <div className="toolbar">
        <button className="btn pri" onClick={add}>{t('admin.rooms.add')}</button>
        <input type="search" placeholder={t('admin.rooms.search')} aria-label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={fl} onChange={(e) => setFl(e.target.value)} aria-label={t('common.floor')}><option value="">{t('admin.rooms.allFloors')}</option>{floors.map((f, i) => <option key={i} value={i}>{f.n}</option>)}</select>
        <select value={st} onChange={(e) => setSt(e.target.value)} aria-label={t('common.status')}><option value="">{t('admin.rooms.allStatus')}</option>{['free', 'busy', 'off'].map((s) => <option key={s} value={s}>{t(`admin.rooms.statuses.${s}`)}</option>)}</select>
      </div>
      <section className="a-card flush">
        {list.length === 0 ? <p className="empty">{t('admin.rooms.empty')}</p> : list.map((r) => (
          <div key={r.id} className={`a-row rm-row${r.off ? ' off' : ''}`}>
            <b className="rid">{r.id}</b>
            <span>{r.name}<small>{floors[r.f].n}</small></span>
            <span>{r.area} {t('common.sqm')} · {r.g} {t('common.guestsShort')}<small>{r.bed.toUpperCase()} · {t(`view.${r.view}`)}</small></span>
            <span>{money(r.price)}<small>/ {t('common.night')}</small></span>
            <span className={`pill ${PILL[statusOf(r)]}`}>{t(`admin.rooms.statuses.${statusOf(r)}`)}</span>
            <span className="ac">
              <button onClick={() => setEdit(r.id)}>{t('common.edit')}</button>
              <button className={r.off ? '' : 'danger'} onClick={() => actions.updateRoom(r.id, { off: !r.off })}>{r.off ? t('admin.rooms.restore') : t('admin.rooms.hide')}</button>
            </span>
          </div>
        ))}
      </section>
      {editing && <EditRoom key={editing.id} room={editing} onClose={() => setEdit(null)} />}
      <Modal open={full} onClose={() => setFull(false)}><p>{t('admin.rooms.full')}</p><button className="btn" style={{ width: '100%', marginTop: 16 }} onClick={() => setFull(false)}>{t('common.ok')}</button></Modal>
    </>
  );
}
