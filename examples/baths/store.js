// Harbour Baths, an invented swimming pool. Both versions of the site share this file: same facts, same rules, same requests.
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const POOLS = {
  'Main pool': [[7, 21], [7, 21], [7, 21], [7, 21], [7, 22], [8, 19], [8, 18]],
  'Learner pool': [[15, 19], [15, 19], [13, 19], null, [15, 19], [9, 17], [9, 13]],
  'Sauna': [[12, 21], [12, 21], [12, 21], [12, 21], [12, 22], [10, 19], [10, 18]],
};
const PRICES = [['Adult', 6], ['Child', 3.5], ['Reduced', 4], ['Sauna', 9], ['Ten swims', 50]], LEVELS = ['Beginner', 'Improver', 'Front crawl', 'Water confidence'];
const LANES = 6, free = h => [5, 4, 2, 3, 4, 5, 3, 2, 4, 4, 1, 1, 2, 3, 5][h - 7] ?? 6;
const INFO = { street: '12 Quay Street', bus: 'Bus 4, stop Old Harbour', phone: '01 55 50 12 34', mail: 'hello@harbourbaths.example', temp: 27, notice: 'The learner pool is closed on Thursdays for school lessons.', bring: 'Bring a swimming cap and a €1 coin for the locker.' };
const now = () => new Date(), dayIndex = (d = now()) => (d.getDay() + 6) % 7, hour = (d = now()) => d.getHours() + d.getMinutes() / 60, hh = h => `${h}:00`, money = n => `€${n.toFixed(2)}`;
const openNow = pool => { const t = POOLS[pool][dayIndex()], h = hour(); return t && h >= t[0] && h < t[1] ? t[1] : 0; };
// The next time a pool opens: { day, at, today }
const nextOpen = pool => { for (let i = 0; i < 8; i++) { const k = (dayIndex() + i) % 7, t = POOLS[pool][k]; if (t && (i || hour() < t[0])) return { day: DAYS[k], at: t[0], today: !i }; } };
const total = (a, c, r) => a * PRICES[0][1] + c * PRICES[1][1] + r * PRICES[2][1];
const SENT = { bookings: [], mails: [] };
const book = b => { SENT.bookings.push(b); return `${b.level} lesson on ${b.day} at ${b.time} for ${b.name}. We wrote to ${b.email}.`; }, unbook = () => SENT.bookings.pop(), subscribe = m => { SENT.mails.push(m); };
