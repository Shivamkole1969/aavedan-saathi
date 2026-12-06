// Word file (.docx) conversion for the Krutidev <-> Unicode page. Written for Aavedan Saathi (no third-party code).
// A .docx is a zip of XML files. We read the zip, change only the text and font of the runs that need it,
// and write the zip back. Everything else in the file (pictures, tables, page setup) is copied untouched.
// Works in the browser and in Node (tests): it needs DecompressionStream / CompressionStream ('deflate-raw').
(function (root) {
  'use strict';

  // ---------- zip ----------
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function w16(b, o, v) { b[o] = v & 255; b[o + 1] = (v >>> 8) & 255; }
  function w32(b, o, v) { b[o] = v & 255; b[o + 1] = (v >>> 8) & 255; b[o + 2] = (v >>> 16) & 255; b[o + 3] = (v >>> 24) & 255; }

  var CRC = null;
  function crc32(bytes) {
    if (!CRC) {
      CRC = new Uint32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function fail(code) { var e = new Error(code); e.code = code; return e; }

  function readZip(bytes) {
    var min = Math.max(0, bytes.length - 22 - 65535), i = bytes.length - 22;
    for (; i >= min; i--) if (u32(bytes, i) === 0x06054b50) break;
    if (i < min || i < 0) throw fail('not-zip');
    var count = u16(bytes, i + 10), p = u32(bytes, i + 16);
    if (count === 0xFFFF || p === 0xFFFFFFFF) throw fail('too-big');
    var entries = [], dec = new TextDecoder();
    for (var k = 0; k < count; k++) {
      if (p + 46 > bytes.length || u32(bytes, p) !== 0x02014b50) throw fail('bad-zip');
      var flags = u16(bytes, p + 8), nlen = u16(bytes, p + 28), xlen = u16(bytes, p + 30), clen = u16(bytes, p + 32), lho = u32(bytes, p + 42);
      var csize = u32(bytes, p + 20), usize = u32(bytes, p + 24);
      if (flags & 1) throw fail('encrypted');
      if (csize === 0xFFFFFFFF || usize === 0xFFFFFFFF || lho === 0xFFFFFFFF) throw fail('too-big');
      if (lho + 30 > bytes.length || u32(bytes, lho) !== 0x04034b50) throw fail('bad-zip');
      var start = lho + 30 + u16(bytes, lho + 26) + u16(bytes, lho + 28);
      if (start + csize > bytes.length) throw fail('bad-zip');
      var nameBytes = bytes.slice(p + 46, p + 46 + nlen);
      entries.push({
        name: dec.decode(nameBytes), nameBytes: nameBytes, flags: flags & 0x800, method: u16(bytes, p + 10),
        time: u16(bytes, p + 12), date: u16(bytes, p + 14), crc: u32(bytes, p + 16), csize: csize, usize: usize,
        comp: bytes.subarray(start, start + csize)
      });
      p += 46 + nlen + xlen + clen;
    }
    return entries;
  }

  function pipe(bytes, stream) {
    return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function inflate(entry) {
    if (entry.method === 0) return Promise.resolve(entry.comp);
    if (entry.method !== 8) return Promise.reject(fail('bad-zip'));
    return pipe(entry.comp, new DecompressionStream('deflate-raw'));
  }
  function setData(entry, data) {
    return pipe(data, new CompressionStream('deflate-raw')).then(function (comp) {
      entry.method = 8; entry.comp = comp; entry.csize = comp.length; entry.usize = data.length; entry.crc = crc32(data);
    });
  }

  function writeZip(entries) {
    var size = 22, i;
    for (i = 0; i < entries.length; i++) size += 30 + 46 + 2 * entries[i].nameBytes.length + entries[i].comp.length;
    var out = new Uint8Array(size), p = 0, offsets = [];
    for (i = 0; i < entries.length; i++) {
      var e = entries[i];
      offsets.push(p);
      w32(out, p, 0x04034b50); w16(out, p + 4, 20); w16(out, p + 6, e.flags); w16(out, p + 8, e.method);
      w16(out, p + 10, e.time); w16(out, p + 12, e.date); w32(out, p + 14, e.crc); w32(out, p + 18, e.csize); w32(out, p + 22, e.usize);
      w16(out, p + 26, e.nameBytes.length); w16(out, p + 28, 0);
      out.set(e.nameBytes, p + 30); p += 30 + e.nameBytes.length;
      out.set(e.comp, p); p += e.comp.length;
    }
    var cd = p;
    for (i = 0; i < entries.length; i++) {
      var c = entries[i];
      w32(out, p, 0x02014b50); w16(out, p + 4, 20); w16(out, p + 6, 20); w16(out, p + 8, c.flags); w16(out, p + 10, c.method);
      w16(out, p + 12, c.time); w16(out, p + 14, c.date); w32(out, p + 16, c.crc); w32(out, p + 20, c.csize); w32(out, p + 24, c.usize);
      w16(out, p + 28, c.nameBytes.length); w32(out, p + 42, offsets[i]);
      out.set(c.nameBytes, p + 46); p += 46 + c.nameBytes.length;
    }
    w32(out, p, 0x06054b50); w16(out, p + 8, entries.length); w16(out, p + 10, entries.length); w32(out, p + 12, p - cd); w32(out, p + 16, cd);
    return out;
  }

  /** Make a zip from {name: string | Uint8Array} (used by the tests to build sample files). */
  function makeZip(files) {
    var enc = new TextEncoder(), entries = [], chain = Promise.resolve();
    Object.keys(files).forEach(function (name) {
      var data = typeof files[name] === 'string' ? enc.encode(files[name]) : files[name];
      var e = { name: name, nameBytes: enc.encode(name), flags: 0x800, method: 8, time: 0, date: 0x21, crc: 0, csize: 0, usize: 0, comp: null };
      entries.push(e);
      chain = chain.then(function () { return setData(e, data); });
    });
    return chain.then(function () { return writeZip(entries); });
  }

  // ---------- XML as a flat list of tokens (every byte we do not change is written back as it was) ----------
  function tokenize(xml) {
    var out = [], i = 0, n = xml.length;
    while (i < n) {
      var lt = xml.indexOf('<', i);
      if (lt < 0) { out.push({ k: 'text', raw: xml.slice(i) }); break; }
      if (lt > i) out.push({ k: 'text', raw: xml.slice(i, lt) });
      var end;
      if (xml.startsWith('<!--', lt)) { end = xml.indexOf('-->', lt + 4); end = end < 0 ? n : end + 3; out.push({ k: 'other', raw: xml.slice(lt, end) }); }
      else if (xml.startsWith('<![CDATA[', lt)) { end = xml.indexOf(']]>', lt); end = end < 0 ? n : end + 3; out.push({ k: 'other', raw: xml.slice(lt, end) }); }
      else if (xml.startsWith('<?', lt)) { end = xml.indexOf('?>', lt); end = end < 0 ? n : end + 2; out.push({ k: 'other', raw: xml.slice(lt, end) }); }
      else if (xml.startsWith('<!', lt)) { end = xml.indexOf('>', lt); end = end < 0 ? n : end + 1; out.push({ k: 'other', raw: xml.slice(lt, end) }); }
      else {
        var q = null; end = lt + 1;
        for (; end < n; end++) {
          var ch = xml[end];
          if (q) { if (ch === q) q = null; }
          else if (ch === '"' || ch === "'") q = ch;
          else if (ch === '>') break;
        }
        end = Math.min(n, end + 1);
        var raw = xml.slice(lt, end);
        if (raw[1] === '/') out.push({ k: 'close', name: raw.slice(2, -1).trim(), raw: raw });
        else out.push({ k: 'open', name: /^<([^\s\/>]+)/.exec(raw)[1], self: raw[raw.length - 2] === '/', raw: raw });
      }
      i = end;
    }
    return out;
  }
  function serialize(tokens) {
    var s = '';
    for (var i = 0; i < tokens.length; i++) s += tokens[i].raw + (tokens[i].after || '');
    return s;
  }
  function attrRe(name) { return new RegExp('(\\s)' + name.replace(':', '\\:') + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')'); }
  function getAttr(raw, name) { var m = attrRe(name).exec(raw); return m ? unesc(m[3] !== undefined ? m[3] : m[4]) : null; }
  function delAttr(raw, name) { return raw.replace(attrRe(name), ''); }
  function setAttr(raw, name, value) {
    var v = name + '="' + esc(value).replace(/"/g, '&quot;') + '"';
    if (attrRe(name).test(raw)) return raw.replace(attrRe(name), function (m, sp) { return sp + v; });
    return raw.replace(/\s*(\/?)>$/, function (m, slash) { return ' ' + v + slash + '>'; });
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function unesc(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, function (m, e) {
      if (e === 'amp') return '&'; if (e === 'lt') return '<'; if (e === 'gt') return '>'; if (e === 'quot') return '"'; if (e === 'apos') return "'";
      return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    });
  }

  // ---------- styles: which font does a run get when it has none of its own? ----------
  function readStyles(xml) {
    var st = { byId: {}, defaultPara: null, docFont: null };
    if (!xml) return st;
    var tokens = tokenize(xml), stack = [], cur = null;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.k === 'close') { if (t.name === 'w:style') cur = null; stack.pop(); continue; }
      if (t.k !== 'open') continue;
      var parent = stack[stack.length - 1], grand = stack[stack.length - 2];
      if (t.name === 'w:style') {
        cur = { basedOn: null, font: null };
        var id = getAttr(t.raw, 'w:styleId');
        if (id !== null) st.byId[id] = cur;
        if (getAttr(t.raw, 'w:type') === 'paragraph' && /^(1|true|on)$/.test(getAttr(t.raw, 'w:default') || '')) st.defaultPara = id;
      } else if (cur && t.name === 'w:basedOn' && parent === 'w:style') cur.basedOn = getAttr(t.raw, 'w:val');
      else if (t.name === 'w:rFonts' && parent === 'w:rPr') {
        var f = getAttr(t.raw, 'w:ascii') || getAttr(t.raw, 'w:hAnsi');
        if (cur && grand === 'w:style') cur.font = f;
        else if (grand === 'w:rPrDefault') st.docFont = f;
      }
      if (!t.self) stack.push(t.name);
    }
    return st;
  }
  function styleFont(st, id) {
    for (var hops = 0; id !== null && id !== undefined && hops < 25; hops++) {
      var s = st.byId[id];
      if (!s) return null;
      if (s.font) return s.font;
      id = s.basedOn;
    }
    return null;
  }

  // ---------- one XML part: find paragraphs, runs and their text ----------
  var QUIET = { 'w:lastRenderedPageBreak': 1, 'w:softHyphen': 1, 'w:rPr': 1 };
  function analyse(tokens) {
    var stack = [], paras = [], runs = [], paraStack = [], runStack = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.k === 'close') {
        var top = stack.pop();
        if (!top) continue;
        if (t.name === 'w:p' && paraStack.length && paraStack[paraStack.length - 1].at === top.i) paras.push(paraStack.pop());
        else if (t.name === 'w:r' && runStack.length && runStack[runStack.length - 1].open === top.i) { var done = runStack.pop(); done.close = i; runs.push(done); }
        else if (t.name === 'w:rPr' && runStack.length && runStack[runStack.length - 1].rPrOpen === top.i) runStack[runStack.length - 1].rPrClose = i;
        continue;
      }
      if (t.k !== 'open') continue;
      var parent = stack[stack.length - 1], grand = stack[stack.length - 2];
      var para = paraStack[paraStack.length - 1], run = runStack[runStack.length - 1];
      if (t.name === 'w:p' && !t.self) paraStack.push({ at: i, pStyle: null, items: [] });
      else if (t.name === 'w:pStyle' && para && parent && parent.name === 'w:pPr' && grand && grand.i === para.at) para.pStyle = getAttr(t.raw, 'w:val');
      else if (t.name === 'w:r' && !t.self && para && !(parent && parent.name === 'w:pPr')) {
        runStack.push({ open: i, close: -1, para: para, rPrOpen: -1, rPrClose: -1, rPrSelf: -1, rFonts: -1, rStyle: null, rStyleAt: -1,
          sz: -1, szCs: -1, b: -1, bCs: -1, i: -1, iCs: -1, other: false, texts: 0 });
      } else if (run && parent && parent.i === run.open) {
        // a direct child of the run
        if (t.name === 'w:rPr') { if (t.self) run.rPrSelf = i; else run.rPrOpen = i; }
        else if (t.name === 'w:t' && !t.self) {
          var item = { type: 't', run: run, open: i, textAt: [], text: '' };
          for (var j = i + 1; j < tokens.length && tokens[j].k === 'text'; j++) { item.textAt.push(j); item.text += unesc(tokens[j].raw); }
          run.texts++;
          run.para.items.push(item);
        } else if (!QUIET[t.name]) { run.other = true; run.para.items.push({ type: 'break' }); }
      } else if (run && parent && parent.i === run.rPrOpen && run.rPrOpen >= 0) {
        // a direct child of the run's own properties
        if (t.name === 'w:rFonts') run.rFonts = i;
        else if (t.name === 'w:rStyle') { run.rStyle = getAttr(t.raw, 'w:val'); run.rStyleAt = i; }
        else if (t.name === 'w:sz') run.sz = i;
        else if (t.name === 'w:szCs') run.szCs = i;
        else if (t.name === 'w:b') run.b = i;
        else if (t.name === 'w:bCs') run.bCs = i;
        else if (t.name === 'w:i') run.i = i;
        else if (t.name === 'w:iCs') run.iCs = i;
      }
      if (!t.self) stack.push({ name: t.name, i: i });
    }
    return { paras: paras, runs: runs };
  }

  function runFont(tokens, run, styles) {
    if (run.rFonts >= 0) {
      var raw = tokens[run.rFonts].raw, f = getAttr(raw, 'w:ascii') || getAttr(raw, 'w:hAnsi');
      if (f) return f;
      if (getAttr(raw, 'w:asciiTheme') || getAttr(raw, 'w:hAnsiTheme')) return '';
    }
    return (run.rStyle !== null && styleFont(styles, run.rStyle)) || styleFont(styles, run.para.pStyle !== null ? run.para.pStyle : styles.defaultPara) ||
      styleFont(styles, styles.defaultPara) || styles.docFont || '';
  }

  // ---------- changing a run ----------
  function isOn(raw) { var v = getAttr(raw, 'w:val'); return v === null || !/^(0|false|off)$/.test(v); }
  function addAfter(tok, s) { tok.after = (tok.after || '') + s; }

  /** Point the run at `font`. toUnicode=true also copies size/bold/italic to their complex-script twins (Word uses
   *  those for Devanagari); toUnicode=false copies them the other way. */
  function retarget(tokens, run, font, toUnicode) {
    var fonts = '<w:rFonts w:ascii="' + esc(font) + '" w:hAnsi="' + esc(font) + '" w:cs="' + esc(font) + '"/>';
    if (run.rFonts >= 0) {
      var raw = tokens[run.rFonts].raw;
      ['w:asciiTheme', 'w:hAnsiTheme', 'w:cstheme', 'w:hint'].forEach(function (a) { raw = delAttr(raw, a); });
      ['w:ascii', 'w:hAnsi', 'w:cs'].forEach(function (a) { raw = setAttr(raw, a, font); });
      tokens[run.rFonts].raw = raw;
    } else if (run.rPrOpen >= 0) addAfter(tokens[run.rStyleAt >= 0 ? run.rStyleAt : run.rPrOpen], fonts);
    else if (run.rPrSelf >= 0) { tokens[run.rPrSelf].raw = '<w:rPr>' + fonts + '</w:rPr>'; }
    else addAfter(tokens[run.open], '<w:rPr>' + fonts + '</w:rPr>');

    var from = toUnicode ? 'sz' : 'szCs', to = toUnicode ? 'szCs' : 'sz';
    if (run[from] >= 0) {
      var val = getAttr(tokens[run[from]].raw, 'w:val');
      if (val !== null) {
        if (run[to] >= 0) tokens[run[to]].raw = setAttr(tokens[run[to]].raw, 'w:val', val);
        else addAfter(tokens[run[from]], '<w:' + to + ' w:val="' + esc(val) + '"/>');
      }
    }
    [['b', 'bCs'], ['i', 'iCs']].forEach(function (pair) {
      var a = toUnicode ? pair[0] : pair[1], b = toUnicode ? pair[1] : pair[0];
      if (run[a] >= 0 && run[b] < 0 && isOn(tokens[run[a]].raw)) addAfter(tokens[run[a]], '<w:' + b + '/>');
    });
  }

  function setText(tokens, item, text) {
    if (!item.textAt.length) { if (text) addAfter(tokens[item.open], esc(text)); }
    else {
      tokens[item.textAt[0]].raw = esc(text);
      for (var i = 1; i < item.textAt.length; i++) tokens[item.textAt[i]].raw = '';
    }
    tokens[item.open].raw = setAttr(tokens[item.open].raw, 'xml:space', 'preserve');
    item.text = text;
  }

  /** Convert a row of text pieces word by word. A word that is split across pieces (Word does this all the time)
   *  is converted whole and kept in the piece where it starts; spaces stay where they were. */
  function convertWords(texts, fn) {
    var all = texts.join(''), starts = [], acc = 0, out = [], re = /\s+|\S+/g, m, at = 0;
    for (var i = 0; i < texts.length; i++) { starts.push(acc); acc += texts[i].length; out.push(''); }
    function seek(pos) { while (at + 1 < starts.length && starts[at + 1] <= pos) at++; }
    while ((m = re.exec(all))) {
      if (/\s/.test(m[0][0])) { for (var k = 0; k < m[0].length; k++) { seek(m.index + k); out[at] += m[0][k]; } }
      else { seek(m.index); out[at] += fn(m[0]); }
    }
    return out;
  }

  var DEV = /[\u0900-\u097F]/, LATIN = /[A-Za-z]/;

  // Word stores the text of "symbol" fonts as U+F020-U+F0FF (the font's byte + 0xF000). Some old Hindi fonts are
  // built that way, so bring those characters back to the ordinary ones before converting.
  var CP1252 = '\u20AC\uFFFD\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\uFFFD\u017D\uFFFD\uFFFD\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\uFFFD\u017E\u0178';
  function fromSymbolRange(text) {
    return text.replace(/[\uF020-\uF0FF]/g, function (c) {
      var b = c.charCodeAt(0) - 0xF000;
      return b >= 0x80 && b < 0xA0 ? CP1252[b - 0x80] : String.fromCharCode(b);
    });
  }

  /** Split mixed text into Hindi and English pieces; spaces, digits and marks stay with the piece before them. */
  function scriptPieces(text) {
    var pieces = [], cur = null, lead = '';
    for (var i = 0; i < text.length; i++) {
      var c = text[i], kind = DEV.test(c) ? 'd' : LATIN.test(c) ? 'l' : 'n';
      if (kind === 'n') { if (cur) cur.text += c; else lead += c; }
      else if (cur && cur.dev === (kind === 'd')) cur.text += c;
      else { cur = { dev: kind === 'd', text: lead + c }; lead = ''; pieces.push(cur); }
    }
    if (!pieces.length) pieces.push({ dev: false, text: lead });
    return pieces;
  }

  function groups(items, wanted) {
    var out = [], cur = null;
    items.forEach(function (it) {
      if (it.type === 't' && wanted(it)) { if (!cur) { cur = []; out.push(cur); } cur.push(it); }
      else cur = null;
    });
    return out;
  }

  // ---------- the document ----------
  var PART = /^word\/(document|footnotes|endnotes|comments|header\d*|footer\d*)\.xml$/;

  /** Open a .docx given as a Uint8Array. Rejects with an Error whose .code is one of:
   *  not-zip (old .doc, password-protected or another kind of file), bad-zip, too-big, encrypted, not-docx. */
  function load(bytes) {
    var entries;
    try { entries = readZip(bytes); } catch (e) { return Promise.reject(e); }
    var dec = new TextDecoder(), doc = { entries: entries, parts: [], styles: readStyles('') }, jobs = [];
    entries.forEach(function (e) {
      if (PART.test(e.name)) jobs.push(inflate(e).then(function (d) {
        var tokens = tokenize(dec.decode(d)), info = analyse(tokens);
        doc.parts.push({ entry: e, tokens: tokens, paras: info.paras, runs: info.runs, changed: false });
      }));
      else if (e.name === 'word/styles.xml') jobs.push(inflate(e).then(function (d) { doc.styles = readStyles(dec.decode(d)); }));
    });
    return Promise.all(jobs).then(function () {
      if (!doc.parts.some(function (p) { return p.entry.name === 'word/document.xml'; })) throw fail('not-docx');
      return doc;
    });
  }

  /** Fonts used by the text of the file, most used first: [{font, chars, sample}]. '' means a theme font. */
  function fontList(doc) {
    var map = {};
    doc.parts.forEach(function (part) {
      part.paras.forEach(function (para) {
        para.items.forEach(function (it) {
          if (it.type !== 't' || !it.text.trim()) return;
          var f = runFont(part.tokens, it.run, doc.styles);
          var row = map[f] || (map[f] = { font: f, chars: 0, sample: '' });
          row.chars += it.text.length;
          if (row.sample.length < 40) row.sample = (row.sample + fromSymbolRange(it.text)).replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 40);
        });
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.chars - a.chars; });
  }

  /** How many Hindi (Devanagari) characters the file has. */
  function hindiChars(doc) {
    var n = 0;
    doc.parts.forEach(function (part) { part.paras.forEach(function (para) { para.items.forEach(function (it) {
      if (it.type === 't') n += (it.text.match(/[\u0900-\u097F]/g) || []).length;
    }); }); });
    return n;
  }

  function isKrutiName(font) { return /kruti\s*dev/i.test(font || ''); }

  /** Convert the opened document in place.
   *  opts.dir 'k2u': runs whose font is in opts.fonts become Unicode in font opts.target (default Mangal).
   *  opts.dir 'u2k': Hindi text becomes Kruti Dev text in font opts.target (default 'Kruti Dev 010'); English stays.
   *  opts.kruti = { toUnicode, toKrutidev }.  Returns { words, pieces, skipped, preview }. */
  function convert(doc, opts) {
    var k2u = opts.dir === 'k2u', K = opts.kruti;
    var target = opts.target || (k2u ? 'Mangal' : 'Kruti Dev 010');
    var want = {};
    (opts.fonts || []).forEach(function (f) { want[f] = true; });
    var stats = { words: 0, pieces: 0, skipped: 0, preview: '' };
    function note(text) {
      stats.words += (text.match(/\S+/g) || []).length;
      if (stats.preview.length < 400) stats.preview = (stats.preview + ' ' + text).replace(/\s+/g, ' ').trim().slice(0, 400);
    }
    doc.parts.forEach(function (part) {
      var tokens = part.tokens, touched = [];
      function touch(run) { if (!run.touched) { run.touched = true; touched.push(run); } }
      part.paras.forEach(function (para) {
        var list;
        if (k2u) {
          list = groups(para.items, function (it) { return want[runFont(tokens, it.run, doc.styles)] === true; });
        } else {
          // mixed Hindi + English in one simple run: split the run so English keeps its font
          para.items.forEach(function (it) {
            if (it.type !== 't' || !DEV.test(it.text) || !LATIN.test(it.text)) return;
            var run = it.run;
            // a run we cannot split is left alone as a whole, so its English never ends up in the Kruti Dev font
            if (run.other || run.texts !== 1) { stats.skipped++; it.skip = true; run.keep = true; return; }
            var before = serialize(tokens.slice(run.rPrOpen >= 0 ? run.rPrOpen : run.rPrSelf, (run.rPrOpen >= 0 ? run.rPrClose : run.rPrSelf) + 1));
            if (run.rPrOpen < 0 && run.rPrSelf < 0) before = '';
            retarget(tokens, run, target, false);
            var after = run.rPrOpen >= 0 ? serialize(tokens.slice(run.rPrOpen, run.rPrClose + 1))
              : run.rPrSelf >= 0 ? tokens[run.rPrSelf].raw : (tokens[run.open].after || '');
            var open = tokens[run.open].raw, xml = '';
            scriptPieces(it.text).forEach(function (piece) {
              var text = piece.dev ? K.toKrutidev(piece.text) : piece.text;
              if (piece.dev) { note(piece.text); stats.pieces++; }
              xml += open + (piece.dev ? after : before) + '<w:t xml:space="preserve">' + esc(text) + '</w:t></w:r>';
            });
            for (var x = run.open; x <= run.close; x++) { tokens[x].raw = ''; tokens[x].after = ''; }
            tokens[run.open].raw = xml;
            it.skip = true; part.changed = true;
          });
          list = groups(para.items, function (it) { return !it.skip && !it.run.keep && DEV.test(it.text) && !LATIN.test(it.text); });
        }
        list.forEach(function (group) {
          var texts = group.map(function (it) { return it.text; });
          if (!texts.join('').trim()) return;
          var out = convertWords(texts, k2u ? function (w) { return K.toUnicode(fromSymbolRange(w)); } : K.toKrutidev);
          note(k2u ? out.join('') : texts.join(''));
          group.forEach(function (it, n) { setText(tokens, it, out[n]); touch(it.run); stats.pieces++; });
          part.changed = true;
        });
      });
      touched.forEach(function (run) { retarget(tokens, run, target, k2u); });
    });
    return stats;
  }

  /** Write the document back to .docx bytes (Uint8Array). */
  function save(doc) {
    var enc = new TextEncoder(), jobs = [];
    doc.parts.forEach(function (part) { if (part.changed) jobs.push(setData(part.entry, enc.encode(serialize(part.tokens)))); });
    return Promise.all(jobs).then(function () { return writeZip(doc.entries); });
  }

  /** Plain text of the opened document, paragraph by paragraph (for previews and tests). */
  function text(doc) {
    var out = [];
    doc.parts.forEach(function (part) {
      if (part.entry.name !== 'word/document.xml') return;
      var order = part.paras.slice().sort(function (a, b) { return a.at - b.at; });
      order.forEach(function (para) { out.push(para.items.map(function (it) { return it.type === 't' ? it.text : ''; }).join('')); });
    });
    return out.join('\n');
  }

  var api = { load: load, fontList: fontList, hindiChars: hindiChars, isKrutiName: isKrutiName, convert: convert, save: save, text: text,
    makeZip: makeZip, _convertWords: convertWords, _scriptPieces: scriptPieces, _tokenize: tokenize, _serialize: serialize,
    // shared with xlsx.js (Excel files are the same kind of zip of XML)
    _x: { readZip: readZip, inflate: inflate, setData: setData, writeZip: writeZip, getAttr: getAttr, setAttr: setAttr, esc: esc, unesc: unesc,
      fromSymbolRange: fromSymbolRange, fail: fail } };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ASDocx = api;
})(this);
