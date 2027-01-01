// Packhouse, an invented back office for a small shop. Both versions share this file: same orders, same rules, same export.
const STATES = ['New', 'Packed', 'Shipped', 'Cancelled'], CARRIERS = ['Post', 'Courier', 'Pickup'];
const P = { lamp: ['Brass desk lamp', 68], vase: ['Stoneware vase', 42], tray: ['Oak tray', 35], rug: ['Wool rug', 190], mug: ['Enamel mug', 14], clock: ['Wall clock', 55], throw: ['Linen throw', 78] };
const S = { picked: new Set(), orders: [
  ['1048', 'Nadia Roche', 'Lyon', 'lamp', 1, 'New', 'Courier', -4, 'Gift, no invoice in the box'], ['1049', 'Tom Ferris', 'Leeds', 'mug', 6, 'New', 'Post', -3, ''], ['1051', 'Ana Duarte', 'Porto', 'rug', 1, 'Packed', 'Courier', -1, 'Ring twice'],
  ['1052', 'Jonas Beck', 'Bremen', 'vase', 2, 'New', 'Post', 0, ''], ['1053', 'Mei Tanaka', 'Paris', 'throw', 1, 'New', 'Pickup', 0, 'Comes at noon'], ['1054', 'Oskar Lind', 'Malmö', 'tray', 3, 'Packed', 'Post', 1, ''],
  ['1055', 'Clara Moss', 'Bristol', 'clock', 1, 'New', 'Post', 1, ''], ['1056', 'Yusuf Kaya', 'Ghent', 'lamp', 2, 'New', 'Courier', 2, ''], ['1057', 'Elena Conti', 'Turin', 'vase', 1, 'New', 'Post', 2, 'Call before delivery'],
  ['1058', 'Hugo Blanc', 'Nantes', 'mug', 4, 'New', 'Pickup', 3, ''], ['1044', 'Ruth Adler', 'Basel', 'tray', 1, 'Shipped', 'Post', -6, ''], ['1045', 'Liam Byrne', 'Cork', 'throw', 2, 'Shipped', 'Courier', -5, ''], ['1046', 'Sara Holm', 'Oslo', 'clock', 1, 'Cancelled', 'Post', -5, 'Changed her mind'],
].map(([id, who, city, item, qty, state, by, due, note]) => ({ id, who, city, item, qty, state, by, due, note })) };
const price = o => P[o.item][1] * o.qty, euro = n => '€' + n.toLocaleString('en-GB'), waiting = o => o.state === 'New' || o.state === 'Packed', late = o => waiting(o) && o.due < 0;
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''); };
const when = o => !waiting(o) ? day(o.due) : o.due < 0 ? `${-o.due} day${o.due < -1 ? 's' : ''} late` : o.due ? o.due === 1 ? 'Tomorrow' : day(o.due) : 'Today';
const sorters = { due: (a, b) => a.due - b.due || a.id - b.id, who: (a, b) => a.who.localeCompare(b.who), total: (a, b) => price(b) - price(a), id: (a, b) => a.id - b.id };
const find = (q, state) => S.orders.filter(o => (!state || (state === 'Waiting' ? waiting(o) : o.state === state)) && [o.id, o.who, o.city, P[o.item][0], o.note].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const csv = l => ['Order,Customer,City,Item,Quantity,Total,Status,Carrier,Note', ...[...l].sort(sorters.id).map(o => [o.id, o.who, o.city, P[o.item][0], o.qty, price(o), o.state, o.by, `"${o.note}"`].join(','))].join('\n');
const save = t => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'orders.csv'; a.click(); };
