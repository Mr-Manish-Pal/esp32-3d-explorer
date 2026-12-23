/* ======================================================================
 *  ui.js  -  tabs, side panels, dock, guided tour, LIVE tab
 *  ----------------------------------------------------------------------
 *  FILE KA MAP
 *   1. Helpers + icons
 *   2. Part lookup  (GROUPS / REP : Board tab ki list me kya dikhega)   <- list badalna ho to yahan
 *   3. Info panel   (right side: About / Specs / How it works / Teach)
 *   4. Intro text   (right panel jab kuch select na ho)                 <- intro text yahan
 *   5. Left panels  (Board list / Pinout sections / Architecture list / Live)
 *   6. Navigation   (list / chip / tour  ->  3D selection)
 *   7. Tabs + dock wiring
 *   8. Guided tour  (steps data.js ke ESPDATA.tour me hain)
 *   9. LIVE tab     (/api/status poll, /api/led)                        <- ESP32 se baat yahan hoti hai
 *  10. Keyboard + start-up
 *
 *  Pinout ke sections data.js ke ESPDATA.pinSections me hain (naam, rang, pins).
 * ====================================================================== */
(function () {
  'use strict';

  var D = window.ESPDATA, B = window.Board3D;

  /* ================================================================
   *  1. HELPERS + ICONS
   * ================================================================ */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function short(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  /* Icons: 24x24 stroke paths. HTML me <i data-ic="naam"></i> likho. */
  var ICONS = {
    play: '<path d="M8 5v14l11-7z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    layers: '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    shield: '<path d="M5 10h14v9H5z"/><path d="M7.5 6h9l2.5 4H5z"/>',
    tag: '<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.6" cy="8.6" r="1.2"/>',
    move: '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v3"/>',
    wifi: '<path d="M2.5 9a15 15 0 0 1 19 0"/><path d="M5.8 12.5a10 10 0 0 1 12.4 0"/><path d="M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.4" r="1" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    panels: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M9 4.5v15"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.8"/><circle cx="12" cy="16.8" r=".9" fill="currentColor"/>',
    pointer: '<path d="M7 3.5 18 12l-5 1 2.7 5.2-2.4 1.3L10.6 14 7 17.5z"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
  };
  function ic(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }
  function hydrate(root) {
    $$('[data-ic]', root).forEach(function (el) { if (!el.firstChild) el.innerHTML = ic(el.getAttribute('data-ic')); });
  }
  function iconSpan(name) { return '<i data-ic="' + name + '">' + ic(name) + '</i>'; }

  var UI = { tab: 'board', explode: 0, tourIdx: -1, sel: null, selSoc: null, section: null, pview: 'fn', infoTab: 'about', info: null, open: { board: 'g1', soc: 'cpu' }, flow: null };
  var pinById = {}, socById = {}, secByKey = {};
  D.pins.forEach(function (p) { pinById[p.id] = p; });
  D.soc.forEach(function (t) { socById[t.id] = t; });
  D.pinSections.forEach(function (s) { secByKey[s.key] = s; });

  var toastTimer = null;
  function toast(msg, ms) {
    var el = $('#toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, ms || 3200);
  }
  function banner(msg, cls) {
    var el = $('#banner');
    if (!msg) { el.hidden = true; return; }
    el.hidden = false; el.textContent = msg; el.className = cls || '';
  }

  /* ================================================================
   *  2. PART LOOKUP
   * ================================================================ */
  /* Board tab ki left list ke groups. items = ESPDATA.parts ke keys. */
  var GROUPS = [
    { k: 'g0', name: 'PCB layers',            color: '#b79cf2', items: ['l_mask', 'l_copper', 'l_core', 'l_bottom', 'l_smd', 'l_header'] },
    { k: 'g1', name: 'Power and programming', color: '#ef7a5f', items: ['usb', 'ams1117', 'c_in', 'c_out', 'cp2102', 'q_dtr', 'q_rts'] },
    { k: 'g2', name: 'Buttons and LEDs',      color: '#5fd38d', items: ['btn_en', 'btn_boot', 'led_pwr', 'led_user'] },
    { k: 'g3', name: 'Small passives',        color: '#e2b65c', items: ['r_en', 'c_en', 'r_led', 'r_base', 'c_dec'] },
    { k: 'g4', name: 'ESP-WROOM-32 module',   color: '#4cc9d8', items: ['modpcb', 'shield', 'antenna', 'esp32', 'flash', 'xtal', 'rfmatch'] }
  ];
  var LAYER_NO = { l_bottom: 1, l_core: 2, l_copper: 3, l_mask: 4, l_smd: 5, l_header: 7 };
  /* data key -> 3D part id (jahan 3D me ek hi key ke kai parts hain) */
  var REP = { r_led: 'r_led1', r_base: 'r_base1', c_dec: 'cd1', rfmatch: 'rfm0' };
  var INSIDE = /^(esp32|flash|xtal|rfm\d|mc\d)$/;   // shield ke neeche wale parts

  function partId(key) { return REP[key] || key; }

  function infoFor(id) {
    if (!id) return null;
    if (pinById[id]) return D.pinInfo(pinById[id]);
    var bp = B.parts[id], key = bp ? bp.key : id;
    var p = D.parts[key];
    return p ? Object.assign({ id: id, key: key }, p) : null;
  }
  function socInfo(id) {
    var t = socById[id]; if (!t) return null;
    return { id: id, name: t.name, cat: D.socGroups[t.group].name, summary: t.summary, hi: t.hi, specs: t.specs, how: t.how, fact: t.fact };
  }

  /* ================================================================
   *  3. INFO PANEL (right)  -  About / Specs / How it works / Teach
   * ================================================================ */
  var CAPS = [   /* pin ke capability badges (p.tags se) */
    ['adc1', 'ADC1', '#f2b04c'], ['adc2', 'ADC2', '#f2b04c'], ['dac', 'DAC', '#ff7ad9'], ['touch', 'Touch', '#c58bff'],
    ['i2c', 'I²C', '#4cc9d8'], ['spi', 'SPI', '#4cc9d8'], ['uart', 'UART', '#4cc9d8'], ['rtc', 'RTC wake', '#5fd38d'],
    ['strap', 'Strapping', '#ff8a4c'], ['inonly', 'Input-only', '#6db4ff']
  ];

  function infoTabs(info) {
    var t = [['about', 'About']];
    if (info.specs && info.specs.length) t.push(['specs', 'Specs']);
    if (info.how && info.how.length) t.push(['how', 'How it works']);
    if (teachItems(info).length) t.push(['teach', 'Teach']);
    return t;
  }
  function teachItems(info) {
    var a = [];
    if (info.ask) a.push(['Ask the class', info.ask, '#4cc9d8']);
    if (info.tip && !(info.pin && info.pin.warn && info.tip === info.pin.warn)) a.push(['Workshop tip', info.tip, '#e2b65c']);
    if (info.fact) a.push(['Did you know', info.fact, '#5fd38d']);
    return a;
  }

  function aboutHtml(info) {
    var h = '';
    if (info.pin) {
      var u = D.usage[info.pin.usage];
      h += '<div class="usage" style="--u:' + u.color + '"><b>' + esc(u.name) + '</b><span>' + esc(u.text) + '</span></div>';
      var bd = '';
      CAPS.forEach(function (c) { if (info.pin.tags.indexOf(c[0]) >= 0) bd += '<span class="bd" style="--c:' + c[2] + '"><i></i>' + c[1] + '</span>'; });
      if (bd) h += '<div class="badges">' + bd + '</div>';
    }
    h += '<p class="sum">' + fmt(info.summary || '') + '</p>';
    if (info.hi) h += '<div class="hing"><small>In Hinglish</small>' + esc(info.hi) + '</div>';
    if (info.pin && info.pin.warn) h += '<div class="callout"><b>Heads up</b>' + fmt(info.pin.warn) + '</div>';
    if (info.section) {
      info.section.rows.forEach(function (r) {
        var m = D.pins.filter(r.match); if (!m.length) return;
        h += '<div><div class="h4">' + esc(r.label || 'Pins in this group') + '</div><div class="chips">';
        m.forEach(function (p) { h += '<button class="chip mono" data-go="' + p.id + '">' + esc(p.silk) + '</button>'; });
        h += '</div></div>';
      });
    }
    if (info.links && info.links.length) {
      var ch = '';
      info.links.forEach(function (l) {
        var li = infoFor(partId(l)) || infoFor(l);
        if (li) ch += '<button class="chip" data-go="' + esc(l) + '">' + esc(short(li.name.replace(/ \(.*/, ''), 30)) + '</button>';
      });
      if (ch) h += '<div><div class="h4">Connected to</div><div class="chips">' + ch + '</div></div>';
    }
    return h;
  }
  function specsHtml(info) {
    var h = '<table class="specs">';
    info.specs.forEach(function (r) { h += '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; });
    return h + '</table>';
  }
  function howHtml(info) {
    var h = '<ul class="how">';
    info.how.forEach(function (x) { h += '<li>' + fmt(x) + '</li>'; });
    return h + '</ul>';
  }
  function teachHtml(info) {
    var h = '';
    teachItems(info).forEach(function (t) { h += '<div class="tb" style="--c:' + t[2] + '"><h4>' + t[0] + '</h4><p>' + fmt(t[1]) + '</p></div>'; });
    return h;
  }

  function paintInfo(keepScroll) {
    var info = UI.info, r = $('#right'); if (!info) return;
    var tabs = infoTabs(info);
    if (!tabs.some(function (t) { return t[0] === UI.infoTab; })) UI.infoTab = 'about';
    var body = { about: aboutHtml, specs: specsHtml, how: howHtml, teach: teachHtml }[UI.infoTab](info);
    var th = '';
    tabs.forEach(function (t) { th += '<button data-t2="' + t[0] + '" class="' + (t[0] === UI.infoTab ? 'on' : '') + '" role="tab">' + t[1] + '</button>'; });
    r.innerHTML = '<div class="pn-head"><div class="pn-cat">' + esc(info.cat || '') + '</div><h2 class="pn-title">' + esc(info.name) + '</h2>' +
      (tabs.length > 1 ? '<div class="tabs2" role="tablist">' + th + '</div>' : '') + '</div><div class="pn-body">' + body + '</div>';
    if (!keepScroll) r.scrollTop = 0;
    $$('[data-t2]', r).forEach(function (b) { b.addEventListener('click', function () { UI.infoTab = b.getAttribute('data-t2'); paintInfo(false); }); });
    $$('[data-go]', r).forEach(function (b) { b.addEventListener('click', function () { goKey(b.getAttribute('data-go')); }); });
  }
  function showInfo(info) { UI.info = info; paintInfo(false); }

  /* ================================================================
   *  4. INTRO  (right panel when nothing is selected)
   * ================================================================ */
  function howto(items) {
    var h = '<ul class="howto">';
    items.forEach(function (i) { h += '<li><span class="ico">' + iconSpan(i[0]) + '</span><div><b>' + i[1] + '</b><span>' + i[2] + '</span></div></li>'; });
    return h + '</ul>';
  }
  function rules(items) {
    var h = '<ul class="rules">';
    items.forEach(function (i) { h += '<li style="--u:' + i[0] + '"><i></i><div><b>' + i[1] + '</b><span>' + i[2] + '</span></div></li>'; });
    return h + '</ul>';
  }
  var INTRO = {
    board: function () {
      return '<div class="pn-body intro"><h2>ESP32 DevKit V1</h2>' +
        '<p class="lead">A development board: the ESP32 chip on a small module, plus USB, a power regulator, two buttons and the pin headers. Every part you see is on your real board.</p>' +
        howto([
          ['pointer', 'Click a part', 'Its purpose, specs and working appear on the right.'],
          ['move', 'Drag it off the board', 'Hold Shift to lift it higher. Double-click puts it back.'],
          ['layers', 'Open the layers', 'Use the Layers slider, or click the metal shield to see the chip underneath.']
        ]) +
        '<button class="btn primary block" data-act="tour">' + iconSpan('play') + 'Start the guided tour</button>' +
        '<div class="glance"><div class="h4">At a glance</div><table class="specs">' +
        '<tr><td>Module</td><td>ESP-WROOM-32, 4 MB flash</td></tr>' +
        '<tr><td>CPU</td><td>2 × Xtensa LX6, up to 240 MHz</td></tr>' +
        '<tr><td>Memory</td><td>520 KB SRAM</td></tr>' +
        '<tr><td>Wireless</td><td>Wi-Fi b/g/n and Bluetooth 4.2 / BLE</td></tr>' +
        '<tr><td>USB</td><td>Micro-USB to CP2102 serial bridge</td></tr>' +
        '<tr><td>Power</td><td>5 V USB to 3.3 V through an AMS1117</td></tr>' +
        '<tr><td>Header</td><td>2 × 15 pins, 25 usable GPIO</td></tr></table></div></div>';
    },
    pinout: function () {
      return '<div class="pn-body intro"><h2>Reading the pinout</h2>' +
        '<p class="lead">Open a group on the left to light up its pins on the board. Click any pin for its full details.</p>' +
        rules([
          [D.usage.avoid.color, '3.3 V only', 'No GPIO tolerates 5 V.'],
          [D.usage.avoid.color, 'GPIO 6 – 11 belong to the flash chip', 'Never use them. They are not on this header.'],
          [D.usage.input.color, 'GPIO 34, 35, 36, 39 are input-only', 'No output and no internal pull-up or pull-down.'],
          [D.usage.care.color, 'Strapping pins: 12, 5, 2, 15', 'Read at reset. A HIGH level on GPIO12 stops the board from booting.'],
          [D.usage.care.color, 'ADC2 stops when Wi-Fi is on', 'Use ADC1 (GPIO 32 – 39) for analog readings.'],
          [D.usage.avoid.color, 'GPIO1 and GPIO3 talk to USB', 'Keep TX0 and RX0 free for uploads and Serial.']
        ]) + '</div>';
    },
    soc: function () {
      var g = D.socGroups;
      return '<div class="pn-body intro"><h2>Inside the ESP32</h2>' +
        '<p class="lead">Click any block in the floorplan, or pick one from the list. The layout is schematic: it shows what the chip contains, not the real silicon.</p>' +
        rules([
          [g.cpu.color, 'Two CPU cores', 'Xtensa LX6 at 240 MHz. Core 0 usually runs Wi-Fi and Bluetooth, core 1 runs your <code>loop()</code>.'],
          [g.mem.color, 'Memory', '448 KB ROM holds boot code, 520 KB SRAM holds variables, 16 KB RTC memory survives deep sleep. Your program sits in external flash.'],
          [g.rf.color, 'One shared radio', 'A single 2.4 GHz transceiver serves both Wi-Fi and Bluetooth.'],
          [g.io.color, 'Peripherals', 'GPIO matrix, UART, SPI, I²C, I²S, PWM, ADC, DAC, touch, CAN and SDIO sit on the APB bus.'],
          [g.bus.color, 'Boot sequence', 'ROM bootloader, then the second-stage bootloader (0x1000), the partition table (0x8000), your app (0x10000), FreeRTOS, and finally <code>setup()</code>.']
        ]) + '</div>';
    },
    live: function () {
      return '<div class="pn-body intro"><h2>Your real ESP32</h2>' +
        '<p class="lead">This page asks the board for <code>/api/status</code> every second. Memory, Wi-Fi signal, chip temperature and the voltage on GPIO34 are real readings.</p>' +
        howto([
          ['pointer', 'Press the BOOT button', 'The 3D button presses at the same moment.'],
          ['sliders', 'Turn a potentiometer on GPIO34', 'Watch the voltage graph follow it.'],
          ['zap', 'Flip the LED switch', 'The real blue LED and the 3D LED change together.']
        ]) +
        '<div class="glance"><div class="h4">API</div><table class="specs">' +
        '<tr><td>Status</td><td><code>GET /api/status</code></td></tr>' +
        '<tr><td>LED</td><td><code>GET /api/led?state=1|0|toggle</code></td></tr></table></div>' +
        '<p class="hint">Opened from a PC file instead of the ESP32? The numbers are simulated and a banner says so.</p></div>';
    }
  };
  function showIntro() {
    UI.info = null;
    var r = $('#right');
    r.innerHTML = INTRO[UI.tab](); r.scrollTop = 0;
    hydrate(r);
    $$('[data-act="tour"]', r).forEach(function (b) { b.addEventListener('click', function () { Tour.start(); }); });
  }

  /* ================================================================
   *  5. LEFT PANELS
   * ================================================================ */
  /* ---- generic accordion list (Board parts, SoC blocks) ---- */
  function accList(o) {
    var h = '';
    if (o.search) h += '<div class="search"><i data-ic="search"></i><input id="q" type="search" placeholder="' + o.search + '" autocomplete="off" aria-label="Search"></div>';
    h += '<div id="acc">';
    o.groups.forEach(function (g) {
      var open = g.k === o.open;
      h += '<div class="acc' + (open ? ' open' : '') + '" data-g="' + g.k + '" style="--c:' + g.color + '"><button class="acc-h" aria-expanded="' + open + '"><span class="sw"></span><span class="tt nm">' + esc(g.name) + '</span><span class="ct">' + g.rows.length + '</span><i data-ic="chev" class="chev"></i></button>' +
        '<div class="acc-b"><div><div class="acc-in">';
      g.rows.forEach(function (r) {
        h += '<button class="row" data-k="' + esc(r.k) + '" data-s="' + esc(r.hay) + '"><span class="t">' + esc(r.label) + '</span>' + (r.n ? '<span class="n">' + r.n + '</span>' : '') + '</button>';
      });
      h += '</div></div></div></div>';
    });
    return h + '<p class="empty" id="qnone" hidden>Nothing matches your search.</p></div>';
  }
  function setOpenGroup(g) {
    $$('#acc .acc').forEach(function (a) {
      var on = a === g; a.classList.toggle('open', on);
      $('.acc-h', a).setAttribute('aria-expanded', on);
    });
  }
  function wireAcc(listKey, pick) {
    $$('#acc .acc-h').forEach(function (hd) {
      hd.addEventListener('click', function () {
        var a = hd.parentNode, was = a.classList.contains('open');
        setOpenGroup(was ? null : a);
        UI.open[listKey] = was ? null : a.getAttribute('data-g');
      });
    });
    $$('#acc .row').forEach(function (r) { r.addEventListener('click', function () { pick(r.getAttribute('data-k')); }); });
    var q = $('#q');
    if (q) q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase(), any = false;
      if (!s) {                                   // search saaf: pehle wali state wapas
        $$('#acc .row').forEach(function (r) { r.classList.remove('hide'); });
        $$('#acc .acc').forEach(function (a) { a.classList.remove('hide'); });
        setOpenGroup($('#acc .acc[data-g="' + UI.open[listKey] + '"]'));
        $('#qnone').hidden = true; return;
      }
      $$('#acc .acc').forEach(function (a) {
        var n = 0;
        $$('.row', a).forEach(function (r) { var m = r.getAttribute('data-s').indexOf(s) >= 0; r.classList.toggle('hide', !m); if (m) n++; });
        a.classList.toggle('hide', !n); a.classList.toggle('open', n > 0); if (n) any = true;
      });
      $('#qnone').hidden = any;
    });
  }
  /* selected row ko highlight + uska group kholna */
  function markList(key) {
    $$('#acc .row').forEach(function (r) { r.classList.toggle('sel', !!key && r.getAttribute('data-k') === key); });
    var row = key && $('#acc .row[data-k="' + key + '"]');
    if (row) {
      var a = row.closest('.acc');
      if (!a.classList.contains('open') && !($('#q') && $('#q').value)) { setOpenGroup(a); UI.open[UI.tab === 'soc' ? 'soc' : 'board'] = a.getAttribute('data-g'); }
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    }
  }

  /* ---- Board ---- */
  function buildBoardList() {
    var groups = GROUPS.map(function (g) {
      return { k: g.k, name: g.name, color: g.color, rows: g.items.filter(function (k) { return D.parts[k]; }).map(function (k) {
        var p = D.parts[k];
        return { k: k, label: short(p.name, 42), n: LAYER_NO[k] ? 'L' + LAYER_NO[k] : '', hay: (p.name + ' ' + p.summary + ' ' + p.cat).toLowerCase() };
      }) };
    });
    $('#left').innerHTML = accList({ search: 'Search parts', groups: groups, open: UI.open.board }) +
      '<p class="hint">The 30 header pins have their own tab. <button class="chip" id="goPins">Open Pinout</button></p>';
    hydrate($('#left'));
    wireAcc('board', goKey);
    $('#goPins').addEventListener('click', function () { setTab('pinout'); });
    markList(UI.sel && (B.parts[UI.sel] ? B.parts[UI.sel].key : UI.sel));
  }

  /* ---- Pinout ---- */
  function pinTile(p, sub) {
    var u = D.usage[p.usage];
    return '<button class="pt" data-id="' + p.id + '" style="--u:' + u.color + '" title="' + esc(u.name) + '"><b>' + esc(p.silk) + '</b><small>' + esc(sub) + '</small></button>';
  }
  function posSub(p) {
    if (p.kind !== 'gpio') return p.kind === 'en' ? 'reset' : (p.kind === 'gnd' ? 'ground' : (p.silk === '3V3' ? '3.3 V' : '5 V'));
    return 'GPIO' + p.gpio;
  }
  function buildPinout() {
    var h = '<div class="seg wide" id="pview"><button data-v="fn" class="' + (UI.pview === 'fn' ? 'on' : '') + '">By function</button><button data-v="pos" class="' + (UI.pview === 'pos' ? 'on' : '') + '">By position</button></div>';
    if (UI.pview === 'fn') {
      h += '<div id="acc">';
      D.pinSections.forEach(function (s) {
        var open = UI.section === s.key, n = D.pins.filter(function (p) { return s.rows.some(function (r) { return r.match(p); }); }).length;
        h += '<div class="acc sec' + (open ? ' open' : '') + '" data-k="' + s.key + '" style="--c:' + s.color + '"><button class="acc-h" aria-expanded="' + open + '"><span class="sw"></span><span class="tt"><span class="nm">' + esc(s.name) + '</span><small>' + esc(s.blurb) + '</small></span><span class="ct">' + n + '</span><i data-ic="chev" class="chev"></i></button>' +
          '<div class="acc-b"><div><div class="acc-in">';
        s.rows.forEach(function (r) {
          var m = D.pins.filter(r.match); if (!m.length) return;
          if (r.label) h += '<div class="sub">' + esc(r.label) + '</div>';
          h += '<div class="pgrid">';
          m.forEach(function (p) { h += pinTile(p, r.sub(p)); });
          h += '</div>';
        });
        h += '</div></div></div></div>';
      });
      h += '</div>';
    } else {
      var L = D.pins.filter(function (p) { return p.side === 'L'; }).sort(function (a, b) { return a.idx - b.idx; });
      var R = D.pins.filter(function (p) { return p.side === 'R'; }).sort(function (a, b) { return a.idx - b.idx; });
      h += '<div class="pos"><div class="hd">Left row</div><div></div><div class="hd">Right row</div>';
      for (var i = 0; i < 15; i++) h += pinTile(L[i], posSub(L[i])) + '<div class="num">' + (i + 1) + '</div>' + pinTile(R[i], posSub(R[i]));
      h += '</div><p class="hint">Row 1 is at the antenna end. The USB connector is below row 15.</p>';
    }
    h += '<div class="legend"><span class="lg-t">The colour bar on each pin shows how safe it is to use</span>';
    ['safe', 'care', 'input', 'avoid'].forEach(function (k) { h += '<span style="--u:' + D.usage[k].color + '"><i></i>' + D.usage[k].name + '</span>'; });
    h += '</div>';
    var L2 = $('#left'); L2.innerHTML = h; hydrate(L2);
    $$('#pview button').forEach(function (b) { b.addEventListener('click', function () {
      if (UI.pview === b.getAttribute('data-v')) return;
      UI.pview = b.getAttribute('data-v'); setSection(null); buildPinout(); showIntro();
    }); });
    $$('#acc .acc-h').forEach(function (hd) { hd.addEventListener('click', function () { var k = hd.parentNode.getAttribute('data-k'); setSection(UI.section === k ? null : k); }); });
    $$('#left .pt').forEach(function (t) { t.addEventListener('click', function () { goKey(t.getAttribute('data-id')); }); });
    markPins(UI.sel);
  }
  function markPins(id) { $$('#left .pt').forEach(function (t) { t.classList.toggle('sel', !!id && t.getAttribute('data-id') === id); }); }

  /* ek section kholo / band karo: tiles + 3D me pins highlight + right panel me explanation */
  function setSection(key) {
    UI.section = key;
    $$('#acc .acc.sec').forEach(function (a) {
      var on = a.getAttribute('data-k') === key; a.classList.toggle('open', on);
      $('.acc-h', a).setAttribute('aria-expanded', on);
    });
    UI.sel = null; B.select(null, false);
    if (!key) { B.setPinFilter(null); markPins(null); if (UI.tab === 'pinout') showIntro(); return; }
    var sec = secByKey[key];
    B.setPinFilter(function (p) { return sec.rows.some(function (r) { return r.match(p); }); }, parseInt(sec.color.slice(1), 16));
    markPins(null);
    showInfo(D.pinSectionInfo(sec));
  }

  /* ---- Architecture (SoC) ---- */
  function buildSocList() {
    var groups = Object.keys(D.socGroups).map(function (gk) {
      var g = D.socGroups[gk];
      return { k: gk, name: g.name, color: g.color, rows: D.soc.filter(function (t) { return t.group === gk; }).map(function (t) {
        return { k: t.id, label: t.name, n: '', hay: (t.name + ' ' + g.name).toLowerCase() };
      }) };
    });
    $('#left').innerHTML = accList({ search: 'Search blocks', groups: groups, open: UI.open.soc }) +
      '<p class="hint">Schematic floorplan: it shows what the chip contains, not the real silicon layout.</p>';
    hydrate($('#left'));
    wireAcc('soc', goSoc);
    markList(UI.selSoc);
  }
  function goSoc(id) { B.selectSoc(id, false); B.focusSoc(id); }

  /* ================================================================
   *  6. NAVIGATION : list / chip / tour  ->  3D selection
   * ================================================================ */
  function goKey(key) {
    var isPin = !!pinById[key];
    if (isPin && (UI.tab === 'soc' || UI.tab === 'live')) setTab('pinout');
    if (isPin && UI.tab === 'pinout') { B.select(key, false); return; }          // pinout me camera mat hilao
    if (!isPin && UI.tab !== 'board') setTab('board');
    var id = partId(key);
    if (/^l_(smd|header)$/.test(key)) {                      // whole-layer entries
      if (UI.explode < 0.05) setExplodeUI(1);
      B.select(key, false); B.view('iso', 900);
      return;
    }
    if (!B.parts[id] && !D.parts[key]) return;
    B.select(id, false);
    if (/^l_/.test(id)) B.view('iso', 900);
    else if (id === 'shield') setTimeout(function () { B.focusPart(id); }, 760);
    else B.focusPart(id);
  }

  /* B ke callbacks */
  B.onSelect = function (id, fromUser) {
    UI.sel = id;
    if (!id) { if (!UI.section) showIntro(); markList(null); markPins(null); return; }
    var info = infoFor(id);
    if (!info) { showIntro(); return; }
    /* smart open: part ke andar ghusna ho to shield / layers khud khul jayein */
    if (INSIDE.test(id) && !B.state.shieldOpen) setShieldUI(true);
    if (id === 'shield' && fromUser && !B.state.shieldOpen) setShieldUI(true);
    if (/^l_/.test(id) && UI.explode < 0.05) setExplodeUI(1);
    showInfo(info);
    if (pinById[id]) markPins(id); else markList(B.parts[id] ? B.parts[id].key : id);
  };
  B.onSocSelect = function (id) {
    UI.selSoc = id; markList(id);
    var info = socInfo(id); if (info) showInfo(info);
  };
  B.onHover = function (id, x, y) {
    var tip = $('#tooltip');
    if (!id) { tip.hidden = true; return; }
    var info = B.state.mode === 'soc' ? socInfo(id) : infoFor(id);
    if (!info) { tip.hidden = true; return; }
    var vp = $('#viewport').getBoundingClientRect();
    tip.innerHTML = esc(short(info.name, 46)) + '<small>' + esc(info.cat) + '</small>';
    tip.hidden = false;
    tip.style.left = Math.min(vp.width - 270, Math.max(4, x - vp.left + 14)) + 'px';
    tip.style.top = Math.max(4, y - vp.top + 16) + 'px';
  };
  B.onDrag = function (id, start) {
    $('#tooltip').hidden = true;
    if (!start) toast('Dropped. Double-click the part to put it back, or press R to reset everything.', 3500);
  };
  B.onExplode = function (v) {
    var s = $('#ex'); if (document.activeElement !== s && Math.abs(s.value / 100 - v) > 0.02) s.value = Math.round(v * 100);
    UI.explode = v;
  };

  /* ================================================================
   *  7. TABS + DOCK
   * ================================================================ */
  function buildLeft() {
    if (Tour.active()) { Tour.render(); return; }
    if (UI.tab === 'soc') buildSocList();
    else if (UI.tab === 'pinout') buildPinout();
    else if (UI.tab === 'live') buildLive();
    else buildBoardList();
  }

  function setTab(tab) {
    if (UI.tab === 'live' && tab !== 'live') Live.stop();
    var leaving = UI.tab;
    UI.tab = tab;
    document.body.className = document.body.className.replace(/tab-\w+/, 'tab-' + tab);
    $$('#tabs button').forEach(function (b) { var on = b.getAttribute('data-tab') === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (leaving === 'pinout' && tab !== 'pinout') { B.setPinFilter(null); UI.section = null; }

    B.setMode(tab === 'soc' ? 'soc' : 'board');
    if (leaving !== tab) { UI.sel = null; B.select(null, false); }       // har tab ka apna intro
    if (tab === 'soc') { UI.selSoc = null; B.selectSoc(null, false); }
    buildLeft();
    if (tab === 'live') Live.start();
    showIntro();
    if (tab === 'pinout') B.view('pins', 900);
    if (tab === 'live') B.view('overview', 900);
    if (tab !== 'soc' && leaving === 'soc') setShieldUI(false);
    syncDock();
  }

  function setExplodeUI(v) { UI.explode = v; $('#ex').value = Math.round(v * 100); B.setExplode(v); }
  function setShieldUI(open) {
    B.setShield(open);
    $('#tbShield').classList.toggle('on', open); $('#tbShield span').textContent = open ? 'Close shield' : 'Open shield';
  }
  function setFlowUI(name) {
    $$('#dock [data-flow]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-flow') === name); });
    if (name) setExplodeUI(0);
    B.setFlow(name); UI.flow = name || null;
  }
  function setLabelsUI(on) { $('#tbLabels').classList.toggle('on', on); B.setLabels(on); }
  function syncDock() {
    $('#tbShield').classList.toggle('on', B.state.shieldOpen);
    $('#tbShield span').textContent = B.state.shieldOpen ? 'Close shield' : 'Open shield';
  }

  function resetAll() {
    B.resetParts(); setExplodeUI(0); setFlowUI(null); setShieldUI(false);
    B.select(null, false); B.selectSoc(null, false);
    if (UI.tab === 'pinout') setSection(null);
    B.view(UI.tab === 'soc' ? 'soc' : (UI.tab === 'pinout' ? 'pins' : 'overview'), 900);
  }

  function wireDock() {
    $('#ex').addEventListener('input', function () { UI.explode = this.value / 100; B.setExplode(UI.explode); });
    $('#tbShield').addEventListener('click', function () { setShieldUI(!B.state.shieldOpen); });
    $('#tbLabels').addEventListener('click', function () { setLabelsUI(!B.state.labels); });
    $('#tbDrag').addEventListener('click', function () { var on = !B.state.dragEnabled; B.setDrag(on); this.classList.toggle('on', on); toast(on ? 'Drag parts: on' : 'Drag parts: off. The mouse only rotates now.', 1800); });
    $('#tbSpin').addEventListener('click', function () { var on = !B.state.autoRotate; B.setAutoRotate(on); this.classList.toggle('on', on); });
    $$('#dock [data-flow]').forEach(function (b) { b.addEventListener('click', function () { var n = b.getAttribute('data-flow'); setFlowUI(UI.flow === n ? null : n); }); });
    $$('#viewbar [data-view]').forEach(function (b) { b.addEventListener('click', function () { B.view(b.getAttribute('data-view')); }); });
    $('#tbReset').addEventListener('click', resetAll);

    $$('#tabs button').forEach(function (b) { b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); }); });
    $('#btnTour').addEventListener('click', function () { Tour.active() ? Tour.stop() : Tour.start(); });

    /* View menu (text size, panels, fullscreen, help) */
    var menu = $('#viewMenu'), mb = $('#btnView');
    function menuOpen(on) { menu.hidden = !on; mb.setAttribute('aria-expanded', on); }
    mb.addEventListener('click', function (e) { e.stopPropagation(); menuOpen(menu.hidden); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) menuOpen(false); });
    $('#btnPanels').addEventListener('click', function () { togglePanels(); menuOpen(false); });
    $('#btnFs').addEventListener('click', function () { toggleFs(); menuOpen(false); });
    $('#btnHelp').addEventListener('click', function () { menuOpen(false); $('#help').hidden = false; });
    $('#fsUp').addEventListener('click', function () { fontStep(1); });
    $('#fsDown').addEventListener('click', function () { fontStep(-1); });
    $('#helpClose').addEventListener('click', function () { $('#help').hidden = true; });
    $('#help').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
    UI.menuOpen = menuOpen;
  }
  function setPresenter(on) {
    document.body.classList.toggle('presenter', on);
    $('#btnPanels span').lastChild.textContent = on ? 'Show side panels' : 'Hide side panels';
    window.dispatchEvent(new Event('resize'));
  }
  function togglePanels() { setPresenter(!document.body.classList.contains('presenter')); }
  function toggleFs() {
    var d = document;
    if (!d.fullscreenElement) { (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || function () {}).call(d.documentElement); }
    else (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
  }
  var fontPx = 15;
  function fontStep(d) {
    fontPx = Math.max(12, Math.min(26, fontPx + d));
    document.documentElement.style.fontSize = fontPx + 'px'; lsSet('esp3d.font', fontPx);
    window.dispatchEvent(new Event('resize'));
  }

  /* ================================================================
   *  8. GUIDED TOUR  (left panel me chalta hai - 3D par kuch nahi dhakta)
   * ================================================================ */
  var Tour = {
    active: function () { return UI.tourIdx >= 0; },
    setBtn: function (on) {
      $('#btnTour').innerHTML = iconSpan(on ? 'stop' : 'play') + '<span>' + (on ? 'Stop tour' : 'Start tour') + '</span>';
    },
    start: function () {
      setPresenter(false);
      UI.tourIdx = 0; Tour.setBtn(true); resetAll();
      setTimeout(function () { Tour.go(0); }, 350);
    },
    stop: function () {
      UI.tourIdx = -1; Tour.setBtn(false); setFlowUI(null);
      buildLeft();
    },
    go: function (i) {
      var n = D.tour.length; i = Math.max(0, Math.min(n - 1, i)); UI.tourIdx = i;
      var s = D.tour[i];
      if (UI.tab !== s.tab) setTab(s.tab);
      setExplodeUI(s.explode || 0);
      setShieldUI(!!s.shield);
      setFlowUI(s.flow || null);
      setLabelsUI(!!s.labels);
      if (s.focus === 'overview') { B.select(null, false); B.view(s.tab === 'soc' ? 'soc' : (s.tab === 'pinout' ? 'pins' : (s.explode ? 'iso' : 'overview'))); showIntro(); }
      else if (s.tab === 'soc') { goSoc(s.focus); }
      else { B.select(partId(s.focus), false); setTimeout(function () { B.focusPart(partId(s.focus)); }, s.shield ? 650 : 0); }
      Tour.render();
    },
    render: function () {
      var n = D.tour.length, i = UI.tourIdx, s = D.tour[i], el = $('#left');
      var steps = '';
      D.tour.forEach(function (t, k) {
        steps += '<li><button data-i="' + k + '" class="' + (k < i ? 'done' : (k === i ? 'cur' : '')) + '"><span class="no">' + (k < i ? iconSpan('check') : k + 1) + '</span>' + esc(t.title) + '</button></li>';
      });
      el.innerHTML =
        '<div class="tr-head"><b>Guided tour<span>' + (i + 1) + ' of ' + n + '</span></b><button class="btn icon" id="tClose" title="Stop tour (Esc)">' + iconSpan('close') + '</button></div>' +
        '<div class="tr-prog"><i style="width:' + Math.round((i + 1) / n * 100) + '%"></i></div>' +
        '<div class="tr-card"><h3>' + esc(s.title) + '</h3><p>' + fmt(s.text) + '</p><div class="hing"><small>In Hinglish</small>' + esc(s.hi) + '</div></div>' +
        '<div class="tr-nav"><button class="btn" id="tPrev"' + (i === 0 ? ' disabled' : '') + '>Back</button><button class="btn primary" id="tNext">' + (i === n - 1 ? 'Finish' : 'Next') + '</button></div>' +
        '<ol class="steps">' + steps + '</ol>';
      hydrate(el);
      $('#tClose').onclick = Tour.stop;
      $('#tPrev').onclick = function () { Tour.go(i - 1); };
      $('#tNext').onclick = function () { i === n - 1 ? Tour.stop() : Tour.go(i + 1); };
      $$('.steps button', el).forEach(function (b) { b.onclick = function () { Tour.go(+b.getAttribute('data-i')); }; });
      var cur = $('.steps .cur', el); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
  };

  /* ================================================================
   *  9. LIVE TAB
   * ================================================================ */
  function kv(label, id) { return '<div class="kv"><span>' + label + '</span><b id="' + id + '">—</b></div>'; }
  function buildLive() {
    $('#left').innerHTML =
      '<div class="lv-top"><span class="pill" id="lvPill"><i></i><span>Connecting</span></span><code id="lvIpTop"></code></div>' +
      '<section class="lv"><h4>Chip</h4>' + kv('Model', 'lvChip') + kv('Cores and clock', 'lvCpu') + kv('SDK', 'lvSdk') + kv('Temperature*', 'lvTemp') + kv('Uptime', 'lvUp') + '</section>' +
      '<section class="lv"><h4>Memory</h4>' +
      kv('Heap free', 'lvHeap') + '<div class="bar" id="lvHeapBar"><i></i></div>' + kv('Lowest free heap', 'lvHeapMin') +
      kv('Program in flash', 'lvSketch') + '<div class="bar"><i id="lvSketchI"></i></div>' +
      kv('Website storage', 'lvFs') + '<div class="bar"><i id="lvFsI"></i></div></section>' +
      '<section class="lv"><h4>Analog input on GPIO34</h4><div class="bigv"><span id="lvV">—</span><small>volts</small></div>' + kv('Raw 12-bit value', 'lvAdc') + '<canvas id="spark" width="300" height="64"></canvas></section>' +
      '<section class="lv"><h4>Digital I/O</h4>' + kv('BOOT button (GPIO0)', 'lvBoot') +
      '<div class="swrow"><span>Blue LED (GPIO2)</span><button class="sw-btn" id="lvLedSw" role="switch" aria-checked="false" aria-label="Blue LED"></button></div></section>' +
      '<section class="lv"><h4>Network</h4>' + kv('Mode', 'lvMode') + kv('Network', 'lvSsid') + kv('IP address', 'lvIp') + kv('MAC', 'lvMac') +
      '<div class="kv"><span>Signal</span><b><span id="lvRssi">—</span><span class="sig" id="lvSig"><i style="height:30%"></i><i style="height:55%"></i><i style="height:78%"></i><i style="height:100%"></i></span></b></div></section>' +
      '<p class="hint">*Internal sensor, approximate (±5 °C). A demo only.</p>';
    $('#lvLedSw').addEventListener('click', function () { Live.led('toggle'); });
    if (Live.last) Live.apply(Live.last, true);
  }

  var Live = {
    timer: null, mode: null, last: null, hist: [], fails: 0, ledLocal: 0, t0: Date.now(),
    start: function () { Live.stop(); Live.poll(); Live.timer = setInterval(Live.poll, 1000); },
    stop: function () { clearInterval(Live.timer); Live.timer = null; B.setLive(null); B.setWifiRings(false); B.setTag('adc', null); B.setTag('chipinfo', null); banner(null); },
    poll: function () {
      var ctrl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 2500);
      fetch('/api/status', { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
        .then(function (d) { clearTimeout(to); Live.fails = 0; Live.mode = 'live'; Live.apply(d); })
        .catch(function () {
          clearTimeout(to); Live.fails++;
          if (Live.mode !== 'live') { Live.mode = 'demo'; Live.apply(Live.fake()); }
          else if (Live.fails >= 2) { Live.setPill('lost', 'Connection lost'); banner('Connection to the ESP32 lost. Retrying…', 'bad'); }
        });
    },
    setPill: function (cls, text) {
      var p = $('#lvPill'); if (!p) return; p.className = 'pill ' + cls; p.lastChild.textContent = text;
    },
    fake: function () {                               /* DEMO data: jab page ESP32 se nahi khula */
      var t = (Date.now() - Live.t0) / 1000;
      return { chip: 'ESP32-D0WDQ6', rev: 1, cores: 2, cpuMHz: 240, sdk: 'v4.4.7 (demo)', heapTotal: 337000, heapFree: 214000 + Math.round(6000 * Math.sin(t / 3)), heapMinFree: 198000,
        psram: 0, flashSize: 4194304, flashMHz: 40, sketchSize: 905000, fsTotal: 1378000, fsUsed: 211000, tempC: 47.2 + Math.sin(t / 5) * 1.4,
        adc: Math.round(2048 + 1700 * Math.sin(t / 2.2)), boot: 0, led: Live.ledLocal, mode: 'STA', ssid: 'DEMO-HOTSPOT', ip: '192.168.43.77', mac: 'AA:BB:CC:DD:EE:FF',
        rssi: -58 + Math.round(4 * Math.sin(t / 4)), uptimeS: Math.round(t) };
    },
    led: function (state) {
      if (Live.mode !== 'live') {                       // demo: sirf screen par
        Live.ledLocal = state === 'toggle' ? (Live.ledLocal ? 0 : 1) : +state;
        if (Live.last) { Live.last.led = Live.ledLocal; Live.apply(Live.last); }
        return;
      }
      fetch('/api/led?state=' + encodeURIComponent(state), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (Live.last) { Live.last.led = j.led; Live.apply(Live.last); } })
        .catch(function () { toast('LED command failed. Is the ESP32 reachable?', 2500); });
    },
    apply: function (d, quiet) {
      Live.last = d;
      if (UI.tab !== 'live') return;
      var kb = function (b) { return (b / 1024).toFixed(0) + ' KB'; };
      var set = function (id, v) { var e = $('#' + id); if (e) e.textContent = v; };
      var bar = function (sel, pct) { var e = $(sel); if (e) e.style.width = Math.max(0, Math.min(100, pct)) + '%'; };
      if (Live.mode === 'live') { Live.setPill('live', 'Live'); if (!quiet) banner(null); }
      else { Live.setPill('demo', 'Demo data'); banner('Simulated data. Open this page from the ESP32 address to see the real board.', ''); }
      set('lvIpTop', d.ip);
      set('lvChip', d.chip + ' rev ' + d.rev); set('lvCpu', d.cores + ' × ' + d.cpuMHz + ' MHz'); set('lvSdk', d.sdk);
      set('lvTemp', d.tempC.toFixed(1) + ' °C'); set('lvUp', fmtUp(d.uptimeS));
      set('lvHeap', kb(d.heapFree) + ' / ' + kb(d.heapTotal)); bar('#lvHeapBar>i', 100 - d.heapFree / d.heapTotal * 100);
      set('lvHeapMin', kb(d.heapMinFree));
      var appMax = 0x140000;                              // default.csv: app0 = 1.25 MB
      set('lvSketch', kb(d.sketchSize) + ' / ' + kb(appMax)); bar('#lvSketchI', d.sketchSize / appMax * 100);
      set('lvFs', kb(d.fsUsed) + ' / ' + kb(d.fsTotal)); bar('#lvFsI', d.fsTotal ? d.fsUsed / d.fsTotal * 100 : 0);
      var v = d.adc / 4095 * 3.3;
      set('lvV', v.toFixed(2)); set('lvAdc', d.adc);
      set('lvBoot', d.boot ? 'pressed' : 'released');
      var sw = $('#lvLedSw'); if (sw) sw.setAttribute('aria-checked', d.led ? 'true' : 'false');
      set('lvMode', d.mode === 'AP' ? 'Access point' : 'Station'); set('lvSsid', d.ssid); set('lvIp', d.ip); set('lvMac', d.mac);
      set('lvRssi', d.mode === 'AP' ? 'AP' : d.rssi + ' dBm');
      var lv = d.mode === 'AP' ? 4 : (d.rssi > -55 ? 4 : d.rssi > -67 ? 3 : d.rssi > -80 ? 2 : 1);
      $$('#lvSig i').forEach(function (b, i) { b.classList.toggle('on', i < lv); });
      Live.hist.push(d.adc); if (Live.hist.length > 90) Live.hist.shift();
      Live.spark();
      B.setLive({ led: d.led, boot: d.boot });
      B.setWifiRings(true);
      B.setTag('adc', 'GPIO34 · ' + v.toFixed(2) + ' V', 'p_34', { dx: 52, dy: 4, cls: 'info' });
      B.setTag('chipinfo', d.chip + ' · ' + d.cores + ' cores @ ' + d.cpuMHz + ' MHz', B.state.shieldOpen ? 'esp32' : 'shield', { dy: -34, cls: 'info' });
    },
    spark: function () {
      var c = $('#spark'); if (!c) return;
      var w = c.width, h = c.height, x = c.getContext('2d');
      x.clearRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,0.07)'; x.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach(function (f) { x.beginPath(); x.moveTo(0, h * f); x.lineTo(w, h * f); x.stroke(); });
      x.strokeStyle = '#4cc9d8'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath();
      Live.hist.forEach(function (a, i) {
        var px = i / 89 * w, py = h - 3 - (a / 4095) * (h - 6);
        i ? x.lineTo(px, py) : x.moveTo(px, py);
      });
      x.stroke();
    }
  };
  function fmtUp(s) {
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
  }

  /* ================================================================
   *  10. KEYBOARD + START-UP
   * ================================================================ */
  function onKey(e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') {
      if (!$('#help').hidden) $('#help').hidden = true;
      else if (!$('#viewMenu').hidden) UI.menuOpen(false);
      else if (Tour.active()) Tour.stop();
      return;
    }
    if (Tour.active() && (k === 'ArrowRight' || k === ' ')) { e.preventDefault(); UI.tourIdx >= D.tour.length - 1 ? Tour.stop() : Tour.go(UI.tourIdx + 1); return; }
    if (Tour.active() && k === 'ArrowLeft') { Tour.go(UI.tourIdx - 1); return; }
    switch (k) {
      case '1': setTab('board'); break; case '2': setTab('pinout'); break; case '3': setTab('soc'); break; case '4': setTab('live'); break;
      case 'e': case 'E': setExplodeUI(UI.explode > 0.5 ? 0 : 1); break;
      case 's': case 'S': setShieldUI(!B.state.shieldOpen); break;
      case 'l': case 'L': setLabelsUI(!B.state.labels); break;
      case 'd': case 'D': $('#tbDrag').click(); break;
      case 'r': case 'R': resetAll(); break;
      case 't': case 'T': Tour.active() ? Tour.stop() : Tour.start(); break;
      case 'h': case 'H': togglePanels(); break;
      case 'f': case 'F': toggleFs(); break;
      case '+': case '=': fontStep(1); break;
      case '-': case '_': fontStep(-1); break;
      case '?': $('#help').hidden = !$('#help').hidden; break;
    }
  }

  function start() {
    var saved = parseInt(lsGet('esp3d.font'), 10);
    if (saved >= 12 && saved <= 26) { fontPx = saved; document.documentElement.style.fontSize = fontPx + 'px'; }
    hydrate(document);
    B.init($('#gl'), $('#tags'));
    wireDock();
    window.addEventListener('keydown', onKey);
    setTab('board');
    B.view('overview', 1400);
    window.ESP3D = { UI: UI, setTab: setTab, Tour: Tour, Live: Live, goKey: goKey, goSoc: goSoc, setSection: setSection, setExplodeUI: setExplodeUI, setShieldUI: setShieldUI, setFlowUI: setFlowUI, setLabelsUI: setLabelsUI, resetAll: resetAll };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
