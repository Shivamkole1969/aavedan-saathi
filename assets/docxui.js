// Word file (.docx) section of the Krutidev <-> Unicode page. The file is read and converted in the browser only.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function T(hi, en) { return window.ASLang() === 'en' ? en : hi; }
  var MAX = 40 * 1024 * 1024;
  var state = { bytes: null, name: '', fonts: [], hindi: 0, url: null, msg: null, result: null };

  function supported() {
    try { new DecompressionStream('deflate-raw'); new CompressionStream('deflate-raw'); return typeof Response === 'function' && typeof Blob.prototype.stream === 'function'; }
    catch (e) { return false; }
  }

  var ERR = {
    'not-zip': ['यह .docx फ़ाइल नहीं लगती। पुरानी .doc फ़ाइल या पासवर्ड वाली फ़ाइल हो तो उसे Word में खोलें और File → Save As → "Word Document (.docx)" चुनें, फिर यहाँ डालें।',
      'This does not look like a .docx file. For an old .doc file or a password-protected file, open it in Word, choose File → Save As → "Word Document (.docx)", then add it here.'],
    'not-docx': ['इस फ़ाइल में Word का दस्तावेज़ नहीं मिला। कृपया .docx फ़ाइल चुनें।', 'No Word document was found inside this file. Please choose a .docx file.'],
    'bad-zip': ['फ़ाइल पढ़ी नहीं जा सकी; हो सकता है वह अधूरी या ख़राब हो। Word में खोलकर दोबारा सेव करें।', 'The file could not be read; it may be incomplete or damaged. Open it in Word and save it again.'],
    'too-big': ['फ़ाइल बहुत बड़ी है (40 MB से ज़्यादा)। तस्वीरें छोटी करके दोबारा कोशिश करें।', 'The file is too large (over 40 MB). Make the pictures smaller and try again.'],
    'encrypted': ['यह फ़ाइल पासवर्ड से बंद है। Word में पासवर्ड हटाकर सेव करें।', 'This file is locked with a password. Remove the password in Word and save it.'],
    'old-browser': ['आपका ब्राउज़र पुराना है और फ़ाइल नहीं खोल सकता। Chrome, Edge, Firefox या Safari का नया संस्करण इस्तेमाल करें। टेक्स्ट वाला कन्वर्टर ऊपर काम करता रहेगा।',
      'Your browser is too old to open the file. Use a current Chrome, Edge, Firefox or Safari. The text converter above still works.'],
    'no-kruti': ['इस फ़ाइल में Kruti Dev नाम का फ़ॉन्ट नहीं मिला। अगर आपका हिंदी टेक्स्ट नीचे किसी और फ़ॉन्ट में है (नमूना देखें), तो उस फ़ॉन्ट पर टिक करें।',
      'No font named Kruti Dev was found in this file. If your Hindi text is in another font below (look at the sample), tick that font.'],
    'no-hindi': ['इस फ़ाइल में यूनिकोड हिंदी नहीं मिली, इसलिए कृतिदेव में बदलने को कुछ नहीं है।', 'No Unicode Hindi was found in this file, so there is nothing to turn into Kruti Dev.'],
    'nothing': ['कुछ नहीं बदला: चुने हुए फ़ॉन्ट में कोई टेक्स्ट नहीं मिला।', 'Nothing was changed: no text was found in the fonts you ticked.'],
    'failed': ['फ़ाइल बदलते समय गड़बड़ हुई। कृपया फ़ाइल को Word में खोलकर दोबारा सेव करें और फिर कोशिश करें।', 'Something went wrong while converting. Please open the file in Word, save it again and retry.']
  };

  function showMsg(code) {
    state.msg = code || null;
    var el = $('docxMsg');
    el.classList.toggle('hidden', !code);
    if (code) el.textContent = T(ERR[code][0], ERR[code][1]);
  }

  function num(n) { return n.toLocaleString(window.ASLang() === 'en' ? 'en-IN' : 'hi-IN-u-nu-latn'); }

  function ticked() {
    var boxes = $('docxFontList').querySelectorAll('input[type=checkbox]'), out = [];
    for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) out.push(state.fonts[+boxes[i].value].font);
    return out;
  }

  function renderFonts() {
    var list = $('docxFontList');
    var keep = {};
    ticked().forEach(function (f) { keep[f] = true; });
    var first = !list.firstChild;
    list.textContent = '';
    state.fonts.forEach(function (f, i) {
      var label = document.createElement('label'), box = document.createElement('input'), text = document.createElement('span');
      box.type = 'checkbox'; box.value = String(i);
      box.checked = first ? window.ASDocx.isKrutiName(f.font) : !!keep[f.font];
      var name = document.createElement('span'); name.className = 'fname';
      name.textContent = f.font || T('(थीम का फ़ॉन्ट)', '(theme font)');
      var meta = document.createTextNode(' · ' + num(f.chars) + T(' अक्षर', ' characters'));
      var sample = document.createElement('span'); sample.className = 'fsample';
      sample.textContent = T('नमूना: ', 'Sample: ') + f.sample;
      text.appendChild(name); text.appendChild(meta); text.appendChild(sample);
      label.appendChild(box); label.appendChild(text);
      list.appendChild(label);
    });
  }

  function refresh() {
    var k2u = $('docxDir').value === 'k2u', loaded = !!state.bytes;
    $('docxFonts').classList.toggle('hidden', !(loaded && k2u));
    $('docxHindi').classList.toggle('hidden', !(loaded && !k2u));
    if (loaded && !k2u) $('docxHindi').textContent = T('इस फ़ाइल में ' + num(state.hindi) + ' हिंदी अक्षर मिले।', num(state.hindi) + ' Hindi characters found in this file.');
    var picks = loaded && k2u ? ticked() : [];
    var other = picks.some(function (f) { return !window.ASDocx.isKrutiName(f); });
    $('docxOther').classList.toggle('hidden', !other);
    $('docxGo').disabled = !loaded || (k2u ? picks.length === 0 : state.hindi === 0);
    if (loaded && state.msg !== 'nothing' && state.msg !== 'failed') {
      if (k2u) showMsg(state.fonts.some(function (f) { return window.ASDocx.isKrutiName(f.font); }) || picks.length ? null : 'no-kruti');
      else showMsg(state.hindi ? null : 'no-hindi');
    }
  }

  function clearResult() {
    if (state.url) { URL.revokeObjectURL(state.url); state.url = null; }
    state.result = null;
    $('docxResult').classList.add('hidden');
  }

  function renderResult() {
    var r = state.result;
    if (!r) return;
    $('docxStats').textContent = T(
      num(r.words) + ' शब्द बदले गए।' + (r.skipped ? ' ' + num(r.skipped) + ' हिस्से नहीं बदले (हिंदी और अंग्रेज़ी एक ही टुकड़े में, साथ में टैब या तस्वीर)।' : ''),
      num(r.words) + ' words converted.' + (r.skipped ? ' ' + num(r.skipped) + ' pieces were left as they were (Hindi and English in one piece together with a tab or picture).' : ''));
    $('docxPreviewLabel').textContent = r.dir === 'k2u' ? T('बदले हुए टेक्स्ट की झलक:', 'A look at the converted text:') : T('यह हिंदी टेक्स्ट कृतिदेव में बदला गया:', 'This Hindi text was turned into Kruti Dev:');
    $('docxPreview').textContent = r.preview + (r.preview.length >= 400 ? ' …' : '');
  }

  function open(file) {
    clearResult(); state.bytes = null; state.fonts = []; state.hindi = 0; state.msg = null;
    $('docxFontList').textContent = '';
    if (!file) { showMsg(null); refresh(); return; }
    if (!supported()) { showMsg('old-browser'); refresh(); return; }
    if (file.size > MAX) { showMsg('too-big'); refresh(); return; }
    file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      return window.ASDocx.load(bytes).then(function (doc) {
        state.bytes = bytes; state.name = file.name;
        state.fonts = window.ASDocx.fontList(doc);
        state.hindi = window.ASDocx.hindiChars(doc);
        var hasKruti = state.fonts.some(function (f) { return window.ASDocx.isKrutiName(f.font); });
        // pick the direction that fits the file
        if (!hasKruti && state.hindi > 0) $('docxDir').value = 'u2k';
        else if (hasKruti && state.hindi === 0) $('docxDir').value = 'k2u';
        showMsg(null); renderFonts(); refresh();
      });
    }).catch(function (e) {
      showMsg(ERR[e && e.code] ? e.code : 'bad-zip'); refresh();
    });
  }

  function go() {
    if (!state.bytes) return;
    clearResult(); state.msg = null;
    var dir = $('docxDir').value, picks = ticked(), btn = $('docxGo');
    btn.disabled = true;
    // open a fresh copy each time, so changing the options and converting again starts from the original file
    window.ASDocx.load(state.bytes).then(function (doc) {
      var stats = window.ASDocx.convert(doc, { dir: dir, fonts: picks, target: dir === 'k2u' ? $('docxTarget').value : 'Kruti Dev 010', kruti: window.ASKruti });
      if (!stats.words) { showMsg('nothing'); refresh(); return null; }
      return window.ASDocx.save(doc).then(function (out) {
        var blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        state.url = URL.createObjectURL(blob);
        var base = state.name.replace(/\.docx$/i, '') || 'document';
        var a = $('docxDl');
        a.href = state.url;
        a.setAttribute('download', base + (dir === 'k2u' ? '-unicode' : '-krutidev') + '.docx');
        state.result = { words: stats.words, skipped: stats.skipped, preview: stats.preview, dir: dir };
        renderResult();
        $('docxResult').classList.remove('hidden');
        showMsg(null); refresh();
      });
    }).catch(function () { showMsg('failed'); refresh(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('docxFile')) return;
    $('docxFile').addEventListener('change', function () { open(this.files && this.files[0]); });
    $('docxDir').addEventListener('change', function () { clearResult(); state.msg = null; refresh(); });
    $('docxFontList').addEventListener('change', function () { clearResult(); state.msg = null; refresh(); });
    $('docxTarget').addEventListener('change', clearResult);
    $('docxGo').addEventListener('click', go);
    document.addEventListener('as-lang', function () {
      if (state.bytes) renderFonts();
      if (state.msg) showMsg(state.msg);
      renderResult(); refresh();
    });
    refresh();
  });
})();
