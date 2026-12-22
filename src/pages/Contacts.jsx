import { useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { actions } from '../store.js';
import { Reveal, PageHead } from '../components/ui.jsx';

export default function Contacts() {
  const { t } = useI18n();
  const [f, setF] = useState({ name: '', email: '', text: '' });
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <PageHead k="contacts" />
      <section className="tc">
        <Reveal>
          <span className="meta">{t('contacts.meta')}</span><h2>{t('contacts.h')}</h2>
          <div className="mn">{t('contacts.rows').map(([l, v]) => <div key={l}><span>{l}</span><em>{v}</em></div>)}</div>
        </Reveal>
        <Reveal delay={100}>
          {done ? (
            <div className="ok"><em>{t('contacts.doneT')}</em><p>{t('contacts.doneP')}</p></div>
          ) : (
            <form className="form cf" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await actions.addMessage(f); setDone(true); } catch (x) { setErr(t('contacts.errSend')); } finally { setBusy(false); } }}>
              <label>{t('common.name')}<input value={f.name} onChange={on('name')} required autoComplete="name" /></label>
              <label>{t('common.email')}<input type="email" value={f.email} onChange={on('email')} required autoComplete="email" /></label>
              <label>{t('common.message')}<textarea rows="4" value={f.text} onChange={on('text')} required /></label>
              <p className="err" role="alert">{err}</p>
              <button className="btn pri" disabled={busy}>{busy ? '…' : t('contacts.send')}</button>
            </form>
          )}
        </Reveal>
      </section>
    </>
  );
}
