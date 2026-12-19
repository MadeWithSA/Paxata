import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { Reveal, PageHead } from '../components/ui.jsx';
import { img } from '../data.js';

export default function Events() {
  const { t } = useI18n();
  const pics = ['fd', 'di', 'dd'];
  return (
    <>
      <PageHead k="events" />
      <section>
        <div className="cg three">
          {t('events.items').map((x, i) => (
            <Reveal as="article" className="cd" key={x.t} delay={i * 100}>
              <div className="art"><i style={{ '--c': `url(${img(pics[i])})` }} /></div>
              <div className="bd"><span className="meta">{x.meta}</span><h3>{x.t}</h3><p>{x.d}</p><Link className="btn" to="contacts">{t('events.btn')}</Link></div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
