// Name and date printed in a white band at the bottom of a photo (some forms ask for it).
// Pure layout and text helpers live here so they can be tested without a browser; resize.js does the drawing.
(function (root) {
  var BAND = 0.2;      // the band is one fifth of the finished picture's height
  var MIN_FONT = 9;    // below this many pixels the letters stop being readable
  var MAX_NAME = 40;

  // Height of the band for a finished picture of height h.
  function band(h) { return Math.max(1, Math.round(h * BAND)); }

  // Finished height for a photo part of height photoH (used when no pixel size is fixed).
  function totalFor(photoH) { return Math.max(2, Math.round(photoH / (1 - BAND))); }

  // Shape (width / height) the crop frame needs so that photo + band fill w x h exactly.
  function photoAspect(w, h) { return w / (h - band(h)); }

  function cleanName(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
  }

  // '2026-12-07' -> '07-12-2026' (or with '/' or '.'). Returns '' for anything that is not a real date.
  function formatDate(iso, sep) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || mo < 1 || mo > 12 || d < 1) return '';
    var days = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (d > days[mo - 1]) return '';
    sep = sep === '/' || sep === '.' ? sep : '-';
    return m[3] + sep + m[2] + sep + m[1];
  }

  // Today in the browser's own time zone, as yyyy-mm-dd.
  function todayIso(now) {
    var t = now || new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return t.getFullYear() + '-' + two(t.getMonth() + 1) + '-' + two(t.getDate());
  }

  // Is the date later than today? (A photo cannot have been taken in the future.)
  function inFuture(iso, now) { return !!formatDate(iso) && String(iso) > todayIso(now); }

  // Largest font size (not above `top`) at which every text fits into `room`.
  function fitSize(texts, top, room, measure) {
    var size = Math.max(1, top);
    texts.forEach(function (t) {
      var at = measure(t, size);
      if (at > room) size = Math.max(1, Math.floor(size * room / at));
      while (size > 1 && measure(t, size) > room) size--;
    });
    return size;
  }

  // Split a name into two lines at the space that leaves the longer line shortest. null when there is no space.
  function splitName(name, measure) {
    var words = name.split(' '), best = null;
    for (var i = 1; i < words.length; i++) {
      var a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      var longer = Math.max(measure(a, 100), measure(b, 100));
      if (!best || longer < best.longer) best = { a: a, b: b, longer: longer };
    }
    return best ? [best.a, best.b] : null;
  }

  // Where the lines go. measure(text, px) must return the text's width at that font size.
  // Name on one line and the date below it; a name too long to stay readable on one line is split over two.
  // Returns { bandH, photoH, size, small, lines: [{ text, y }] }, y = vertical middle of the line.
  function layout(w, h, name, date, measure) {
    var bandH = band(h), photoH = h - bandH;
    var nm = cleanName(name), dt = String(date || '');
    var texts = [nm, dt].filter(function (t) { return t; });
    var room = Math.max(1, w - 2 * Math.max(2, Math.round(w * 0.04)));
    var tops = { 1: 0.6, 2: 0.4, 3: 0.29 }, mids = { 1: [0.5], 2: [0.28, 0.74], 3: [0.18, 0.5, 0.82] };
    var size = fitSize(texts, Math.floor(bandH * tops[texts.length || 1]), room, measure);
    if (nm && dt && size < MIN_FONT) {
      var parts = splitName(nm, measure);
      if (parts) {
        var three = parts.concat([dt]), size3 = fitSize(three, Math.floor(bandH * tops[3]), room, measure);
        if (size3 > size) { texts = three; size = size3; }
      }
    }
    var at = mids[texts.length] || [];
    var lines = texts.map(function (t, i) { return { text: t, y: photoH + bandH * at[i] }; });
    return { bandH: bandH, photoH: photoH, size: size, small: size < MIN_FONT, lines: lines };
  }

  var api = { BAND: BAND, MIN_FONT: MIN_FONT, MAX_NAME: MAX_NAME, band: band, totalFor: totalFor, photoAspect: photoAspect,
    cleanName: cleanName, splitName: splitName, formatDate: formatDate, todayIso: todayIso, inFuture: inFuture, layout: layout };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ASCaption = api;
})(typeof window !== 'undefined' ? window : this);
