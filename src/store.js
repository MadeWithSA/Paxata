// Reactive store. Two modes:
//  - Supabase (when SUPABASE_URL / SUPABASE_ANON_KEY are set at build time): data lives in the database, admin signs in with Supabase Auth.
//  - Local demo (no keys): data lives in localStorage, admin login salom / 0000.
import { useSyncExternalStore } from 'react';
import { seedRooms } from './data.js';
import { enabled, hasSession, rest, signIn, signOut } from './supabase.js';

export const cloud = enabled;

// ---------- row mapping (DB column names <-> UI field names) ----------
const roomFrom = (r) => ({ id: r.id, f: r.floor, i: r.slot, kind: r.kind, name: r.name, area: r.area, g: r.guests, view: r.view_key, price: Number(r.price), bed: r.bed, busy: r.busy, off: r.hidden });
const roomTo = (r) => ({ id: r.id, floor: r.f, slot: r.i, kind: r.kind, name: r.name, area: r.area, guests: r.g, view_key: r.view, price: r.price, bed: r.bed, busy: r.busy, hidden: r.off });
const ROOM_PATCH = { name: 'name', area: 'area', g: 'guests', price: 'price', view: 'view_key', bed: 'bed', busy: 'busy', off: 'hidden' };
const bookingFrom = (b) => ({ id: b.id, room: b.room_id, from: b.check_in, to: b.check_out, name: b.guest_name, phone: b.phone, n: b.nights, sum: Number(b.total), st: b.status, at: b.created_at });
const messageFrom = (m) => ({ id: m.id, name: m.name, email: m.email, text: m.body, read: m.is_read, at: Date.parse(m.created_at) });

// ---------- local persistence (demo mode) ----------
const K = { rooms: 'px2_rooms', bookings: 'px2_bookings', messages: 'px2_messages', auth: 'px2_auth' };
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

const demoBookings = () => {
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  return [
    { id: 1, room: 205, from: day(3), to: day(6), name: 'Aziza Karimova', phone: '+998 90 123 45 67', sum: 765, n: 3, st: 'new' },
    { id: 2, room: 304, from: day(10), to: day(12), name: 'John Miller', phone: '+1 415 555 0134', sum: 680, n: 2, st: 'ok' },
    { id: 3, room: 102, from: day(1), to: day(2), name: 'Олег Петров', phone: '+7 916 555 12 34', sum: 150, n: 1, st: 'no' },
  ];
};
const demoMessages = () => [
  { id: 1, name: 'Dilnoza', email: 'dilnoza@example.com', text: 'Здравствуйте! Хотим провести свадьбу на 80 гостей в мае. Есть ли свободные даты?', read: false, at: Date.now() - 36e5 },
  { id: 2, name: 'Sam Carter', email: 'sam@example.com', text: 'Do you offer airport transfer from Tashkent International?', read: true, at: Date.now() - 864e5 },
];

let state;
if (cloud) {
  state = { rooms: seedRooms(), bookings: [], messages: [], authed: false, ready: false };
} else {
  state = { rooms: load(K.rooms, null), bookings: load(K.bookings, null), messages: load(K.messages, null), authed: false, ready: true };
  if (!Array.isArray(state.rooms) || state.rooms.length !== 24) state.rooms = seedRooms();
  if (!Array.isArray(state.bookings)) state.bookings = demoBookings();
  if (!Array.isArray(state.messages)) state.messages = demoMessages();
  try { state.authed = sessionStorage.getItem(K.auth) === '1'; } catch (e) { /* ignore */ }
}

const subs = new Set();
function set(patch) {
  state = { ...state, ...patch };
  if (!cloud) {
    if ('rooms' in patch) save(K.rooms, state.rooms);
    if ('bookings' in patch) save(K.bookings, state.bookings);
    if ('messages' in patch) save(K.messages, state.messages);
  }
  subs.forEach((f) => f());
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useStore = () => useSyncExternalStore(subscribe, () => state);

const nid = () => Date.now() + Math.floor(Math.random() * 1000);
const fail = (e) => { console.error(e); alert(e?.message || String(e)); };

// ---------- Supabase loaders ----------
async function loadRooms() { set({ rooms: (await rest('GET', 'rooms?select=*&order=id')).map(roomFrom), ready: true }); }
async function loadAdminData() {
  const [b, m] = await Promise.all([rest('GET', 'bookings?select=*&order=created_at.desc'), rest('GET', 'messages?select=*&order=created_at.desc')]);
  set({ bookings: b.map(bookingFrom), messages: m.map(messageFrom) });
}
// RLS only lets a user read their own row of "admins", so a non-empty answer means "this user is an admin"
const isAdmin = async () => (await rest('GET', 'admins?select=user_id')).length > 0;

async function initCloud() {
  try { await loadRooms(); } catch (e) { console.error(e); set({ ready: true }); }
  if (hasSession()) {
    try { if (await isAdmin()) { set({ authed: true }); await loadAdminData(); } else await signOut(); } catch (e) { console.error(e); }
  }
  setInterval(async () => {
    if (document.hidden) return;
    try { await loadRooms(); if (state.authed) await loadAdminData(); } catch (e) { /* offline: try again next tick */ }
  }, 20_000);
}
if (cloud) initCloud();

// ---------- actions ----------
export const actions = {
  // resolves to { ok: true } or { ok: false, error: 'forbidden' | message }
  async login(email, password) {
    if (!cloud) {
      if (email === 'salom' && password === '0000') { try { sessionStorage.setItem(K.auth, '1'); } catch (e) { /* ignore */ } set({ authed: true }); return { ok: true }; }
      return { ok: false };
    }
    try {
      await signIn(email, password);
      if (!(await isAdmin())) { await signOut(); return { ok: false, error: 'forbidden' }; }
      set({ authed: true });
      await loadAdminData();
      return { ok: true };
    } catch (e) { return { ok: false, error: e.message }; }
  },
  async logout() {
    if (cloud) { await signOut(); set({ authed: false, bookings: [], messages: [] }); return; }
    try { sessionStorage.removeItem(K.auth); } catch (e) { /* ignore */ }
    set({ authed: false });
  },

  // public: throws on failure so the form can show an error
  async addBooking({ roomId, from, to, name, phone }) {
    if (cloud) {
      await rest('POST', 'bookings', { body: { room_id: roomId, check_in: from, check_out: to, guest_name: name, phone }, prefer: 'return=minimal' });
      return;
    }
    const r = state.rooms.find((x) => x.id === roomId);
    const n = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5));
    set({ bookings: [{ id: nid(), room: roomId, from, to, name, phone, n, sum: r ? r.price * n : 0, st: 'new' }, ...state.bookings] });
  },
  async addMessage({ name, email, text }) {
    if (cloud) { await rest('POST', 'messages', { body: { name, email, body: text }, prefer: 'return=minimal' }); return; }
    set({ messages: [{ id: nid(), name, email, text, read: false, at: Date.now() }, ...state.messages] });
  },

  async setBookingStatus(id, st) {
    if (cloud) {
      try { await rest('PATCH', `bookings?id=eq.${id}`, { body: { status: st }, prefer: 'return=minimal' }); await Promise.all([loadAdminData(), loadRooms()]); } catch (e) { fail(e); }
      return;
    }
    const b = state.bookings.find((x) => x.id === id);
    if (!b) return;
    let rooms = state.rooms;
    if (st === 'ok') rooms = rooms.map((r) => (r.id === b.room ? { ...r, busy: true } : r));
    if (st === 'no' && b.st === 'ok') rooms = rooms.map((r) => (r.id === b.room ? { ...r, busy: false } : r));
    set({ bookings: state.bookings.map((x) => (x.id === id ? { ...x, st } : x)), rooms });
  },
  async deleteBooking(id) {
    if (cloud) { try { await rest('DELETE', `bookings?id=eq.${id}`, { prefer: 'return=minimal' }); await Promise.all([loadAdminData(), loadRooms()]); } catch (e) { fail(e); } return; }
    set({ bookings: state.bookings.filter((x) => x.id !== id) });
  },

  async updateRoom(id, patch) {
    if (cloud) {
      const body = {};
      for (const k in patch) body[ROOM_PATCH[k]] = patch[k];
      try { await rest('PATCH', `rooms?id=eq.${id}`, { body, prefer: 'return=minimal' }); } catch (e) { fail(e); return; }
    }
    set({ rooms: state.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  },
  // resolves to the id of the restored room, or null if all 24 slots are in use
  async addRoom() {
    const slot = state.rooms.find((r) => r.off);
    if (!slot) return null;
    await actions.updateRoom(slot.id, { off: false, busy: false });
    return slot.id;
  },
  async resetRooms() {
    if (cloud) {
      try { await rest('POST', 'rooms?on_conflict=id', { body: seedRooms().map(roomTo), prefer: 'resolution=merge-duplicates,return=minimal' }); await loadRooms(); } catch (e) { fail(e); }
      return;
    }
    set({ rooms: seedRooms() });
  },

  async readMessage(id) {
    if (cloud) { try { await rest('PATCH', `messages?id=eq.${id}`, { body: { is_read: true }, prefer: 'return=minimal' }); } catch (e) { fail(e); return; } }
    set({ messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)) });
  },
  async deleteMessage(id) {
    if (cloud) { try { await rest('DELETE', `messages?id=eq.${id}`, { prefer: 'return=minimal' }); } catch (e) { fail(e); return; } }
    set({ messages: state.messages.filter((m) => m.id !== id) });
  },

  async clearInbox() {
    if (cloud) {
      try { await Promise.all([rest('DELETE', 'bookings?id=gt.0', { prefer: 'return=minimal' }), rest('DELETE', 'messages?id=gt.0', { prefer: 'return=minimal' })]); await Promise.all([loadAdminData(), loadRooms()]); } catch (e) { fail(e); }
      return;
    }
    set({ bookings: [], messages: [] });
  },
  loadDemo() { if (!cloud) set({ bookings: demoBookings(), messages: demoMessages() }); },
};

export const visibleRooms = (rooms) => rooms.filter((r) => !r.off);
