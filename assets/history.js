// "Your last results" for the typing test. Kept only in this browser (localStorage); nothing is sent anywhere.
// Pure helpers: typing.js reads and writes the storage and draws the table. Unit test in tests/history.test.js.
(function (root) {
  var CAP = 10;

  // Stored text -> list of entries, newest first. Bad or foreign data gives an empty list instead of an error.
  function parse(s) {
    var a;
    try { a = JSON.parse(s || '[]'); } catch (e) { return []; }
    if (!Array.isArray(a)) return [];
    return a.filter(function (e) { return e && typeof e === 'object' && typeof e.at === 'number'; }).slice(0, CAP);
  }

  // One result, rounded and limited to the fields the table shows.
  function entry(o) {
    return {
      at: +o.at || 0,
      lang: o.lang === 'en' ? 'en' : 'hi',
      kbd: o.lang === 'en' ? '' : (o.kbd === 'kd' ? 'kd' : 'uni'),
      mins: +o.mins || 0,
      secs: Math.round(+o.secs || 0),
      gross: Math.round(+o.gross || 0),
      net: Math.round(+o.net || 0),
      pct: Math.round((+o.pct || 0) * 100) / 100,
      words: Math.round(+o.words || 0)
    };
  }

  // Newest first, at most CAP entries.
  function add(list, e) { return [e].concat(list || []).slice(0, CAP); }

  var api = { CAP: CAP, parse: parse, entry: entry, add: add };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ASHistory = api;
})(this);
