import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { useStore, visibleRooms } from '../store.js';
import { Reveal, PageHead, SectionHead } from '../components/ui.jsx';
import { categoryOf, img, money, roomImage } from '../data.js';

const CAT_IMG = { standard: 'be', deluxe: 'te', suite: 'fd', penthouse: 'dd' };

export function RoomCategoryCards() {
  const { t } = useI18n();
  return (
    <div className="cg">
      {t('rooms.cats').map((c, i) => (
        <Reveal as="article" className="cd" key={c.k} delay={i * 80}>
          <div className="art"><i style={{ '--c': `url(${img(CAT_IMG[c.k])})` }} /></div>
          <div className="bd">
            <span className="meta">{c.meta}</span><h3>{c.t}</h3><p>{c.d}</p>
            <b className="pr">{t('common.from')} {money(c.price)}</b>
            <Link className="btn" to="plan">{t('rooms.pick')}</Link>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export default function Rooms() {
  const { t } = useI18n();
  const { rooms } = useStore();
  const [floor, setFloor] = useState(0);
  const [onlyFree, setOnlyFree] = useState(false);
  const [sort, setSort] = useState('id');
  const floors = t('floors');
  const cats = t('rooms.cats');

  const list = useMemo(() => {
    let l = visibleRooms(rooms).filter((r) => (!floor || r.f === floor - 1) && (!onlyFree || !r.busy));
    if (sort === 'asc') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'desc') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [rooms, floor, onlyFree, sort]);

  return (
    <>
      <PageHead k="rooms" />
      <section><RoomCategoryCards /></section>
      <section className="sec">
        <Reveal><SectionHead meta={t('rooms.allMeta')} h={t('rooms.allH')} em={t('rooms.allEm')} /></Reveal>
        <div className="filters">
          <div className="seg wide" role="group">
            <button className={!floor ? 'on' : ''} onClick={() => setFloor(0)}>{t('rooms.floorAll')}</button>
            {floors.map((f, i) => <button key={i} className={floor === i + 1 ? 'on' : ''} onClick={() => setFloor(i + 1)}>{f.n}</button>)}
          </div>
          <label className="chk"><input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} />{t('rooms.onlyFree')}</label>
          <label className="sel-l">{t('rooms.sortLabel')}
            <select value={sort} onChange={(e) => setSort(e.target.value)}>{Object.entries(t('rooms.sort')).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
        </div>
        {list.length === 0 ? <p className="empty">{t('rooms.empty')}</p> : (
          <div className="cg rooms-grid">
            {list.map((r) => {
              const cat = cats.find((c) => c.k === categoryOf(r));
              return (
                <article className={`cd${r.busy ? ' is-busy' : ''}`} key={r.id}>
                  <div className="art"><i style={{ '--c': `url(${roomImage(r)})` }} /><span className={`pill ${r.busy ? 'b' : 'f'}`}>{r.busy ? t('common.busy') : t('common.free')}</span></div>
                  <div className="bd">
                    <span className="meta">№{r.id} · {cat.t} · {r.area} {t('common.sqm')}</span>
                    <h3>{r.name}</h3>
                    <p>{t(`view.${r.view}`)} · {r.g} {t('common.guestsShort')} · {r.bed.toUpperCase()}</p>
                    <b className="pr">{money(r.price)} <small>/ {t('common.night')}</small></b>
                    <Link className="btn" to={`rooms/${r.id}`}>{t('rooms.open')} →</Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
