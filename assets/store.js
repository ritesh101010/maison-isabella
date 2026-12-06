/* Prototype store: date offers (line = the date, amount = estimated cost) live in this browser (localStorage). Swap for a real backend before launch. */
(function () {
  var KEY = 'mi_bids_v2', WKEY = 'mi_winner_v1', OFFSET = 34; // OFFSET: earlier bidders shown in the counter
  var now = Date.now(), H = 36e5;
  var SEED = [
    { id: 's1', name: 'Thomas', age: 34, amount: 1250, line: 'A weekend in Paris: first class on the train, dinner at a little bistro in Montmartre and breakfast overlooking the Seine.', ig: '@thomas.cooks', at: now - 2 * H, star: false },
    { id: 's2', name: 'Ruben', age: 38, amount: 450, line: 'Sunset sailing on the IJsselmeer, champagne on deck and my grandmother\'s apple pie for dessert.', ig: '@rubenvdb', at: now - 26 * H, star: false },
    { id: 's3', name: 'Daan', age: 31, amount: 150, line: 'A rooftop picnic in Amsterdam. I will arrange the blankets, the playlist and the stars.', ig: '@daan.outdoors', at: now - 50 * H, star: false }
  ];
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {}
    localStorage.setItem(KEY, JSON.stringify(SEED));
    return SEED.slice();
  }
  function write(list) { localStorage.setItem(KEY, JSON.stringify(list)); window.dispatchEvent(new Event('mi-change')); }
  window.MI = {
    all: read,
    add: function (b) {
      var list = read();
      b.id = 'b' + Date.now().toString(36); b.at = Date.now(); b.star = false;
      list.push(b); write(list); return b;
    },
    update: function (id, patch) { write(read().map(function (b) { return b.id === id ? Object.assign({}, b, patch) : b; })); },
    remove: function (id) { write(read().filter(function (b) { return b.id !== id; })); if (MI.winner() === id) MI.setWinner(null); },
    top: function () { return read().reduce(function (m, b) { return Math.max(m, b.amount); }, 0); },
    bidders: function () { return OFFSET + read().length; },
    winner: function () { return localStorage.getItem(WKEY); },
    setWinner: function (id) { id ? localStorage.setItem(WKEY, id) : localStorage.removeItem(WKEY); window.dispatchEvent(new Event('mi-change')); },
    reset: function () { localStorage.removeItem(KEY); localStorage.removeItem(WKEY); read(); window.dispatchEvent(new Event('mi-change')); },
    est: function (n) { return n ? 'est. ' + MI.eur(n) : 'Free'; },
    eur: function (n) { return '€' + new Intl.NumberFormat('en-GB').format(Math.round(n)); },
    ago: function (t) {
      var m = Math.round((Date.now() - t) / 6e4);
      if (m < 1) return 'Just now'; if (m < 60) return m + ' min ago';
      var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
      var d = Math.round(h / 24); return d === 1 ? 'Yesterday' : d + ' days ago';
    }
  };
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === WKEY) window.dispatchEvent(new Event('mi-change')); });
})();
