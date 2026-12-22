// Dependency-free Supabase client: PostgREST (/rest/v1) + GoTrue auth (/auth/v1) over fetch.
// Config comes from .env at build time (SUPABASE_URL, SUPABASE_ANON_KEY). Without it the site runs in local demo mode.
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_ANON_KEY || '';
export const enabled = Boolean(URL_ && KEY);

const SK = 'px_sb_session';
let session = null;
try { session = JSON.parse(localStorage.getItem(SK)); } catch (e) { /* ignore */ }
const persist = () => { try { session ? localStorage.setItem(SK, JSON.stringify(session)) : localStorage.removeItem(SK); } catch (e) { /* ignore */ } };

export const hasSession = () => Boolean(session?.access_token);

async function authCall(grant, body) {
  const res = await fetch(`${URL_}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.msg || data.message || res.statusText);
  session = { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600) };
  persist();
  return session;
}

export const signIn = (email, password) => authCall('password', { email, password });

let refreshing = null;
async function accessToken() {
  if (!session) return null; // anonymous: the apikey header alone is enough (new sb_publishable_ keys are not JWTs)
  if (session.expires_at * 1000 - Date.now() < 60_000) {
    refreshing ||= authCall('refresh_token', { refresh_token: session.refresh_token })
      .catch(() => { session = null; persist(); })
      .finally(() => { refreshing = null; });
    await refreshing;
  }
  return session?.access_token || null;
}

export async function signOut() {
  const t = session?.access_token;
  session = null; persist();
  if (t) { try { await fetch(`${URL_}/auth/v1/logout`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${t}` } }); } catch (e) { /* ignore */ } }
}

// rest('GET', 'rooms?select=*&order=id'); body for POST/PATCH; prefer e.g. 'return=minimal'
export async function rest(method, path, { body, prefer } = {}) {
  const token = await accessToken();
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    method,
    headers: { apikey: KEY, ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || res.statusText);
  return data;
}
