import { useI18n } from '../i18n/index.jsx';
import { Reveal, PageHead, SectionHead } from '../components/ui.jsx';
import { Story, Wings } from './Home.jsx';

export default function About() {
  const { t } = useI18n();
  const tl = t('about.tl'), v = t('about.values');
  return (
    <>
      <PageHead k="about" />
      <Story />
      <Wings />
      <section className="sec">
        <Reveal><SectionHead meta={tl.meta} h={tl.h} em={tl.em} /></Reveal>
        <Reveal className="tl">{tl.items.map((x) => <div key={x.y}><b>{x.y}</b><p>{x.t}</p></div>)}</Reveal>
      </section>
      <section className="sec alt">
        <Reveal><SectionHead meta={v.meta} h={v.h} /></Reveal>
        <div className="vals">{v.items.map((x, i) => <Reveal key={x.t} delay={i * 100}><b>0{i + 1}</b><h3>{x.t}</h3><p>{x.d}</p></Reveal>)}</div>
      </section>
    </>
  );
}
