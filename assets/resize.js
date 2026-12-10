// Photo / signature / thumb / declaration resizer. Everything happens in this browser tab; no file is sent anywhere.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var PRESETS = window.AS_PRESETS;
  var S = { file: null, img: null, rot: 0, src: null, box: null, zoom: 100, preset: PRESETS[0], drag: null, url: null };

  function L(o) { return o ? (o[window.ASLang()] || o.hi) : ''; }
  function T(hi, en) { return window.ASLang() === 'en' ? en : hi; }

  function fillPresets() {
    var sel = $('preset'), keep = S.preset.id;
    sel.innerHTML = '';
    var groups = {};
    PRESETS.forEach(function (p) {
      var key = p.group.en;
      if (!groups[key]) {
        groups[key] = document.createElement('optgroup');
        groups[key].label = L(p.group);
        sel.appendChild(groups[key]);
      }
      var o = document.createElement('option');
      o.value = p.id;
      o.textContent = L(p.label);
      groups[key].appendChild(o);
    });
    sel.value = keep;
  }

  function current() {
    var p = S.preset;
    if (!p.custom) { var q = Object.assign({}, p); q.clean = $('clean').checked; return q; }
    var w = parseInt($('cw').value, 10), h = parseInt($('ch').value, 10);
    var dpi = parseInt($('cdpi').value, 10);
    return {
      id: 'custom', label: p.label, custom: true, sources: [],
      w: w > 0 && h > 0 ? w : null, h: w > 0 && h > 0 ? h : null,
      minKB: Math.max(0, parseFloat($('cmin').value) || 0),
      maxKB: Math.max(1, parseFloat($('cmax').value) || 50),
      dpi: dpi > 0 ? dpi : null, clean: $('clean').checked
    };
  }

  function showInfo() {
    var p = S.preset, box = $('info');
    $('customBox').classList.toggle('hidden', !p.custom);
    var html = '';
    if (!p.custom) {
      html += '<p><b>' + esc(L(p.label)) + '</b>' + (p.dpiMin ? ' · ' + p.dpiMin + '-' + p.dpiMax + ' DPI' : p.dpi ? ' · ' + p.dpi + ' DPI' : '') + '</p>';
      if (p.notes) html += '<p>' + esc(L(p.notes)) + '</p>';
      if (p.extra) html += '<p class="note">' + esc(L(p.extra)) + '</p>';
      if (p.decl) html += '<p class="small"><b>' + esc(T('घोषणा का पाठ (अपने हाथ से अंग्रेज़ी में लिखें):', 'Declaration text (write it by hand in English):')) + '</b><br>' + esc(window.AS_DECL) + '</p>' +
        '<p class="small muted">' + esc(T('SBI (PO 2026-27 और क्लर्क 2026) में नाम के बाद जन्मतिथि और अंत में ऐसा वाक्य भी है: "The signature, photograph and left-hand thumb impression is of mine." सही शब्द अपनी अधिसूचना से ही लिखें।', 'SBI (PO 2026-27 and Clerk 2026) adds your date of birth after the name and ends with a line like: "The signature, photograph and left-hand thumb impression is of mine." Copy the exact words from your own notice.')) + '</p>';
      var when = p.checked || { hi: '10 दिसंबर 2026', en: '10 Dec 2026' };
      // Sources fold into one line so the photo picker stays near the top on a phone; one tap opens the list.
      html += '<details class="src"><summary>' + esc(T('स्रोत: आधिकारिक अधिसूचना, ' + when.hi + ' को जाँची (देखने के लिए टैप करें)', 'Source: official notice, checked ' + when.en + ' (tap to see)')) + '</summary><ul>';
      p.sources.forEach(function (s) { html += '<li><a href="' + s.url + '" rel="noopener" target="_blank">' + esc(s.t) + '</a></li>'; });
      html += '</ul>' + '<p class="small muted">' + esc(T('अगर सबसे अच्छी क्वालिटी पर भी फ़ाइल न्यूनतम KB से छोटी रहे, तो हम फ़ाइल में एक खाली टिप्पणी-भाग जोड़ते हैं; पिक्सेल और तस्वीर नहीं बदलते।', 'If the file is still under the minimum KB at top quality, we add a blank comment block inside the file; the pixels and the picture do not change.')) + '</p>' + '</details>';
      html += '<p class="small muted">' + esc(T('नई भर्ती में नियम बदल सकते हैं। अपलोड से पहले अपनी अधिसूचना से मिलान करें।', 'Rules can change with each new recruitment. Match against your own notice before uploading.')) + '</p>';
      $('clean').checked = !!p.clean;
    }
    box.innerHTML = html;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- source image ----------
  function loadFile(file) {
    if (!file) return;
    S.file = file; S.img = null; S.head = null;
    $('check').classList.add('hidden');
    file.slice(0, 64).arrayBuffer().then(function (ab) { if (S.file === file) { S.head = new Uint8Array(ab); renderCheck(); } });
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () { S.img = img; S.rot = 0; buildSource(); URL.revokeObjectURL(url); renderCheck(); };
    img.onerror = function () { alert(T('यह फ़ाइल खुल नहीं रही। JPG या PNG फोटो चुनें।', 'This file could not be opened. Choose a JPG or PNG photo.')); };
    img.src = url;
  }

  function buildSource() {
    var img = S.img, max = 3000;
    var s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    var w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
    var c = document.createElement('canvas');
    var side = S.rot % 180 !== 0;
    c.width = side ? h : w; c.height = side ? w : h;
    var g = c.getContext('2d');
    g.translate(c.width / 2, c.height / 2);
    g.rotate(S.rot * Math.PI / 180);
    g.drawImage(img, -w / 2, -h / 2, w, h);
    S.src = c;
    resetBox();
    $('editor').classList.remove('hidden');
    $('result').classList.add('hidden');
    draw();
  }

  // ---------- step 1: does the chosen file already match the rule? ----------
  function kbText(bytes) { return (bytes / 1024).toFixed(1); }

  function checkLine(it, p) {
    var most = p.custom;
    if (it.id === 'format') {
      if (it.status === 'ok') return T('फ़ाइल JPG (.jpg) है।', 'The file is a JPG (.jpg).');
      var what = it.kind === 'png' ? T('यह PNG फ़ाइल है।', 'This is a PNG file.')
        : it.kind === 'heic' ? T('यह HEIC (iPhone) फोटो है।', 'This is a HEIC (iPhone) photo.')
        : T('यह JPG फ़ाइल नहीं है।', 'This is not a JPG file.');
      return what + ' ' + (most ? T('ज़्यादातर फॉर्म JPG माँगते हैं;', 'Most forms ask for JPG;') : T('फॉर्म JPG माँगता है;', 'The form asks for JPG;')) +
        ' ' + T('"फ़ाइल बनाएँ" दबाने पर JPG बनेगी।', '"Make the file" makes a JPG.');
    }
    if (it.id === 'size') {
      var x = kbText(it.bytes);
      if (!(p.minKB > 0)) {
        if (it.status === 'ok') return T('साइज़ ' + x + ' KB है, अधिकतम ' + p.maxKB + ' KB के अंदर।', 'Size is ' + x + ' KB, within the ' + p.maxKB + ' KB maximum.');
        if (it.status === 'edge') return T('साइज़ ' + x + ' KB है, ठीक अधिकतम ' + p.maxKB + ' KB के किनारे पर। कुछ पोर्टल 1 KB = 1000 bytes गिनते हैं, कुछ 1024, इसलिए यह अटक सकती है। सुरक्षित रहने के लिए नई फ़ाइल बनाएँ।',
          'Size is ' + x + ' KB, right at the ' + p.maxKB + ' KB maximum. Some portals count 1 KB as 1000 bytes, others as 1024, so it may be refused. Make a new file to be safe.');
      }
      if (it.status === 'ok') return T('साइज़ ' + x + ' KB है, सीमा ' + p.minKB + '-' + p.maxKB + ' KB के अंदर।', 'Size is ' + x + ' KB, inside the ' + p.minKB + '-' + p.maxKB + ' KB range.');
      if (it.status === 'edge') return T('साइज़ ' + x + ' KB है, ठीक सीमा (' + p.minKB + '-' + p.maxKB + ' KB) के किनारे पर। कुछ पोर्टल 1 KB = 1000 bytes गिनते हैं, कुछ 1024, इसलिए यह अटक सकती है। सुरक्षित रहने के लिए नई फ़ाइल बनाएँ।',
        'Size is ' + x + ' KB, right at the edge of the ' + p.minKB + '-' + p.maxKB + ' KB range. Some portals count 1 KB as 1000 bytes, others as 1024, so it may be refused. Make a new file to be safe.');
      if (it.over) return T('साइज़ ' + x + ' KB है, अधिकतम ' + p.maxKB + ' KB से ज़्यादा।', 'Size is ' + x + ' KB, above the maximum of ' + p.maxKB + ' KB.');
      return T('साइज़ ' + x + ' KB है, न्यूनतम ' + p.minKB + ' KB से कम।', 'Size is ' + x + ' KB, below the minimum of ' + p.minKB + ' KB.');
    }
    if (it.id === 'pixels') {
      var got = it.w + '×' + it.h;
      if (it.min) {
        var need = p.minW + '×' + p.minH;
        return it.status === 'ok' ? T('पिक्सेल ' + got + ' हैं, कम से कम ' + need + ' px की शर्त पूरी।', 'Pixels are ' + got + ', at least ' + need + ' px as the rule asks.')
          : T('पिक्सेल ' + got + ' हैं, नियम कम से कम ' + need + ' px माँगता है।', 'Pixels are ' + got + '; the rule asks for at least ' + need + ' px.');
      }
      if (it.approx) {
        var r = (p.w / p.h).toFixed(1);
        return it.status === 'ok' ? T('आकार (' + got + ' px) नियम के अनुपात से मेल खाता है।', 'The shape (' + got + ' px) matches the rule\'s proportions.')
          : T('आकार ' + got + ' px है, नियम का अनुपात लगभग ' + r + ':1 है।', 'The shape is ' + got + ' px; the rule\'s proportion is about ' + r + ':1.');
      }
      return it.status === 'ok' ? T('पिक्सेल ' + got + ' हैं, जैसा नियम माँगता है।', 'Pixels are ' + got + ', as the rule asks.')
        : T('पिक्सेल ' + got + ' हैं, नियम ' + p.w + '×' + p.h + ' px माँगता है।', 'Pixels are ' + got + '; the rule asks for ' + p.w + '×' + p.h + ' px.');
    }
    if (it.id === 'dpi') {
      if (it.range) {
        var rg = p.dpiMin + '-' + p.dpiMax;
        if (it.status === 'ok') return T('DPI ' + it.dpi + ' है, ' + rg + ' की सीमा के अंदर।', 'DPI is ' + it.dpi + ', inside the ' + rg + ' range.');
        if (it.status === 'bad') return T('DPI ' + it.dpi + ' है, नियम ' + rg + ' DPI माँगता है।', 'DPI is ' + it.dpi + '; the rule asks for ' + rg + ' DPI.');
      }
      if (it.status === 'ok') return T('DPI ' + it.dpi + ' है।', 'DPI is ' + it.dpi + '.');
      if (it.status === 'bad') return T('DPI ' + it.dpi + ' है, नियम ' + p.dpi + ' DPI माँगता है।', 'DPI is ' + it.dpi + '; the rule asks for ' + p.dpi + ' DPI.');
      return T('फ़ाइल में DPI ऐसी जगह नहीं लिखा जिसे हम पढ़ सकें। "फ़ाइल बनाएँ" से बनी फ़ाइल में ' + p.dpi + ' DPI लिखा जाता है।', 'The file does not store its DPI in a way we can read. A file from "Make the file" has ' + p.dpi + ' DPI written in it.');
    }
    return '';
  }

  function checkList(r, p) {
    var html = '<ul class="checks">';
    r.items.forEach(function (it) { html += '<li class="' + (it.status === 'ok' ? 'ok' : 'bad') + '">' + (it.status === 'ok' ? '✓ ' : '✗ ') + esc(checkLine(it, p)) + '</li>'; });
    return html + '</ul>';
  }

  function renderCheck() {
    var box = $('check'), p = current();
    if (!S.file || !S.img || !S.head || !window.ASUploadCheck || p.minKB >= p.maxKB) { box.classList.add('hidden'); return; }
    var r = window.ASUploadCheck.check({ head: S.head, bytes: S.file.size, w: S.img.naturalWidth, h: S.img.naturalHeight }, p);
    var html = '<h2>' + esc(T('जाँच: क्या यह फ़ाइल पहले से नियम के अनुसार है?', 'Check: does this file already match the rule?')) + '</h2>';
    html += checkList(r, p);
    html += r.allOk
      ? '<p class="small"><b>' + esc(T('ऊपर की हर जाँच सही है। यह फ़ाइल जैसी है वैसी अपलोड कर सकते हैं, या नीचे नई बना सकते हैं।', 'Every check above passes. You can upload this file as it is, or make a new one below.')) + '</b></p>'
      : '<p class="small"><b>' + esc(T('यह फ़ाइल अभी नियम के अनुसार नहीं है। नीचे फ्रेम सेट करके "फ़ाइल बनाएँ" दबाएँ।', 'This file does not match the rule yet. Set the frame below and press "Make the file".')) + '</b></p>';
    html += '<p class="small muted">' + esc(T('तस्वीर के अंदर की बातें (बैकग्राउंड, स्याही, कैपिटल अक्षर, चेहरा) हम नहीं जाँच सकते। उन्हें अपनी अधिसूचना से खुद मिलाएँ।', 'We can\'t check what is inside the picture (background, ink, capital letters, your face). Match those against your notice yourself.')) + '</p>';
    box.innerHTML = html;
    box.classList.remove('hidden');
  }

  // ---------- name and date band (for forms that ask for them printed on the photo) ----------
  function capOn() { return !!(window.ASCaption && $('capOn') && $('capOn').checked); }
  function capText() {
    var C = window.ASCaption;
    return { name: C.cleanName($('capName').value), date: C.formatDate($('capDate').value, $('capSep').value), iso: $('capDate').value };
  }
  function capFont(px) { return 'bold ' + px + 'px Arial, Helvetica, "Noto Sans", "Noto Sans Devanagari", sans-serif'; }
  function drawCaption(g, w, h, cp) {
    var lay = window.ASCaption.layout(w, h, cp.name, cp.date, function (t, px) { g.font = capFont(px); return g.measureText(t).width; });
    g.fillStyle = '#fff'; g.fillRect(0, lay.photoH, w, lay.bandH);
    g.fillStyle = '#000'; g.font = capFont(lay.size); g.textAlign = 'center'; g.textBaseline = 'middle';
    lay.lines.forEach(function (ln) { g.fillText(ln.text, w / 2, ln.y); });
    return lay;
  }

  function aspect() {
    var p = current();
    if (!(p.w && p.h)) return null;
    return capOn() ? window.ASCaption.photoAspect(p.w, p.h) : p.w / p.h;
  }

  function resetBox() {
    if (!S.src) return;
    var W = S.src.width, H = S.src.height, a = aspect();
    $('zoomRow').classList.toggle('hidden', !a);
    if (!a) { S.box = { x: 0, y: 0, w: W, h: H }; return; }
    var bw = W, bh = W / a;
    if (bh > H) { bh = H; bw = H * a; }
    bw *= S.zoom / 100; bh *= S.zoom / 100;
    var cx = S.box ? S.box.x + S.box.w / 2 : W / 2, cy = S.box ? S.box.y + S.box.h / 2 : H / 2;
    S.box = clampBox({ x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh });
  }

  function clampBox(b) {
    var W = S.src.width, H = S.src.height;
    b.x = Math.max(0, Math.min(W - b.w, b.x));
    b.y = Math.max(0, Math.min(H - b.h, b.y));
    return b;
  }

  function draw() {
    if (!S.src) return;
    var cv = $('stage'), stage = cv.parentNode;
    var cssW = stage.clientWidth || 600;
    var scale = cssW / S.src.width;
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(S.src.height * scale * dpr);
    var g = cv.getContext('2d');
    g.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    g.drawImage(S.src, 0, 0);
    var b = S.box;
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.fillRect(0, 0, S.src.width, b.y);
    g.fillRect(0, b.y + b.h, S.src.width, S.src.height - b.y - b.h);
    g.fillRect(0, b.y, b.x, b.h);
    g.fillRect(b.x + b.w, b.y, S.src.width - b.x - b.w, b.h);
    g.strokeStyle = '#facc15';
    g.lineWidth = 3 / scale;
    g.strokeRect(b.x, b.y, b.w, b.h);
    S.scale = scale;
  }

  function pointer(e) {
    var r = $('stage').getBoundingClientRect();
    return { x: (e.clientX - r.left) / S.scale, y: (e.clientY - r.top) / S.scale };
  }

  // ---------- output ----------
  function render(w, h, clean, cp) {
    var b = S.box, src = S.src, sx = b.x, sy = b.y, sw = b.w, sh = b.h;
    var ph = cp ? h - window.ASCaption.band(h) : h; // the photo's own height; the rest is the name/date band
    while (sw > w * 2 && sh > ph * 2) {
      var t = document.createElement('canvas');
      t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
      var tg = t.getContext('2d');
      tg.imageSmoothingQuality = 'high';
      tg.drawImage(src, sx, sy, sw, sh, 0, 0, t.width, t.height);
      src = t; sx = 0; sy = 0; sw = t.width; sh = t.height;
    }
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, sx, sy, sw, sh, 0, 0, w, ph);
    if (clean) whiten(g, w, ph);
    c.capLay = cp ? drawCaption(g, w, h, cp) : null;
    return c;
  }

  // Ink on paper: grey scale, paper to white, ink darker.
  function whiten(g, w, h) {
    var d = g.getImageData(0, 0, w, h), a = d.data, n = w * h, hist = new Uint32Array(256), i;
    for (i = 0; i < n; i++) hist[(a[i * 4] * 299 + a[i * 4 + 1] * 587 + a[i * 4 + 2] * 114) / 1000 | 0]++;
    function pct(p) { var t = n * p, s = 0; for (var v = 0; v < 256; v++) { s += hist[v]; if (s >= t) return v; } return 255; }
    // Ink level = the darkest 1%, but never closer than 60 levels to the paper: when ink is under 1% of the frame
    // (a small signature in a big frame) the darkest 1% IS paper, and the paper would turn black (found Nov 29).
    var paper = pct(0.5), black = Math.min(pct(0.01), Math.max(0, paper - 60)), white = Math.max(black + 30, paper - 10);
    for (i = 0; i < n; i++) {
      var y = (a[i * 4] * 299 + a[i * 4 + 1] * 587 + a[i * 4 + 2] * 114) / 1000;
      var v = Math.max(0, Math.min(1, (y - black) / (white - black)));
      v = Math.round(255 * Math.pow(v, 1.6));
      a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = v;
    }
    g.putImageData(d, 0, 0);
  }

  function blobOf(c, q) { return new Promise(function (r) { c.toBlob(r, 'image/jpeg', q); }); }

  function setDpi(blob, dpi) {
    if (!dpi) return Promise.resolve(blob);
    return blob.arrayBuffer().then(function (ab) {
      var b = new Uint8Array(ab);
      if (b[0] !== 0xFF || b[1] !== 0xD8) return blob;
      if (b[2] === 0xFF && b[3] === 0xE0 && b[6] === 0x4A && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46 && b[10] === 0) {
        b[13] = 1; b[14] = dpi >> 8; b[15] = dpi & 255; b[16] = dpi >> 8; b[17] = dpi & 255;
        return new Blob([b], { type: 'image/jpeg' });
      }
      var app0 = [0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0];
      var out = new Uint8Array(b.length + 18);
      out.set(b.subarray(0, 2), 0); out.set(app0, 2); out.set(b.subarray(2), 20);
      return new Blob([out], { type: 'image/jpeg' });
    });
  }

  function enc(c, q, dpi) { return blobOf(c, q).then(function (b) { return setDpi(b, dpi); }); }

  // A small image at top quality can still be under a form's minimum KB. Keep the exact pixels and add a JPEG
  // comment block (blank text, ignored by every viewer) so the file reaches the minimum.
  function pad(blob, target) {
    return blob.arrayBuffer().then(function (ab) {
      var b = new Uint8Array(ab), need = target - b.length;
      if (need <= 0) return blob;
      var at = 2;
      if (b[2] === 0xFF && b[3] === 0xE0) at = 4 + (b[4] << 8 | b[5]);
      var parts = [b.subarray(0, at)];
      while (need > 0) {
        var len = Math.min(65533, Math.max(2, need - 2));
        var seg = new Uint8Array(len + 2);
        seg[0] = 0xFF; seg[1] = 0xFE; seg[2] = len >> 8; seg[3] = len & 255;
        seg.fill(0x20, 4);
        parts.push(seg);
        need -= seg.length;
      }
      parts.push(b.subarray(at));
      return new Blob(parts, { type: 'image/jpeg' });
    });
  }

  // KB limits: max uses 1 KB = 1000 bytes and min uses 1 KB = 1024 bytes, so the file passes either way a portal counts.
  async function fit(p, cp) {
    var minB = p.minKB * 1024, maxB = p.maxKB * 1000;
    var fixed = !!(p.w && p.h), w, h, changed = null;
    if (fixed) { w = p.w; h = p.h; } else {
      var s = Math.min(1, 1200 / Math.max(S.box.w, S.box.h));
      if (p.minW && p.minH) s = Math.max(s, p.minW / S.box.w, p.minH / S.box.h); // never below a "minimum pixels" rule
      w = Math.max(1, Math.round(S.box.w * s)); h = Math.max(1, Math.round(S.box.h * s));
      if (cp) h = window.ASCaption.totalFor(h); // the band goes below the photo, so the file gets taller
    }
    var tooSmall = function (w2, h2) { return p.minW && p.minH && (w2 < p.minW || h2 < p.minH); };
    for (var attempt = 0; attempt < 16; attempt++) {
      var c = render(w, h, p.clean, cp), lay = c.capLay;
      var top = await enc(c, 1.0, p.dpi);
      if (top.size < minB && fixed) {
        return { blob: await pad(top, minB + 512), w: w, h: h, q: 1.0, changed: 'pad', lay: lay };
      }
      if (top.size < minB) {
        if (w * 1.15 > 5000) break;
        w = Math.round(w * 1.15); h = Math.round(h * 1.15); changed = 'up'; continue;
      }
      var low = await enc(c, 0.05, p.dpi);
      if (low.size > maxB) {
        if (w < 40 || tooSmall(Math.round(w * 0.85), Math.round(h * 0.85))) break;
        w = Math.round(w * 0.85); h = Math.round(h * 0.85); changed = 'down'; continue;
      }
      var best = top, q = 1.0;
      if (top.size > maxB) {
        var lo = 0.05, hi = 1.0; best = low; q = 0.05;
        for (var k = 0; k < 10; k++) {
          var m = (lo + hi) / 2, b = await enc(c, m, p.dpi);
          if (b.size <= maxB) { best = b; q = m; lo = m; } else hi = m;
        }
      }
      if (best.size < minB && fixed) return { blob: await pad(best, minB + 512), w: w, h: h, q: q, changed: 'pad', lay: lay };
      if (best.size < minB) { w = Math.round(w * 1.1); h = Math.round(h * 1.1); changed = 'up'; continue; }
      return { blob: best, w: w, h: h, q: q, changed: fixed ? changed : null, lay: lay };
    }
    return null;
  }

  async function make() {
    var p = current();
    if (!S.src) return;
    if (p.minKB >= p.maxKB) { alert(T('न्यूनतम KB, अधिकतम KB से कम होना चाहिए।', 'Minimum KB must be below maximum KB.')); return; }
    var cp = null;
    if (capOn()) {
      cp = capText();
      if (!cp.name || !cp.date) { alert(T('नाम और फोटो खींचने की तारीख़ दोनों भरें, या नाम-तारीख़ वाला विकल्प हटाएँ।', 'Fill in both the name and the date the photo was taken, or untick the name and date option.')); return; }
      if (window.ASCaption.inFuture(cp.iso)) { alert(T('फोटो की तारीख़ आज के बाद की नहीं हो सकती।', 'The photo date cannot be later than today.')); return; }
    }
    var btn = $('makeBtn');
    btn.disabled = true; btn.textContent = T('बन रहा है…', 'Working…');
    try {
      var r = await fit(p, cp);
      if (r) r.cap = cp;
      await showResult(p, r);
    } finally {
      btn.disabled = false; btn.textContent = T('फ़ाइल बनाएँ', 'Make the file');
    }
  }

  // The made file is read back and run through the same check as an uploaded one, so every line shown is measured, not assumed.
  async function showResult(p, r) {
    var box = $('result');
    box.classList.remove('hidden');
    if (!r) {
      box.innerHTML = '<p class="bad">' + esc(T('इस फोटो से इस सीमा में फ़ाइल नहीं बन पाई। दूसरी फोटो या दूसरा साइज़ आज़माएँ।', 'Could not fit this photo into that range. Try another photo or size.')) + '</p>';
      return;
    }
    if (S.url) URL.revokeObjectURL(S.url);
    S.url = URL.createObjectURL(r.blob);
    var kb = r.blob.size / 1024;
    var name = (p.id || 'file') + '-' + r.w + 'x' + r.h + '-' + Math.round(kb) + 'kb.jpg';
    var head = new Uint8Array(await r.blob.slice(0, 64).arrayBuffer());
    var c = window.ASUploadCheck.check({ head: head, bytes: r.blob.size, w: r.w, h: r.h }, p);
    var html = '<h2>' + esc(T('आपकी फ़ाइल तैयार है', 'Your file is ready')) + '</h2>';
    html += '<img alt="" src="' + S.url + '">';
    html += '<p class="small">' + esc(T('नई फ़ाइल को हमने उसी जाँच से दोबारा परखा (' + r.blob.size.toLocaleString('en-IN') + ' bytes):', 'We ran the same check on the new file (' + r.blob.size.toLocaleString('en-IN') + ' bytes):')) + '</p>';
    html += checkList(c, p);
    if (!c.allOk) html += '<p class="bad">' + esc(T('ऊपर की एक जाँच सही नहीं है। अपलोड से पहले दूसरी फोटो, दूसरा फ्रेम या दूसरा साइज़ आज़माएँ।', 'One check above does not pass. Try another photo, frame or size before you upload.')) + '</p>';
    if (r.changed === 'pad') html += '<p class="note">' + esc(T('इतने पिक्सेल पर सबसे अच्छी क्वालिटी में भी फ़ाइल न्यूनतम KB से छोटी थी। पिक्सेल वही रखे गए हैं और फ़ाइल के अंदर एक खाली टिप्पणी-भाग जोड़ा गया है ताकि फ़ाइल न्यूनतम KB तक पहुँचे। तस्वीर पर इसका कोई असर नहीं होता।', 'At these pixels the file was under the minimum KB even at top quality. The pixels are kept exactly, and a blank comment block was added inside the file so it reaches the minimum KB. It does not change the picture.')) + '</p>';
    if (r.cap) {
      html += '<p class="note">' + esc(T('फोटो के नीचे सफ़ेद पट्टी में छपा है: ' + r.cap.name + ' · ' + r.cap.date + '। वर्तनी और तारीख़ एक बार मिला लें।', 'Printed in the white band below the photo: ' + r.cap.name + ' · ' + r.cap.date + '. Check the spelling and the date once.')) + '</p>';
      if (r.lay && r.lay.small) html += '<p class="bad">' + esc(T('इस चौड़ाई में नाम लंबा है, इसलिए अक्षर छोटे (' + r.lay.size + ' px) हैं। फ़ाइल खोलकर देखें कि नाम साफ़ पढ़ा जाता है या नहीं।', 'The name is long for this width, so the letters are small (' + r.lay.size + ' px). Open the file and check that the name reads clearly.')) + '</p>';
    }
    if (r.changed === 'down') html += '<p class="note">' + esc(T('फ़ाइल अधिकतम KB में लाने के लिए पिक्सेल घटाए गए (' + r.w + '×' + r.h + ')।', 'The pixels were reduced (' + r.w + '×' + r.h + ') to get under the maximum KB.')) + '</p>';
    html += '<div class="btns"><a class="btn" download="' + name + '" href="' + S.url + '">' + esc(T('डाउनलोड करें', 'Download')) + '</a></div>';
    html += '<p class="small muted">' + esc(T('फ़ाइल आपके फ़ोन/कंप्यूटर में ही बनी है; कहीं भेजी नहीं गई।', 'The file was made on your own phone or computer; it was not sent anywhere.')) + '</p>';
    box.innerHTML = html;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- wiring ----------
  document.addEventListener('DOMContentLoaded', function () {
    fillPresets(); showInfo();
    document.addEventListener('as-lang', function () { fillPresets(); showInfo(); renderCheck(); });
    $('preset').addEventListener('change', function () {
      S.preset = PRESETS.filter(function (p) { return p.id === $('preset').value; })[0];
      showInfo(); setCap(capDefault());
      S.box = null; S.zoom = 100; $('zoom').value = 100; resetBox(); draw();
      $('result').classList.add('hidden');
      renderCheck();
    });
    // Name and date band: ticking it changes the frame's shape, because the band takes the bottom fifth of the file.
    // On the name-and-date page the band starts switched on for the photo options (not for signatures or ID scans).
    function capDefault() { return !!S.preset.caption || (document.body.getAttribute('data-cap') === '1' && !!S.preset.custom); }
    function setCap(on) {
      if (!$('capOn')) return;
      $('capOn').checked = on;
      $('capFields').classList.toggle('hidden', !on);
    }
    if ($('capOn')) {
      if (!$('capDate').value) $('capDate').value = window.ASCaption.todayIso();
      $('capDate').max = window.ASCaption.todayIso();
      $('capOn').addEventListener('change', function () {
        setCap($('capOn').checked);
        S.box = null; resetBox(); draw();
        $('result').classList.add('hidden');
      });
      setCap(capDefault());
    }
    // Pick a preset from the link (?p=upsc-sign) or from an in-page button (data-preset="upsc-photo").
    function pick(id) {
      if (!PRESETS.some(function (p) { return p.id === id; })) return false;
      $('preset').value = id;
      $('preset').dispatchEvent(new Event('change'));
      return true;
    }
    var fromLink = new URLSearchParams(location.search).get('p') || document.body.getAttribute('data-start');
    if (fromLink) pick(fromLink);
    Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (b) {
      b.addEventListener('click', function () {
        if (pick(b.getAttribute('data-preset'))) $('preset').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    ['cw', 'ch'].forEach(function (id) { $(id).addEventListener('change', function () { S.box = null; resetBox(); draw(); }); });
    ['cw', 'ch', 'cmin', 'cmax', 'cdpi'].forEach(function (id) { $(id).addEventListener('change', renderCheck); });
    $('file').addEventListener('change', function (e) { loadFile(e.target.files[0]); });
    $('rotate').addEventListener('click', function () { if (!S.img) return; S.rot = (S.rot + 90) % 360; S.box = null; buildSource(); });
    $('zoom').addEventListener('input', function () { S.zoom = +$('zoom').value; resetBox(); draw(); });
    $('makeBtn').addEventListener('click', make);
    var cv = $('stage');
    cv.addEventListener('pointerdown', function (e) {
      if (!S.src) return;
      var pt = pointer(e);
      S.drag = { x: pt.x, y: pt.y, bx: S.box.x, by: S.box.y };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!S.drag) return;
      var pt = pointer(e);
      S.box.x = S.drag.bx + (pt.x - S.drag.x);
      S.box.y = S.drag.by + (pt.y - S.drag.y);
      clampBox(S.box); draw();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () { S.drag = null; }); });
    window.addEventListener('resize', draw);
  });
})();
