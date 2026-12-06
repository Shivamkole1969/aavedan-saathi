// Excel file (.xlsx) conversion for the Krutidev -> Unicode page. Written for Aavedan Saathi (no third-party code).
// An .xlsx is a zip of XML files, like a .docx. Cell text lives in one shared list (xl/sharedStrings.xml), and the font of a
// cell comes from its style (xl/styles.xml). We convert the text of every cell whose font is a Kruti Dev font, rename
// that font to the Unicode font, and copy everything else (numbers, formulas, widths, colours, charts) untouched.
// Needs docx.js (zip + XML helpers) loaded first.
(function (root) {
  'use strict';
  var D = typeof module === 'object' && module.exports ? require('./docx.js') : root.ASDocx;
  var X = D._x, tokenize = D._tokenize, serialize = D._serialize;
  var DEV = /[\u0900-\u097F]/g;
  // some programs write every element with a prefix (<x:c>); the names are the same without it
  function local(name) { var i = name.indexOf(':'); return i < 0 ? name : name.slice(i + 1); }

  // ---------- styles: font names, and which font each cell style uses ----------
  function readStyles(tokens) {
    var st = { tokens: tokens, fonts: [], xfFont: [], changed: false }, stack = [], font = null;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.k === 'close') { stack.pop(); if (local(t.name) === 'font' && font) { font.close = i; font = null; } continue; }
      if (t.k !== 'open') continue;
      var parent = stack[stack.length - 1], name = local(t.name);
      if (name === 'font' && parent === 'fonts') {
        font = { open: i, close: i, name: '', nameAt: -1, drop: [] };
        st.fonts.push(font);
        if (t.self) font = null;
      } else if (font && parent === 'font') {
        if (name === 'name') { font.name = X.getAttr(t.raw, 'val') || ''; font.nameAt = i; }
        else if ((name === 'charset' || name === 'scheme') && t.self) font.drop.push(i);
      } else if (name === 'xf' && parent === 'cellXfs') st.xfFont.push(parseInt(X.getAttr(t.raw, 'fontId') || '0', 10) || 0);
      if (!t.self) stack.push(name);
    }
    return st;
  }
  function fontOfStyle(doc, s) {
    var f = doc.styles.fonts[doc.styles.xfFont[s] !== undefined ? doc.styles.xfFont[s] : 0];
    return f ? f.name : '';
  }

  // ---------- one piece of cell text: <si>, <is> or a comment's <text> ----------
  // Returns the <t> elements that count: a plain <t>, or the <t> of each <r> with that run's own font (null = the cell's font).
  // Phonetic guides (<rPh>) are left alone.
  function readString(tokens, from, to) {
    var items = [], depth = 0, run = null;
    for (var i = from + 1; i < to; i++) {
      var t = tokens[i];
      if (t.k === 'close') { depth--; if (depth === 0 && local(t.name) === 'r') run = null; continue; }
      if (t.k !== 'open') continue;
      var name = local(t.name);
      if (depth === 0 && name === 'r' && !t.self) run = { font: null, fontAt: -1 };
      else if (run && depth === 2 && name === 'rFont') { run.font = X.getAttr(t.raw, 'val'); run.fontAt = i; }
      else if (name === 't' && !t.self && ((depth === 0 && !run) || (depth === 1 && run))) {
        var item = { open: i, textAt: [], text: '', run: run };
        for (var j = i + 1; j < to && tokens[j].k === 'text'; j++) { item.textAt.push(j); item.text += X.unesc(tokens[j].raw); }
        items.push(item);
      }
      if (!t.self) depth++;
    }
    return items;
  }
  function setText(tokens, item, text) {
    if (!item.textAt.length) { if (text) tokens[item.open].after = (tokens[item.open].after || '') + X.esc(text); }
    else {
      tokens[item.textAt[0]].raw = X.esc(text);
      for (var i = 1; i < item.textAt.length; i++) tokens[item.textAt[i]].raw = '';
    }
    tokens[item.open].raw = X.setAttr(tokens[item.open].raw, 'xml:space', 'preserve');
  }
  /** Convert one string given as its own XML. cellWanted: the cell's font is one of the fonts to convert.
   *  Returns null when nothing in it needs converting, else { xml, text }. */
  function convertString(xml, cellWanted, want, target, K) {
    var tokens = tokenize(xml), items = readString(tokens, 0, tokens.length - 1), any = false, out = '';
    var group = [];
    function flush() {
      if (!group.length) return;
      var texts = group.map(function (it) { return it.text; });
      if (texts.join('').trim()) {
        var done = D._convertWords(texts, function (w) { return K.toUnicode(X.fromSymbolRange(w)); });
        group.forEach(function (it, n) {
          setText(tokens, it, done[n]);
          if (it.run && it.run.fontAt >= 0) tokens[it.run.fontAt].raw = X.setAttr(tokens[it.run.fontAt].raw, 'val', target);
        });
        out += (out ? ' ' : '') + done.join('');
        any = true;
      }
      group = [];
    }
    items.forEach(function (it) {
      var wanted = it.run && it.run.font !== null ? want[it.run.font] === true : cellWanted;
      if (wanted) group.push(it); else flush();
    });
    flush();
    return any ? { xml: serialize(tokens), text: out } : null;
  }

  // ---------- sheets ----------
  function readSheet(tokens) {
    var cells = [], cell = null, stack = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.k === 'close') {
        stack.pop();
        if (cell && local(t.name) === 'c') { cell.close = i; cell = null; }
        else if (cell && local(t.name) === 'is') cell.isClose = i;
        continue;
      }
      if (t.k !== 'open') continue;
      var parent = stack[stack.length - 1], name = local(t.name);
      if (name === 'c' && parent === 'row') {
        var type = X.getAttr(t.raw, 't');
        if (!t.self && (type === 's' || type === 'inlineStr' || type === 'str')) {
          cell = { type: type, s: parseInt(X.getAttr(t.raw, 's') || '0', 10) || 0, open: i, close: -1, vAt: -1, v: '', f: '', isOpen: -1, isClose: -1 };
          cells.push(cell);
        }
      } else if (cell && parent === 'c') {
        if (name === 'v' && !t.self && tokens[i + 1] && tokens[i + 1].k === 'text') { cell.vAt = i + 1; cell.v = X.unesc(tokens[i + 1].raw); }
        else if (name === 'f' && !t.self && tokens[i + 1] && tokens[i + 1].k === 'text') cell.f = X.unesc(tokens[i + 1].raw);
        else if (name === 'is' && !t.self) cell.isOpen = i;
      }
      if (!t.self) stack.push(name);
    }
    return cells;
  }

  // ---------- the workbook ----------
  /** Open an .xlsx given as a Uint8Array. Rejects with an Error whose .code is one of:
   *  not-zip, bad-zip, too-big, encrypted, not-xlsx. */
  function load(bytes) {
    var entries;
    try { entries = X.readZip(bytes); } catch (e) { return Promise.reject(e); }
    var dec = new TextDecoder(), jobs = [];
    var doc = { entries: entries, styles: readStyles([]), sst: null, sheets: [], comments: [], uses: [] };
    if (!entries.some(function (e) { return e.name === 'xl/workbook.xml'; })) return Promise.reject(X.fail('not-xlsx'));
    function open(e, then) { jobs.push(X.inflate(e).then(function (d) { then(tokenize(dec.decode(d))); })); }
    entries.forEach(function (e) {
      if (/^xl\/styles\.xml$/i.test(e.name)) open(e, function (tokens) { doc.styles = readStyles(tokens); doc.styles.entry = e; });
      else if (/^xl\/sharedstrings\.xml$/i.test(e.name)) open(e, function (tokens) {
        var list = [], at = -1, depth = 0, end = -1;
        for (var i = 0; i < tokens.length; i++) {
          var t = tokens[i];
          if (t.k === 'open') { if (local(t.name) === 'si' && depth === 1) { if (t.self) list.push({ open: i, close: i }); else at = i; } if (!t.self) depth++; }
          else if (t.k === 'close') { depth--; if (local(t.name) === 'si' && depth === 1 && at >= 0) { list.push({ open: at, close: i }); at = -1; } if (depth === 0) end = i; }
        }
        doc.sst = { entry: e, tokens: tokens, list: list, end: end, changed: false };
      });
      else if (/^xl\/worksheets\/[^\/]+\.xml$/.test(e.name)) open(e, function (tokens) { doc.sheets.push({ entry: e, tokens: tokens, cells: readSheet(tokens), changed: false }); });
      else if (/^xl\/comments\d*\.xml$/.test(e.name)) open(e, function (tokens) {
        var list = [], at = -1;
        for (var i = 0; i < tokens.length; i++) {
          if (tokens[i].k === 'open' && local(tokens[i].name) === 'text' && !tokens[i].self) at = i;
          else if (tokens[i].k === 'close' && local(tokens[i].name) === 'text' && at >= 0) { list.push({ open: at, close: i }); at = -1; }
        }
        doc.comments.push({ entry: e, tokens: tokens, list: list, changed: false });
      });
    });
    return Promise.all(jobs).then(function () {
      // which cell fonts use each shared string
      doc.uses = doc.sst ? doc.sst.list.map(function () { return {}; }) : [];
      doc.sheets.forEach(function (sheet) {
        sheet.cells.forEach(function (c) {
          c.font = fontOfStyle(doc, c.s);
          if (c.type !== 's') return;
          c.si = parseInt(c.v, 10);
          if (doc.uses[c.si]) doc.uses[c.si][c.font] = true;
        });
      });
      return doc;
    });
  }

  /** Every piece of text with the font it is shown in: fn(font, text). A shared string counts once per font that uses it. */
  function eachText(doc, fn) {
    function pieces(tokens, range, cellFonts) {
      readString(tokens, range.open, range.close).forEach(function (it) {
        if (it.run && it.run.font !== null) fn(it.run.font, it.text);
        else cellFonts.forEach(function (f) { fn(f, it.text); });
      });
    }
    if (doc.sst) doc.sst.list.forEach(function (range, n) { pieces(doc.sst.tokens, range, Object.keys(doc.uses[n])); });
    doc.sheets.forEach(function (sheet) {
      sheet.cells.forEach(function (c) {
        if (c.type === 'inlineStr' && c.isOpen >= 0) pieces(sheet.tokens, { open: c.isOpen, close: c.isClose }, [c.font]);
        else if (c.type === 'str' && c.v) fn(c.font, c.v);
      });
    });
    doc.comments.forEach(function (part) { part.list.forEach(function (range) { pieces(part.tokens, range, []); }); });
  }

  /** Fonts used by the text of the workbook, most used first: [{font, chars, sample}]. */
  function fontList(doc) {
    var map = {};
    eachText(doc, function (font, text) {
      if (!text.trim()) return;
      var row = map[font] || (map[font] = { font: font, chars: 0, sample: '' });
      row.chars += text.length;
      if (row.sample.length < 40) row.sample = (row.sample + ' ' + X.fromSymbolRange(text)).replace(/\s+/g, ' ').replace(/^ /, '').slice(0, 40);
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.chars - a.chars; });
  }

  /** How many Hindi (Devanagari) characters the workbook's text has. */
  function hindiChars(doc) {
    var n = 0;
    eachText(doc, function (font, text) { n += (text.match(DEV) || []).length; });
    return n;
  }

  /** Convert the opened workbook in place: text shown in one of opts.fonts becomes Unicode in font opts.target
   *  (default Mangal). opts.kruti = { toUnicode }. Only Kruti Dev -> Unicode is supported for Excel files.
   *  Returns { words, pieces, skipped, preview }; skipped = formula cells that have typed text inside the formula. */
  function convert(doc, opts) {
    var K = opts.kruti, target = opts.target || 'Mangal', want = {};
    (opts.fonts || []).forEach(function (f) { want[f] = true; });
    var stats = { words: 0, pieces: 0, skipped: 0, preview: '' };
    function note(text) {
      stats.words += (text.match(/\S+/g) || []).length; stats.pieces++;
      if (stats.preview.length < 400) stats.preview = (stats.preview + ' ' + text).replace(/\s+/g, ' ').trim().slice(0, 400);
    }
    function swap(tokens, range, xml) {
      for (var i = range.open; i <= range.close; i++) { tokens[i].raw = ''; tokens[i].after = ''; }
      tokens[range.open].raw = xml;
    }
    function slice(tokens, range) { return serialize(tokens.slice(range.open, range.close + 1)); }

    // shared strings: convert in place, or make a converted copy when cells in other fonts use the same string
    var copyOf = {}, added = 0;
    if (doc.sst) {
      var sst = doc.sst, extra = '';
      sst.list.forEach(function (range, n) {
        var fonts = Object.keys(doc.uses[n]);
        var some = fonts.some(function (f) { return want[f]; }), all = fonts.length > 0 && fonts.every(function (f) { return want[f]; });
        var xml = slice(sst.tokens, range);
        if (some && !all) {
          var copy = convertString(xml, true, want, target, K);
          if (copy) { copyOf[n] = sst.list.length + added; added++; extra += copy.xml; note(copy.text); }
          // the cells in other fonts keep the original; its runs with their own Kruti Dev font are still converted below
          all = false;
        }
        var done = convertString(xml, all, want, target, K);
        if (done) { swap(sst.tokens, range, done.xml); sst.changed = true; if (!(some && !all)) note(done.text); }
      });
      if (added && sst.end >= 0) {
        sst.tokens[sst.end].raw = extra + sst.tokens[sst.end].raw;
        for (var i = 0; i < sst.tokens.length; i++) {
          if (sst.tokens[i].k !== 'open' || local(sst.tokens[i].name) !== 'sst') continue;
          var u = X.getAttr(sst.tokens[i].raw, 'uniqueCount');
          if (u !== null && /^\d+$/.test(u)) sst.tokens[i].raw = X.setAttr(sst.tokens[i].raw, 'uniqueCount', String(parseInt(u, 10) + added));
          break;
        }
        sst.changed = true;
      }
    }

    doc.sheets.forEach(function (sheet) {
      sheet.cells.forEach(function (c) {
        if (!want[c.font]) {
          if (c.type === 'inlineStr' && c.isOpen >= 0) {   // a run inside may still carry its own Kruti Dev font
            var own = convertString(slice(sheet.tokens, { open: c.isOpen, close: c.isClose }), false, want, target, K);
            if (own) { swap(sheet.tokens, { open: c.isOpen, close: c.isClose }, own.xml); sheet.changed = true; note(own.text); }
          }
          return;
        }
        if (c.type === 's') {
          if (copyOf[c.si] !== undefined && c.vAt >= 0) { sheet.tokens[c.vAt].raw = String(copyOf[c.si]); sheet.changed = true; }
        } else if (c.type === 'inlineStr' && c.isOpen >= 0) {
          var r = { open: c.isOpen, close: c.isClose }, done = convertString(slice(sheet.tokens, r), true, want, target, K);
          if (done) { swap(sheet.tokens, r, done.xml); sheet.changed = true; note(done.text); }
        } else if (c.type === 'str' && c.vAt >= 0 && c.v.trim()) {
          // a formula that gives text: convert the stored result so the cell reads right when the file opens
          var text = D._convertWords([c.v], function (w) { return K.toUnicode(X.fromSymbolRange(w)); })[0];
          sheet.tokens[c.vAt].raw = X.esc(text); sheet.changed = true; note(text);
          if (/"[^"]*[^\s"0-9.,:;\/()\-][^"]*"/.test(c.f)) stats.skipped++;
        }
      });
    });

    doc.comments.forEach(function (part) {
      part.list.forEach(function (range) {
        var done = convertString(slice(part.tokens, range), false, want, target, K);
        if (done) { swap(part.tokens, range, done.xml); part.changed = true; note(done.text); }
      });
    });

    // the fonts themselves: every cell in them now holds Unicode text (numbers and dates are not affected by a font)
    doc.styles.fonts.forEach(function (font) {
      if (!want[font.name] || font.nameAt < 0) return;
      var tk = doc.styles.tokens;
      tk[font.nameAt].raw = X.setAttr(tk[font.nameAt].raw, 'val', target);
      font.drop.forEach(function (i) { tk[i].raw = ''; });
      doc.styles.changed = true;
    });
    return stats;
  }

  /** Write the workbook back to .xlsx bytes (Uint8Array). */
  function save(doc) {
    var enc = new TextEncoder(), jobs = [];
    function put(part) { if (part && part.changed && part.entry) jobs.push(X.setData(part.entry, enc.encode(serialize(part.tokens)))); }
    put(doc.styles); put(doc.sst); doc.sheets.forEach(put); doc.comments.forEach(put);
    return Promise.all(jobs).then(function () { return X.writeZip(doc.entries); });
  }

  var api = { load: load, fontList: fontList, hindiChars: hindiChars, isKrutiName: D.isKrutiName, convert: convert, save: save };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ASXlsx = api;
})(this);
