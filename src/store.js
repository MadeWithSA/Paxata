// Tiny reactive store persisted in localStorage (shared by the public site and the admin panel).
import { useSyncExternalStore } from 'react';
import { seedRooms } from './data.js';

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

let state = {
  rooms: load(K.rooms, null),
  bookings: load(K.bookings, null),
  messages: load(K.messages, null),
  authed: false,
};
if (!Array.isArray(state.rooms) || state.rooms.length !== 24) state.rooms = seedRooms();
if (!Array.isArray(state.bookings)) state.bookings = demoBookings();
if (!Array.isArray(state.messages)) state.messages = demoMessages();
try { state.authed = sessionStorage.getItem(K.auth) === '1'; } catch (e) { /* ignore */ }

const subs = new Set();
function set(patch) {
  state = { ...state, ...patch };
  if ('rooms' in patch) save(K.rooms, state.rooms);
  if ('bookings' in patch) save(K.bookings, state.bookings);
  if ('messages' in patch) save(K.messages, state.messages);
  subs.forEach((f) => f());
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useStore = () => useSyncExternalStore(subscribe, () => state);

const nid = () => Date.now() + Math.floor(Math.random() * 1000);

export const actions = {
  login(u, p) {
    if (u === 'salom' && p === '0000') {
      try { sessionStorage.setItem(K.auth, '1'); } catch (e) { /* ignore */ }
      set({ authed: true });
      return true;
    }
    return false;
  },
  logout() { try { sessionStorage.removeItem(K.auth); } catch (e) { /* ignore */ } set({ authed: false }); },

  addBooking({ roomId, from, to, name, phone }) {
    const r = state.rooms.find((x) => x.id === roomId);
    const n = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5));
    set({ bookings: [{ id: nid(), room: roomId, from, to, name, phone, n, sum: r ? r.price * n : 0, st: 'new' }, ...state.bookings] });
  },
  setBookingStatus(id, st) {
    const b = state.bookings.find((x) => x.id === id);
    if (!b) return;
    let rooms = state.rooms;
    if (st === 'ok') rooms = rooms.map((r) => (r.id === b.room ? { ...r, busy: true } : r));
    if (st === 'no' && b.st === 'ok') rooms = rooms.map((r) => (r.id === b.room ? { ...r, busy: false } : r));
    set({ bookings: state.bookings.map((x) => (x.id === id ? { ...x, st } : x)), rooms });
  },
  deleteBooking(id) { set({ bookings: state.bookings.filter((x) => x.id !== id) }); },

  updateRoom(id, patch) { set({ rooms: state.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }); },
  // returns the id of the restored room, or null if all 24 slots are in use
  addRoom() {
    const slot = state.rooms.find((r) => r.off);
    if (!slot) return null;
    set({ rooms: state.rooms.map((r) => (r.id === slot.id ? { ...r, off: false, busy: false } : r)) });
    return slot.id;
  },
  resetRooms() { set({ rooms: seedRooms() }); },

  addMessage({ name, email, text }) { set({ messages: [{ id: nid(), name, email, text, read: false, at: Date.now() }, ...state.messages] }); },
  readMessage(id) { set({ messages: state.messages.map((m) => (m.id === id ? { ...m, read: true } : m)) }); },
  deleteMessage(id) { set({ messages: state.messages.filter((m) => m.id !== id) }); },

  clearInbox() { set({ bookings: [], messages: [] }); },
  loadDemo() { set({ bookings: demoBookings(), messages: demoMessages() }); },
};

export const visibleRooms = (rooms) => rooms.filter((r) => !r.off);
