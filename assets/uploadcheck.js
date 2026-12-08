// "Does my file already match the rule?" check for the photo/signature page. Pure functions, no DOM:
// the page passes the file's first bytes, its size and its pixel size; this returns one result per rule.
// Used by resize.js; unit test in tests/uploadcheck.test.js.
(function (root) {
  // File type from the first bytes (more reliable than the name or the browser's type).
  function kind(b) {
    if (b.length >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpeg';
    if (b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
    if (b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
      var brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
      if (/^(heic|heix|hevc|mif1|msf1)$/.test(brand)) return 'heic';
    }
    if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return 'webp';
    return 'other';
  }

  // DPI stored in a JPEG's JFIF header, or null when the file has none (many phone photos keep it in EXIF instead).
  function jfifDpi(b) {
    if (kind(b) !== 'jpeg' || b.length < 18) return null;
    if (!(b[2] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46 && b[10] === 0)) return null;
    var units = b[13], x = b[14] << 8 | b[15], y = b[16] << 8 | b[17];
    if (units === 1) return { x: x, y: y };
    if (units === 2) return { x: Math.round(x * 2.54), y: Math.round(y * 2.54) };
    return null; // units 0 = aspect ratio only, no DPI
  }

  // f: { head: Uint8Array (first 64+ bytes), bytes: file size, w, h }
  // p: { minKB, maxKB, w?, h?, dpi?, dpiMin?, dpiMax?, approx?, minW?, minH? }
  // dpi alone = the file must store exactly that DPI; with dpiMin and dpiMax any DPI in that range passes.
  // Returns { items: [{ id, status: 'ok'|'bad'|'edge'|'unknown', ... }], allOk }
  // KB as in resize.js: the minimum counts 1 KB = 1024 bytes and the maximum 1 KB = 1000 bytes, so a file that
  // passes here passes either way a portal counts. A file between the two readings is 'edge'.
  function check(f, p) {
    var items = [], k = kind(f.head);
    items.push({ id: 'format', status: k === 'jpeg' ? 'ok' : 'bad', kind: k });

    var minLo = p.minKB * 1000, minHi = p.minKB * 1024, maxLo = p.maxKB * 1000, maxHi = p.maxKB * 1024;
    var s;
    if (f.bytes < minLo || f.bytes > maxHi) s = 'bad';
    else if (f.bytes < minHi || f.bytes > maxLo) s = 'edge';
    else s = 'ok';
    items.push({ id: 'size', status: s, bytes: f.bytes, over: f.bytes > maxLo, under: f.bytes < minHi });

    if (p.w && p.h) {
      var ok;
      if (p.approx) {
        var a = f.w / f.h, want = p.w / p.h;
        ok = Math.abs(a - want) / want <= 0.05;
      } else ok = f.w === p.w && f.h === p.h;
      items.push({ id: 'pixels', status: ok ? 'ok' : 'bad', w: f.w, h: f.h, approx: !!p.approx });
    } else if (p.minW && p.minH) {
      // "minimum resolution" rules (e.g. DSSSB ID proof): any size at or above the minimum passes.
      items.push({ id: 'pixels', status: f.w >= p.minW && f.h >= p.minH ? 'ok' : 'bad', w: f.w, h: f.h, min: true });
    }

    if (p.dpi) {
      var d = jfifDpi(f.head);
      var range = !!(p.dpiMin && p.dpiMax);
      var fine = d && (range ? d.x >= p.dpiMin && d.x <= p.dpiMax && d.y >= p.dpiMin && d.y <= p.dpiMax : d.x === p.dpi && d.y === p.dpi);
      items.push({ id: 'dpi', status: !d ? 'unknown' : (fine ? 'ok' : 'bad'), dpi: d ? d.x : null, range: range });
    }

    return { items: items, allOk: items.every(function (it) { return it.status === 'ok'; }) };
  }

  var api = { kind: kind, jfifDpi: jfifDpi, check: check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ASUploadCheck = api;
})(this);
