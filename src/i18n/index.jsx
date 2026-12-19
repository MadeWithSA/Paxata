import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import ru from './ru.js';
import en from './en.js';
import uz from './uz.js';

export const LANGS = ['ru', 'en', 'uz'];
const DICTS = { ru, en, uz };
const Ctx = createContext(null);

const read = () => {
  try {
    const s = localStorage.getItem('px_lang');
    if (LANGS.includes(s)) return s;
  } catch (e) { /* ignore */ }
  const n = (navigator.language || 'ru').slice(0, 2);
  return LANGS.includes(n) ? n : 'ru';
};

const dig = (o, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(read);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem('px_lang', l); } catch (e) { /* ignore */ }
  }, []);
  const value = useMemo(() => {
    const t = (key, vars) => {
      let v = dig(DICTS[lang], key);
      if (v == null) v = dig(en, key);
      if (v == null) return key;
      if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
      return v;
    };
    const locale = { ru: 'ru-RU', en: 'en-GB', uz: 'en-GB' }[lang];
    return { lang, setLang, t, locale };
  }, [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
