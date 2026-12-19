import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { Reveal, PageHead } from '../components/ui.jsx';

function Menu({ meta, h, items }) {
  return (
    <Reveal>
      <span className="meta">{meta}</span><h2>{h}</h2>
      <div className="mn">{items.map(([n, v]) => <div key={n}><em>{n}</em><span>{v}</span></div>)}</div>
    </Reveal>
  );
}

export default function Spa() {
  const { t } = useI18n();
  return (
    <>
      <PageHead k="spa" />
      <section className="tc">
        <Menu meta={t('spa.spaMeta')} h={t('spa.spaH')} items={t('spa.spaItems')} />
        <Menu meta={t('spa.restMeta')} h={t('spa.restH')} items={t('spa.restItems')} />
      </section>
      <section className="sec alt cta-band">
        <Reveal><h2>{t('spa.cta')}</h2><Link className="btn pri" to="contacts">{t('spa.ctaBtn')}</Link></Reveal>
      </section>
    </>
  );
}
