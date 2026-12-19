import { useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { actions, useStore } from '../store.js';
import { money } from '../data.js';

const CLS = { new: 'n', ok: 'f', no: 'o' };
export function BookingStatus({ st }) {
  const { t } = useI18n();
  return <span className={`pill ${CLS[st]}`}>{t(`admin.bk.st.${st}`)}</span>;
}

export default function AdminBookings() {
  const { t, locale } = useI18n();
  const { bookings } = useStore();
  const [flt, setFlt] = useState('all');
  const list = bookings.filter((b) => flt === 'all' || b.st === flt);
  const d = (x) => new Date(x).toLocaleDateString(locale);
  return (
    <>
      <div className="seg wide chips" role="group">
        {['all', 'new', 'ok', 'no'].map((k) => (
          <button key={k} className={flt === k ? 'on' : ''} onClick={() => setFlt(k)}>
            {k === 'all' ? t('admin.bk.all') : t(`admin.bk.st.${k}`)} <small>({k === 'all' ? bookings.length : bookings.filter((b) => b.st === k).length})</small>
          </button>
        ))}
      </div>
      <section className="a-card flush">
        {list.length === 0 ? <p className="empty">{t('admin.bk.empty')}</p> : list.map((b) => (
          <div key={b.id} className="a-row bk">
            <b className="rid">№{b.room}</b>
            <span>{b.name}<small>{b.phone}</small></span>
            <span>{d(b.from)} — {d(b.to)}<small>{b.n} {t('common.nights')} · {money(b.sum)}</small></span>
            <BookingStatus st={b.st} />
            <span className="ac">
              {b.st !== 'ok' && <button onClick={() => actions.setBookingStatus(b.id, 'ok')}>{t('admin.bk.confirm')}</button>}
              {b.st !== 'no' && <button onClick={() => actions.setBookingStatus(b.id, 'no')}>{t('admin.bk.reject')}</button>}
              <button className="danger" onClick={() => actions.deleteBooking(b.id)}>{t('admin.bk.delete')}</button>
            </span>
          </div>
        ))}
      </section>
    </>
  );
}
