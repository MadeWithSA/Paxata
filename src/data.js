// Static hotel data. Room names are brand names (not translated); views/labels are translated via i18n keys.
export const FLOOR_COUNT = 3;

// [name, area, guests, viewKey, price, bed]
const KINDS = [
  ['Garden Standard', 28, 2, 'garden', 140, 'queen'], ['Garden Twin', 32, 2, 'garden', 150, 'twin'],
  ['Courtyard Studio', 36, 2, 'courtyard', 170, 'queen'], ['Terrace Garden', 48, 3, 'terraceGarden', 210, 'king'],
  ['Deluxe Garden', 42, 2, 'garden', 240, 'king'], ['Deluxe Courtyard', 44, 2, 'courtyard', 250, 'king'],
  ['Deluxe Twin', 46, 3, 'city', 260, 'twin'], ['Deluxe Corner', 52, 3, 'cityGarden', 290, 'king'],
  ['Junior Suite', 62, 3, 'city', 340, 'king'], ['Family Suite', 74, 4, 'garden', 390, 'twin'],
  ['Spa Suite', 78, 2, 'spaGarden', 430, 'king'], ['Paxata Penthouse', 120, 4, 'panorama', 780, 'king'],
];
const BUSY = [[2, 5], [1, 4, 6], [0, 3, 7]];

export const VIEW_KEYS = ['garden', 'courtyard', 'terraceGarden', 'city', 'cityGarden', 'spaGarden', 'panorama'];
export const BEDS = ['queen', 'king', 'twin'];

export function seedRooms() {
  const rooms = [];
  for (let f = 0; f < FLOOR_COUNT; f++) {
    for (let i = 0; i < 8; i++) {
      const idx = f * 4 + (i % 4), k = KINDS[idx];
      rooms.push({
        id: (f + 1) * 100 + i + 1, f, i, kind: idx, name: k[0], area: k[1] + (i > 3 ? 4 : 0), g: k[2], view: k[3],
        price: k[4] + (i > 3 ? 15 : 0), bed: k[5], busy: BUSY[f].includes(i), off: false,
      });
    }
  }
  return rooms;
}

export const categoryOf = (room) => (room.kind < 4 ? 'standard' : room.kind < 8 ? 'deluxe' : room.kind < 11 ? 'suite' : 'penthouse');

const CAT_IMG = { standard: 'be', deluxe: 'te', suite: 'fd', penthouse: 'dd' };
// absolute URL: CSS custom properties resolve relative url() against the stylesheet, not the page
const BASE = typeof document === 'undefined' ? './' : new URL('.', document.baseURI).href;
export const img = (name) => `${BASE}img/${name}.webp`;
export const roomImage = (room) => img(CAT_IMG[categoryOf(room)]);
export const GALLERY = ['be', 'te', 'fd', 'dd', 'di', 'fa'];

export const money = (n) => `$${Number(n).toLocaleString('en-US')}`;
