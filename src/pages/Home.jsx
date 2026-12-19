import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { Reveal, CountUp, SectionHead } from '../components/ui.jsx';
import { RoomCategoryCards } from './Rooms.jsx';
import { img } from '../data.js';

export function Wings() {
  const { t } = useI18n();
  const w = t('home.wings');
  return (
    <section className="wings">
      <div className="ph photo" style={{ '--im': `url(${img('be')})` }} role="img" aria-label="PAXATA" />
      <Reveal className="rt">
        <h2>{w.h}<em>{w.em}</em></h2>
        <div className="nums">{w.stats.map((s) => <div key={s.l}><CountUp value={s.n} /><small>{s.l}</small></div>)}</div>
        <p>{w.p1}</p>
        <p>{w.p2}</p>
        <div className="two"><button className="btn" onClick={() => alert(w.brochureNote)}>{w.brochure}</button><Link className="btn" to="rooms">{w.all}</Link></div>
      </Reveal>
    </section>
  );
}

export function Story() {
  const { t } = useI18n();
  const s = t('home.story');
  return (
    <section className="story alt">
      <Reveal className="l">
        <span className="meta">{s.meta}</span>
        <h2>{s.h}<em>{s.em}</em></h2>
        <div className="cols"><p>{s.p1}</p><p>{s.p2}</p></div>
        <Link className="btn ghost" to="about">{s.btn}</Link>
      </Reveal>
      <Reveal className="r" delay={120}><div className="frame"><div className="ph photo" style={{ '--im': `url(${img('te')})` }} role="img" aria-label="PAXATA" /></div></Reveal>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n();
  const vid = useRef(null);
  useEffect(() => {
    document.title = 'PAXATA — boutique hotel';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) vid.current?.pause();
  }, []);
  const mq = t('home.marquee');
  const exp = t('home.exp');
  return (
    <>
      <section className="hero">
        <video ref={vid} className="hero-video" src="./video/hero.mp4" poster="./video/poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
        <div className="hero-shade" />
        <div className="hero-bottom">
          <div className="hero-meta"><span className="meta">{t('home.est')}</span><span className="meta">{t('home.loc')}</span></div>
          <p className="hero-tag"><em>{t('home.tag')}</em></p>
          <div className="hero-cta">
            <a className="btn glass" href="tel:+998712000000">{t('home.call')}</a>
            <Link className="btn pri" to="plan">{t('home.toPlan')}</Link>
          </div>
        </div>
      </section>

      <div className="mq" aria-hidden="true"><div>{[...mq, ...mq, ...mq].map((x, i) => <span key={i}><i>✦</i>{x}</span>)}</div></div>

      <Story />

      <section className="sec">
        <SectionHead className="rv in" meta={t('home.feat.meta')} h={t('home.feat.h')} em={t('home.feat.em')} />
        <RoomCategoryCards />
      </section>

      <Wings />

      <section className="sec exp">
        <Reveal><SectionHead meta={exp.meta} h={exp.h} em={exp.em} /></Reveal>
        <div className="cg three">
          {exp.items.map((x, i) => (
            <Reveal as="article" className="cd" key={x.to} delay={i * 100}>
              <div className="art"><i style={{ '--c': `url(${img(['dd', 'fd', 'fa'][i])})` }} /></div>
              <div className="bd"><span className="meta">{x.meta}</span><h3>{x.t}</h3><p>{x.d}</p><Link className="btn" to={x.to}>{t('common.more')} →</Link></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="duo">
        {t('home.duo').map((d, i) => (
          <Link key={d.to} to={d.to} style={{ '--p': `url(${img(i ? 'fa' : 'di')})` }}><span className="meta">{d.meta}</span><h3>{d.t}</h3></Link>
        ))}
      </section>
    </>
  );
}
