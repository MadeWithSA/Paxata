import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Ctx = createContext(null);
const read = () => {
  try { const s = localStorage.getItem('px_theme'); if (s === 'light' || s === 'dark') return s; } catch (e) { /* ignore */ }
  return 'dark';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(read);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const set = useCallback((t) => { setTheme(t); try { localStorage.setItem('px_theme', t); } catch (e) { /* ignore */ } }, []);
  const value = useMemo(() => ({ theme, set, toggle: () => set(theme === 'dark' ? 'light' : 'dark') }), [theme, set]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
