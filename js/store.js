// 資料存取層：目前存在 localStorage，之後換後端只需改這個檔案
import { SEED_LISTINGS, HOSTS } from './data.js';

const KEY = 'stay-match-v1';
const initial = () => ({
  role: 'traveler',
  hostId: 'h1',
  profile: { name: '', persona: 'nomad', job: '', city: '', budget: 20000, stay: 30, minSpeed: 100, musts: [], bio: '' },
  listings: SEED_LISTINGS,
  favorites: [],
  inquiries: [],
});

let state = load();
function load() {
  try { return { ...initial(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return initial(); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

export const store = {
  get role() { return state.role; },
  setRole(r) { state.role = r; save(); },
  get hostId() { return state.hostId; },
  setHostId(id) { state.hostId = id; save(); },
  hosts: HOSTS,
  host(id) { return HOSTS.find(h => h.id === id); },
  get profile() { return state.profile; },
  saveProfile(p) { state.profile = p; save(); },
  listings() { return state.listings; },
  listing(id) { return state.listings.find(l => l.id === id); },
  myListings() { return state.listings.filter(l => l.hostId === state.hostId); },
  upsertListing(l) {
    const i = state.listings.findIndex(x => x.id === l.id);
    if (i >= 0) state.listings[i] = l; else state.listings.unshift({ ...l, id: 'l' + Date.now(), hostId: state.hostId });
    save();
  },
  deleteListing(id) { state.listings = state.listings.filter(l => l.id !== id); save(); },
  isFav(id) { return state.favorites.includes(id); },
  toggleFav(id) { state.favorites = this.isFav(id) ? state.favorites.filter(x => x !== id) : [...state.favorites, id]; save(); },
  favorites() { return state.favorites.map(id => this.listing(id)).filter(Boolean); },
  addInquiry(q) { state.inquiries.unshift({ ...q, id: 'q' + Date.now(), status: 'pending', created: new Date().toISOString(), reply: '' }); save(); },
  myInquiries() { return state.inquiries; },
  receivedInquiries() { const mine = new Set(this.myListings().map(l => l.id)); return state.inquiries.filter(q => mine.has(q.listingId)); },
  updateInquiry(id, patch) { const q = state.inquiries.find(x => x.id === id); Object.assign(q, patch); save(); },
  reset() { state = initial(); save(); },
};
