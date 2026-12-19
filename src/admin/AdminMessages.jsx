import { useI18n } from '../i18n/index.jsx';
import { actions, useStore } from '../store.js';

export default function AdminMessages() {
  const { t, locale } = useI18n();
  const { messages } = useStore();
  return (
    <section className="a-card flush">
      {messages.length === 0 ? <p className="empty">{t('admin.ms.empty')}</p> : messages.map((m) => (
        <article key={m.id} className={`msg ${m.read ? '' : 'unread'}`}>
          <div className="msg-h">
            <b>{m.name}</b><a href={`mailto:${m.email}`}>{m.email}</a>
            {m.at && <small>{new Date(m.at).toLocaleString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>}
            {!m.read && <span className="pill n">{t('admin.ms.fresh')}</span>}
          </div>
          <p>{m.text}</p>
          <span className="ac">
            {!m.read && <button onClick={() => actions.readMessage(m.id)}>{t('admin.ms.markRead')}</button>}
            <button className="danger" onClick={() => actions.deleteMessage(m.id)}>{t('admin.ms.delete')}</button>
          </span>
        </article>
      ))}
    </section>
  );
}
