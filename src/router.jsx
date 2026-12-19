// Minimal hash router: works on any static host and when opening dist/index.html from disk.
import { useEffect, useSyncExternalStore } from 'react';

const subscribe = (f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
const snap = () => location.hash;

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, snap, () => '');
  const [path, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) };
}

export const href = (to) => `#/${to}`.replace(/\/$/, '') || '#/';
export const navigate = (to) => { location.hash = href(to); };

export function Link({ to, className = '', activeClass = 'on', exact = true, children, ...rest }) {
  const { path } = useRoute();
  const clean = to.split('?')[0];
  const active = exact ? path === clean : path === clean || path.startsWith(clean + '/');
  return (
    <a href={href(to)} className={`${className} ${active ? activeClass : ''}`.trim()} aria-current={active ? 'page' : undefined} {...rest}>
      {children}
    </a>
  );
}

export function ScrollTop({ on }) {
  useEffect(() => { window.scrollTo(0, 0); }, [on]);
  return null;
}
