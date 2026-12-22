import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { actions, useStore, visibleRooms } from '../store.js';
import { money } from '../data.js';
import { Modal } from './ui.jsx';

const Ctx = createContext(null);
export const useBooking = () => useContext(Ctx);

export function BookingProvider({ children }) {
  const [state, setState] = useState({ open: false, roomId: null });
  const open = useCallback((roomId = null) => setState({ open: true, roomId }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const value = useMemo(() => ({ open }), [open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {state.open && <BookingModal key={state.roomId ?? 'any'} roomId={state.roomId} onClose={close} />}
    </Ctx.Provider>
  );
}

function BookingModal({ roomId, onClose }) {
  const { t } = useI18n();
  const { rooms } = useStore();
  const free = visibleRooms(rooms).filter((r) => !r.busy || r.id === roomId);
  const [rid, setRid] = useState(roomId ?? '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const room = rooms.find((r) => r.id === Number(rid));
  const nights = from && to && to > from ? Math.round((new Date(to) - new Date(from)) / 864e5) : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!room) return setErr(t('book.chooseRoom'));
    if (to <= from) return setErr(t('book.errDates'));
    setBusy(true);
    try {
      await actions.addBooking({ roomId: room.id, from, to, name: name.trim(), phone: phone.trim() });
      setDone(true);
    } catch (e2) {
      setErr(`${t('book.errSend')} ${e2.message || ''}`.trim());
    } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} label={t('book.meta')}>
      {done ? (
        <div className="ok">
          <em>{t('book.doneT')}</em>
          <p>{t('book.doneP')}</p>
          <button className="btn" onClick={onClose}>{t('common.close')}</button>
        </div>
      ) : (
        <>
          <span className="meta">{t('book.meta')}</span>
          <h3>{room ? `${room.name} №${room.id}` : t('book.pick')}</h3>
          <form onSubmit={submit} className="form">
            <label>{t('book.room')}
              <select value={rid} onChange={(e) => { setRid(e.target.value); setErr(''); }} disabled={!!roomId} required>
                <option value="">{t('book.select')}</option>
                {free.map((r) => <option key={r.id} value={r.id}>№{r.id} · {r.name} · {money(r.price)}</option>)}
              </select>
            </label>
            <div className="g2">
              <label>{t('book.in')}<input type="date" min={today} value={from} onChange={(e) => { setFrom(e.target.value); setErr(''); }} required /></label>
              <label>{t('book.out')}<input type="date" min={from || today} value={to} onChange={(e) => { setTo(e.target.value); setErr(''); }} required /></label>
            </div>
            <label>{t('common.name')}<input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
            <label>{t('common.phone')}<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel" placeholder="+998" /></label>
            {room && nights > 0 && (
              <p className="sum">{t('book.total')}: <b>{money(room.price * nights)}</b> <small>· {nights} {t('common.nights')} × {money(room.price)}</small></p>
            )}
            <p className="err" role="alert">{err}</p>
            <button className="btn pri" type="submit" disabled={busy}>{busy ? '…' : t('book.submit')}</button>
          </form>
        </>
      )}
    </Modal>
  );
}
