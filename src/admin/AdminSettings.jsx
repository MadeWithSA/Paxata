import { useState } from 'react';
import { LANGS, useI18n } from '../i18n/index.jsx';
import { useTheme } from '../theme.jsx';
import { actions, cloud } from '../store.js';
import { navigate } from '../router.jsx';

function Confirm({ label, onYes, danger }) {
  const { t } = useI18n();
  const [armed, setArmed] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <button className={`btn ${danger ? 'danger-b' : ''}`} onClick={() => {
      if (!armed) { setArmed(true); setTimeout(() => setArmed(false), 3000); return; }
      onYes(); setArmed(false); setDone(true); setTimeout(() => setDone(false), 1800);
    }}>{done ? `✓ ${t('admin.set.done')}` : armed ? t('admin.set.sure') : label}</button>
  );
}

export default function AdminSettings() {
  const { t, lang, setLang } = useI18n();
  const { theme, set } = useTheme();
  const names = { ru: 'Русский', en: 'English', uz: 'Oʻzbekcha' };
  return (
    <div className="a-cols">
      <section className="a-card">
        <h3>{t('admin.set.appearance')}</h3>
        <label className="lb">{t('admin.set.language')}
          <div className="seg">{LANGS.map((l) => <button key={l} className={l === lang ? 'on' : ''} onClick={() => setLang(l)}>{names[l]}</button>)}</div>
        </label>
        <label className="lb">{t('admin.set.theme')}
          <div className="seg">{['light', 'dark'].map((m) => <button key={m} className={m === theme ? 'on' : ''} onClick={() => set(m)}>{t(`admin.set.${m}`)}</button>)}</div>
        </label>
      </section>
      <section className="a-card">
        <h3>{t('admin.set.data')}</h3>
        <div className="stack">
          {!cloud && <button className="btn" onClick={() => actions.loadDemo()}>{t('admin.set.demo')}</button>}
          <Confirm label={t('admin.set.resetRooms')} onYes={() => actions.resetRooms()} />
          <Confirm danger label={t('admin.set.clear')} onYes={() => actions.clearInbox()} />
          <button className="btn pri" onClick={() => { actions.logout(); navigate('admin'); }}>{t('admin.set.logout')}</button>
        </div>
        <p className="mute" style={{ marginTop: 16 }}>{cloud ? t('admin.set.noteCloud') : t('admin.set.note')}</p>
      </section>
    </div>
  );
}
