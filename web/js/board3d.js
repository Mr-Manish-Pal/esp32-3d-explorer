/* ======================================================================
 *  board3d.js  -  ESP32 DevKit V1 ka 3D model (three.js r147, offline)
 *  ----------------------------------------------------------------------
 *  Koi .glb / image file nahi: poora board CODE se banta hai (mm units).
 *
 *  FILE KA MAP (upar se neeche)
 *   1. Constants        : board size, pin pitch, layer explode heights   <- size badalna ho to yahan
 *   2. Helpers          : materials, textures, tween, parts registry
 *   3. Board layers     : bottom / FR-4 core / copper / solder mask
 *   4. SMD parts        : USB, CP2102, AMS1117, buttons, LEDs ...        <- naya part jodna ho to yahan
 *   5. RF module        : shield, ESP32 chip, flash, crystal, antenna
 *   6. Header pins      : 30 pins (data.js ke ESPDATA.pins se)
 *   7. SoC floorplan    : ESP32 ke andar ke blocks (3D tiles)
 *   8. Flows            : power / USB / Wi-Fi animation
 *   9. Interaction      : click, hover, DRAG & DROP, camera fly
 *  10. Public API       : window.Board3D.*  (ui.js isi ko call karta hai)
 *
 *  COORDINATES: x = board width (left/right), z = board length
 *               (antenna end = -z, USB end = +z), y = up. 1 unit = 1 mm.
 * ====================================================================== */
(function () {
  'use strict';

  var T = THREE;
  var D = window.ESPDATA;
  var B = (window.Board3D = {});

  /* ================================================================
   *  1. CONSTANTS
   * ================================================================ */
  var BW = 28.3, BL = 51.5;            // board width x length (mm)
  var PT = 1.6, TOP = PT / 2;          // PCB thickness, top surface y = +0.8
  var HX = 11.43;                      // header rows at x = +-11.43 (22.86 mm apart)
  var PZ0 = -18.4, PDZ = 2.54;         // first pin z, pin pitch
  var MOD = { x: 0, z: -13.0, w: 18, l: 25.5, t: 0.8 };   // ESP-WROOM-32 module footprint
  var MOD_Y = TOP + 0.05;              // module sits on the mask
  var SMD_Y = TOP + 0.05;              // SMD parts sit on the mask

  /* Explode view: har layer kitna upar/neeche jayega (mm) jab slider = 100 % */
  var EXPLODE = { bottom: -26, core: -13, copper: 0, mask: 10, smd: 21, module: 34, header: 52 };

  /* Label text (Labels ON hone par 3D me dikhta hai). [text, dx, dy] */
  var LABELS = {
    usb: ['Micro-USB', 0, 14], cp2102: ['CP2102  USB↔UART', -30, -6], ams1117: ['AMS1117  3.3 V', 40, -4],
    btn_en: ['EN reset', -18, 14], btn_boot: ['BOOT · GPIO0', 18, 14], led_pwr: ['Power LED', -36, -2],
    led_user: ['LED · GPIO2', 36, -2], q_dtr: ['Auto-reset', 0, -10], shield: ['ESP-WROOM-32 module', 0, -6],
    antenna: ['2.4 GHz antenna', 0, -6], esp32: ['ESP32 SoC', 0, -6], flash: ['4 MB flash', 0, -6], xtal: ['40 MHz crystal', -10, -6]
  };

  /* ================================================================
   *  2. HELPERS
   * ================================================================ */
  var S = (B.state = {
    mode: 'board', explode: 0, explodeTarget: 0, shieldOpen: false, labels: false,
    selected: null, hover: null, dragEnabled: true, flow: null, autoRotate: false, live: false
  });

  var renderer, scene, camera, controls, root, host, tagsEl;
  var layerGroups = {};
  var parts = (B.parts = {});
  var socGroup, socTiles = {}, socGuide;
  var flows = {}, wifiRings = null;
  var raycaster = new T.Raycaster();
  var tweens = [];
  var clock = new T.Clock();
  var tags = {};
  var pickCache = null;
  var footprints = [];                 // SMD pads (copper layer me gold pad + mask opening ke liye)

  /* ---- materials: HAR BAAR NAYA material (taaki highlight ek hi part par rahe) ---- */
  function M(color, o) {
    var m = new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.6, metalness: 0, envMapIntensity: 0.55 }, o || {}));
    return m;
  }
  function gold() { return M(0xc79a2c, { metalness: 0.9, roughness: 0.34, envMapIntensity: 0.7 }); }
  function silver() { return M(0xb9bec5, { metalness: 1, roughness: 0.34, envMapIntensity: 0.8 }); }
  function plastic(c, r) { return M(c === undefined ? 0x17191c : c, { roughness: r === undefined ? 0.55 : r }); }

  function box(w, h, d, mat, x, y, z) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
    return t;
  }

  /* ---- tween (easing) ---- */
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function tween(ms, update, done) {
    var tw = { t0: performance.now(), ms: ms, update: update, done: done };
    tweens.push(tw);
    return tw;
  }
  function runTweens(now) {
    for (var i = tweens.length - 1; i >= 0; i--) {
      var tw = tweens[i];
      var k = Math.min(1, (now - tw.t0) / tw.ms);
      tw.update(ease(k));
      if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
    }
  }
  function cancelTween(tw) { var i = tweens.indexOf(tw); if (i >= 0) tweens.splice(i, 1); }

  /* ---- part registry ---- */
  function addPart(id, layer, o) {
    o = o || {};
    var g = new T.Group();
    g.userData.partId = id;
    layerGroups[layer].add(g);
    parts[id] = {
      id: id, key: o.key || id, group: g, layer: layer, draggable: o.draggable !== false,
      hl: o.hl === undefined ? 1 : o.hl, tagPos: o.tagPos || new T.Vector3(0, 3, 0), meshes: [],
      filterColor: null, dimFilter: false, layerSel: false
    };
    return g;
  }
  function finishParts() {
    Object.keys(parts).forEach(function (id) {
      var p = parts[id];
      p.home = p.group.position.clone();
      p.group.traverse(function (o) {
        if (o.isMesh) {
          o.castShadow = !o.userData.noShadow;
          o.receiveShadow = true;
          p.meshes.push(o);
          var m = o.material;
          o.userData.base = {
            e: m.emissive ? m.emissive.getHex() : 0, ei: m.emissiveIntensity === undefined ? 1 : m.emissiveIntensity,
            tr: m.transparent, op: m.opacity, dw: m.depthWrite
          };
        }
      });
    });
  }

  /* ---- appearance: hover / select / filter / dim ---- */
  function refresh(p) {
    var sel = S.selected === p.id || p.layerSel;
    var hov = S.hover === p.id;
    var dim = p.dimFilter || (S.mode === 'soc');
    for (var i = 0; i < p.meshes.length; i++) {
      var m = p.meshes[i], mt = m.material, b = m.userData.base;
      if (!mt.emissive) continue;
      var hex = b.e, ei = b.ei;
      if (p.filterColor !== null) { hex = p.filterColor; ei = 0.85; }
      if (hov) { hex = 0x3d86a8; ei = 0.6 * p.hl; }
      if (sel) { hex = 0x22d3ff; ei = 0.8 * p.hl; }
      mt.emissive.setHex(hex);
      mt.emissiveIntensity = ei;
      var tr = dim ? true : b.tr;
      if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }   // three r147: OPAQUE shader define badalta hai
      mt.opacity = dim ? (S.mode === 'soc' ? 0.1 : 0.14) : b.op;
      mt.depthWrite = dim ? false : b.dw;
    }
  }
  function refreshAll() { Object.keys(parts).forEach(function (id) { refresh(parts[id]); }); }

  /* ================================================================
   *  3. BOARD LAYERS
   * ================================================================ */
  var K = 36;                                           // px per mm for the board textures
  function PX(x) { return (x + BW / 2) * K; }
  function PZ(z) { return (z + BL / 2) * K; }

  function rrShape(w, l, r) {
    var s = new T.Shape(), x = -w / 2, y = -l / 2, P = Math.PI;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -P / 2, 0, false); s.lineTo(x + w, y + l - r);
    s.absarc(x + w - r, y + l - r, r, 0, P / 2, false); s.lineTo(x + r, y + l);
    s.absarc(x + r, y + l - r, r, P / 2, P, false); s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, P, P * 1.5, false);
    return s;
  }
  function pinXZ(p) { return [p.side === 'L' ? -HX : HX, PZ0 + p.idx * PDZ]; }
  function addPinHoles(shape, r) {
    D.pins.forEach(function (p) {
      var q = pinXZ(p), h = new T.Path();
      h.absarc(q[0], q[1], r, 0, Math.PI * 2, true);
      shape.holes.push(h);
    });
  }
  function flatGeom(withHoles) {
    var s = rrShape(BW, BL, 1.6);
    if (withHoles) addPinHoles(s, 0.55);
    var g = new T.ShapeGeometry(s, 24);
    g.rotateX(Math.PI / 2);                              // shape y -> world z
    var pos = g.attributes.position, uv = g.attributes.uv;
    for (var i = 0; i < pos.count; i++) {                // UV = board coordinates
      uv.setXY(i, (pos.getX(i) + BW / 2) / BW, 1 - (pos.getZ(i) + BL / 2) / BL);
    }
    return g;
  }

  /* ---- gold pad helper (copper texture) ---- */
  function padRect(ctx, x, z, w, h, rot) {
    ctx.save();
    ctx.translate(PX(x), PZ(z));
    if (rot) ctx.rotate(rot);
    ctx.fillRect(-w * K / 2, -h * K / 2, w * K, h * K);
    ctx.restore();
  }
  function eachFootprintPad(fn) {
    footprints.forEach(function (f) {
      f.pads.forEach(function (p) {
        var c = Math.cos(f.rot), s = Math.sin(f.rot);
        // rotation about Y: x' = x cos + z sin ; z' = -x sin + z cos
        var x = f.x + p[0] * c + p[1] * s, z = f.z - p[0] * s + p[1] * c;
        fn(x, z, (f.rot % Math.PI) ? p[3] : p[2], (f.rot % Math.PI) ? p[2] : p[3]);
      });
    });
  }
  function modulePads(fn) {                              // 38 module pads on the board: fn(x, z, w, h)
    for (var i = 0; i < 14; i++) {
      var z = -18.5 + i * 1.27;
      fn(-9.3, z, 1.9, 0.85); fn(9.3, z, 1.9, 0.85);
    }
    for (var j = 0; j < 10; j++) fn(-5.715 + j * 1.27, -0.55, 0.85, 1.6);
  }

  /* ---- illustrative trace routing (real clones differ) ---- */
  var LEFT_PADS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];          // header L0..L11 -> module left pad idx
  var RIGHT_PADS = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 7, 6: 8, 7: 9, 8: 10, 9: 11, 10: 12 };  // header R -> module right pad idx
  function drawTraces(ctx) {
    function line(pts, w) {
      ctx.lineWidth = w * K;
      ctx.beginPath();
      pts.forEach(function (p, i) { if (i) ctx.lineTo(PX(p[0]), PZ(p[1])); else ctx.moveTo(PX(p[0]), PZ(p[1])); });
      ctx.stroke();
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = '#c98a3e';
    D.pins.forEach(function (p) {
      var x = pinXZ(p)[0], z = pinXZ(p)[1], i = p.idx;
      if (p.side === 'L') {
        if (i < 12) {
          var j = LEFT_PADS[i], zt = -18.5 + j * 1.27, lane = -10.7 + i * 0.09;
          line([[x, z], [lane, z], [lane, zt], [-9.3, zt]], 0.25);
        } else if (i === 12) line([[x, z], [-10.1, z], [-10.1, 1.6], [-5.715, 1.6], [-5.715, -0.55]], 0.25);
      } else {
        if (RIGHT_PADS[i] !== undefined) {
          var jr = RIGHT_PADS[i], zr = -18.5 + jr * 1.27, lr = 10.7 - i * 0.09;
          line([[x, z], [lr, z], [lr, zr], [9.3, zr]], 0.25);
        } else if (i === 11) line([[x, z], [10.0, z], [10.0, 2.4], [4.285, 2.4], [4.285, -0.55]], 0.25);
        else if (i === 12) line([[x, z], [9.5, z], [9.5, 3.0], [3.015, 3.0], [3.015, -0.55]], 0.25);
      }
    });
    /* power: 5V (VBUS -> C_in -> AMS1117 -> VIN pin) */
    ctx.strokeStyle = '#e0a04a';
    line([[0, 21.5], [0, 17.8], [2.6, 14.6]], 0.7);
    line([[2.6, 14.6], [6.4, 14.6]], 0.7);
    line([[2.6, 17.16], [-HX, 17.16]], 0.7);
    line([[2.6, 14.6], [2.6, 17.16]], 0.7);
    /* 3V3: AMS1117 out -> C_out -> module + 3V3 pin */
    line([[6.4, 8.0], [2.6, 8.2]], 0.7);
    line([[2.6, 8.2], [2.6, 1.5], [-9.85, 1.5], [-9.85, -17.2], [-9.3, -17.2]], 0.6);
    line([[6.4, 8.0], [9.0, 8.0], [9.0, 17.16], [HX, 17.16]], 0.6);
    /* USB D+ / D- -> CP2102 ; UART0 -> module ; DTR/RTS -> transistors -> EN / IO0 */
    ctx.strokeStyle = '#c98a3e';
    line([[-0.6, 21.0], [-0.6, 17.0], [-3.6, 14.7]], 0.25);
    line([[0.6, 21.0], [0.6, 16.6], [-3.0, 14.7]], 0.25);
    line([[-3.8, 9.7], [-3.8, 2.8], [9.8, 2.8], [9.8, -5.0], [9.3, -5.0]], 0.25);
    line([[-4.4, 9.7], [-4.4, 3.3], [10.1, 3.3], [10.1, -6.3], [9.3, -6.3]], 0.25);
    line([[-6.0, 9.7], [-6.0, 7.0], [-1.6, 6.0]], 0.2);
    line([[-6.6, 9.7], [-6.6, 4.4], [-9.9, 3.4], [-9.9, -15.9]], 0.2);
    line([[1.6, 6.0], [1.6, 4.4], [3.015, 2.2]], 0.2);
    line([[-7.4, 21.2], [-7.4, 17.8], [-9.7, 17.0]], 0.25);
    line([[7.4, 21.2], [7.4, 18.6], [9.7, 3.5]], 0.2);
  }

  function copperTexture() {
    return canvasTex(Math.round(BW * K), Math.round(BL * K), function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      drawTraces(ctx);
      ctx.fillStyle = '#e3bf55';                         // gold pads
      D.pins.forEach(function (p) {
        var q = pinXZ(p);
        ctx.beginPath(); ctx.arc(PX(q[0]), PZ(q[1]), 1.05 * K, 0, Math.PI * 2); ctx.fill();
      });
      modulePads(function (x, z, pw, ph) { padRect(ctx, x, z, pw, ph, 0); });
      eachFootprintPad(function (x, z, pw, ph) { padRect(ctx, x, z, pw, ph, 0); });
    });
  }

  function silkLabel(ctx, text, x, z, align, size, rot) {
    ctx.save();
    ctx.translate(PX(x), PZ(z));
    if (rot) ctx.rotate(rot);
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(size * K) + 'px "Consolas","Menlo","DejaVu Sans Mono",monospace';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  function maskTexture() {
    return canvasTex(Math.round(BW * K), Math.round(BL * K), function (ctx, w, h) {
      ctx.fillStyle = '#0e1114'; ctx.fillRect(0, 0, w, h);
      /* subtle mask sheen */
      var g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0.03)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

      /* silkscreen */
      ctx.fillStyle = '#e9ecef'; ctx.strokeStyle = '#e9ecef';
      D.pins.forEach(function (p) {
        var q = pinXZ(p);
        if (p.side === 'L') silkLabel(ctx, p.silk, q[0] + 1.8, q[1], 'left', 1.2);
        else silkLabel(ctx, p.silk, q[0] - 1.8, q[1], 'right', 1.2);
      });
      silkLabel(ctx, 'EN', -7.4, 25.0, 'center', 1.2);
      silkLabel(ctx, 'BOOT', 7.4, 25.0, 'center', 1.2);
      silkLabel(ctx, 'ESP32 DEVKIT V1', 0, 2.0, 'center', 1.0);
      ctx.lineWidth = 0.18 * K;                          // module outline
      ctx.strokeRect(PX(-9.15), PZ(-25.95), 18.3 * K, 25.8 * K);
      ctx.font = 'bold ' + Math.round(0.9 * K) + 'px monospace'; ctx.textAlign = 'center';
      silkLabel(ctx, 'ANTENNA — KEEP CLEAR', 0, -27 + 2.2, 'center', 0.7);
      /* pin-1 style notch marks */
      ctx.lineWidth = 0.14 * K;
      [-HX, HX].forEach(function (x) { ctx.strokeRect(PX(x - 1.35), PZ(PZ0 - 1.35), 2.7 * K, 36.8 * K); });

      /* mask openings (pads) = transparent holes */
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      D.pins.forEach(function (p) { var q = pinXZ(p); ctx.beginPath(); ctx.arc(PX(q[0]), PZ(q[1]), 1.15 * K, 0, Math.PI * 2); ctx.fill(); });
      modulePads(function (x, z, pw, ph) { padRect(ctx, x, z, pw + 0.15, ph + 0.15, 0); });
      eachFootprintPad(function (x, z, pw, ph) { padRect(ctx, x, z, pw + 0.15, ph + 0.15, 0); });
      ctx.globalCompositeOperation = 'source-over';
    });
  }

  function bottomTexture() {
    return canvasTex(Math.round(BW * K), Math.round(BL * K), function (ctx, w, h) {
      ctx.fillStyle = '#0c0e10'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(190,140,70,0.20)'; ctx.lineWidth = 3;   // ground pour hatch
      for (var i = -h; i < w + h; i += 26) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke(); }
      ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1);              // viewed from below -> mirror so text reads
      ctx.fillStyle = '#e3bf55';
      D.pins.forEach(function (p) { var q = pinXZ(p); ctx.beginPath(); ctx.arc(PX(q[0]), PZ(q[1]), 1.1 * K, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#d7dadd';
      silkLabel(ctx, 'ESP32 DEVKIT V1', 0, 2, 'center', 1.2);
      silkLabel(ctx, 'BOTTOM · GND POUR', 0, 5, 'center', 0.8);
      ctx.restore();
    });
  }

  function buildLayers() {
    ['bottom', 'core', 'copper', 'mask', 'smd', 'module', 'header'].forEach(function (k) {
      var g = new T.Group(); g.userData.layerKey = k; root.add(g); layerGroups[k] = g;
    });

    /* bottom copper + mask */
    var g1 = addPart('l_bottom', 'bottom', { draggable: false, hl: 0.35 });
    var m1 = new T.Mesh(flatGeom(true), M(0xffffff, { map: bottomTexture(), roughness: 0.6, metalness: 0.1, side: T.DoubleSide, envMapIntensity: 0.3 }));
    m1.position.y = -TOP - 0.03; g1.add(m1);

    /* FR-4 core (extruded, with real holes) */
    var g2 = addPart('l_core', 'core', { draggable: false, hl: 0.45 });
    var s2 = rrShape(BW, BL, 1.6); addPinHoles(s2, 0.55);
    var ge = new T.ExtrudeGeometry(s2, { depth: PT, bevelEnabled: false, curveSegments: 24 });
    ge.rotateX(Math.PI / 2); ge.translate(0, TOP, 0);
    g2.add(new T.Mesh(ge, M(0x6f6238, { roughness: 0.85 })));

    /* top copper */
    var g3 = addPart('l_copper', 'copper', { draggable: false, hl: 1 });
    var m3 = new T.Mesh(flatGeom(true), M(0xffffff, { map: null, roughness: 0.35, metalness: 0.6, side: T.DoubleSide, transparent: true }));
    m3.position.y = TOP + 0.012; m3.userData.copper = true; g3.add(m3);

    /* solder mask + silkscreen */
    var g4 = addPart('l_mask', 'mask', { draggable: false, hl: 0.3 });
    var m4 = new T.Mesh(flatGeom(true), M(0xffffff, { map: null, roughness: 0.45, metalness: 0.05, side: T.DoubleSide, alphaTest: 0.5, envMapIntensity: 0.25 }));
    m4.position.y = TOP + 0.035; m4.userData.mask = true; g4.add(m4);
  }
  /* textures baad me banti hain (footprints pata hone ke baad) */
  function applyBoardTextures() {
    parts.l_copper.group.children[0].material.map = copperTexture();
    parts.l_copper.group.children[0].material.needsUpdate = true;
    parts.l_mask.group.children[0].material.map = maskTexture();
    parts.l_mask.group.children[0].material.needsUpdate = true;
  }

  /* ================================================================
   *  4. SMD PARTS
   * ================================================================ */
  function fp(x, z, rot, pads) { footprints.push({ x: x, z: z, rot: rot || 0, pads: pads }); }

  /* generic 0805-ish resistor / capacitor */
  function addPassive(id, key, x, z, rot, kind) {
    var g = addPart(id, 'smd', { key: key, tagPos: new T.Vector3(0, 2, 0) });
    var body = kind === 'res' ? plastic(0x111214, 0.5) : M(0xb99a6b, { roughness: 0.6 });
    g.add(box(1.5, 0.6, 1.25, body, 0, 0.35, 0));
    g.add(box(0.3, 0.7, 1.25, silver(), -0.85, 0.35, 0));
    g.add(box(0.3, 0.7, 1.25, silver(), 0.85, 0.35, 0));
    g.position.set(x, SMD_Y, z); g.rotation.y = rot || 0;
    fp(x, z, rot, [[-0.95, 0, 0.9, 1.3], [0.95, 0, 0.9, 1.3]]);
  }
  function addTantalum(id, key, x, z) {
    var g = addPart(id, 'smd', { key: key, tagPos: new T.Vector3(0, 3, 0) });
    g.add(box(3.2, 1.5, 1.6, M(0xd0a02c, { roughness: 0.55 }), 0, 0.75, 0));
    g.add(box(0.55, 1.52, 1.62, plastic(0x3a2c08, 0.6), -1.3, 0.76, 0));
    g.add(box(0.3, 0.5, 1.3, silver(), -1.75, 0.3, 0)); g.add(box(0.3, 0.5, 1.3, silver(), 1.75, 0.3, 0));
    g.position.set(x, SMD_Y, z);
    fp(x, z, 0, [[-1.6, 0, 1.2, 1.5], [1.6, 0, 1.2, 1.5]]);
  }
  function addLed(id, key, x, z, color, emissive) {
    var g = addPart(id, 'smd', { key: key, tagPos: new T.Vector3(0, 3, 0) });
    var lens = M(color, { roughness: 0.25, emissive: emissive, emissiveIntensity: 0 });
    var body = new T.Mesh(new T.BoxGeometry(2.0, 0.75, 1.25), lens); body.position.y = 0.4; g.add(body);
    g.add(box(0.35, 0.8, 1.25, silver(), -1.1, 0.4, 0)); g.add(box(0.35, 0.8, 1.25, silver(), 1.1, 0.4, 0));
    g.position.set(x, SMD_Y, z); g.rotation.y = Math.PI / 2;
    fp(x, z, Math.PI / 2, [[-1.05, 0, 0.9, 1.3], [1.05, 0, 0.9, 1.3]]);
    parts[id].led = body;
  }
  function addSot23(id, key, x, z) {
    var g = addPart(id, 'smd', { key: key });
    g.add(box(2.9, 1.0, 1.3, plastic(0x0d0e10, 0.45), 0, 0.7, 0));
    [-0.95, 0.95].forEach(function (lx) { g.add(box(0.4, 0.2, 1.0, silver(), lx, 0.2, -1.1)); });
    g.add(box(0.4, 0.2, 1.0, silver(), 0, 0.2, 1.1));
    g.position.set(x, SMD_Y, z);
    fp(x, z, 0, [[-0.95, -1.4, 0.7, 1.1], [0.95, -1.4, 0.7, 1.1], [0, 1.4, 0.7, 1.1]]);
  }

  function textTex(w, h, lines, o) {                     // chip marking (transparent bg)
    o = o || {};
    return canvasTex(w, h, function (ctx) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = o.color || '#c8ccd0';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var fs = o.fs || Math.floor(h / (lines.length + 1.4));
      ctx.font = 'bold ' + fs + 'px "DejaVu Sans Mono",monospace';
      lines.forEach(function (t, i) { ctx.fillText(t, w / 2, h * (i + 1) / (lines.length + 1)); });
      ctx.beginPath(); ctx.arc(w * 0.12, h * 0.14, w * 0.035, 0, Math.PI * 2); ctx.fill();   // pin-1 dot
    });
  }
  function qfn(g, size, lines, padsPerSide) {
    g.add(box(size, 0.85, size, plastic(0x0c0d0e, 0.42), 0, 0.5, 0));
    var pitch = size / (padsPerSide + 0.7), s0 = -(padsPerSide - 1) * pitch / 2;
    for (var i = 0; i < padsPerSide; i++) {
      var o = s0 + i * pitch;
      g.add(box(0.28, 0.12, 0.6, gold(), o, 0.09, size / 2 + 0.05));
      g.add(box(0.28, 0.12, 0.6, gold(), o, 0.09, -size / 2 - 0.05));
      g.add(box(0.6, 0.12, 0.28, gold(), size / 2 + 0.05, 0.09, o));
      g.add(box(0.6, 0.12, 0.28, gold(), -size / 2 - 0.05, 0.09, o));
    }
    var pl = new T.Mesh(new T.PlaneGeometry(size * 0.92, size * 0.92), new T.MeshBasicMaterial({ map: textTex(256, 256, lines), transparent: true }));
    pl.rotation.x = -Math.PI / 2; pl.position.y = 0.93; pl.userData.noShadow = true; g.add(pl);
  }

  function buildSmd() {
    /* ---- Micro-USB ---- */
    var gu = addPart('usb', 'smd', { tagPos: new T.Vector3(0, 4, 0) });
    gu.add(box(7.5, 2.5, 5.4, silver(), 0, 1.3, 0));
    gu.add(box(5.9, 1.1, 0.5, plastic(0x050506, 0.8), 0, 1.3, 2.85));           // dark opening
    gu.add(box(4.2, 0.35, 3.8, gold(), 0, 0.95, 0.95));                          // contact tongue
    [-3.5, 3.5].forEach(function (x) { gu.add(box(0.8, 0.9, 1.6, silver(), x, 0.5, -3.3)); });
    for (var i = -2; i <= 2; i++) gu.add(box(0.35, 0.15, 1.0, gold(), i * 0.65, 0.08, -3.2));
    gu.position.set(0, SMD_Y, 23.5);
    var upads = [[-1.3, -3.2, 0.4, 1.6], [-0.65, -3.2, 0.4, 1.6], [0, -3.2, 0.4, 1.6], [0.65, -3.2, 0.4, 1.6], [1.3, -3.2, 0.4, 1.6], [-3.5, -3.3, 1.0, 1.8], [3.5, -3.3, 1.0, 1.8]];
    fp(0, 23.5, 0, upads);

    /* ---- CP2102 (QFN-28 5x5) ---- */
    var gc = addPart('cp2102', 'smd', { tagPos: new T.Vector3(0, 3, 0) });
    qfn(gc, 5, ['CP2102', 'GM', '2S8Q24'], 7);
    gc.position.set(-5, SMD_Y, 12.2);
    var cp = []; for (var k = 0; k < 7; k++) { var o = -1.85 + k * 0.6; cp.push([o, 2.7, 0.3, 0.9], [o, -2.7, 0.3, 0.9], [2.7, o, 0.9, 0.3], [-2.7, o, 0.9, 0.3]); }
    fp(-5, 12.2, 0, cp);

    /* ---- AMS1117 (SOT-223) ---- */
    var ga = addPart('ams1117', 'smd', { tagPos: new T.Vector3(0, 4, 0) });
    ga.add(box(6.5, 1.6, 3.5, plastic(0x0d0e10, 0.45), 0, 0.95, 0));
    var tp = new T.Mesh(new T.PlaneGeometry(5.6, 2.6), new T.MeshBasicMaterial({ map: textTex(320, 150, ['AMS1117', '3.3  E2'], { fs: 44 }), transparent: true }));
    tp.rotation.x = -Math.PI / 2; tp.position.y = 1.76; tp.userData.noShadow = true; ga.add(tp);
    [-2.3, 0, 2.3].forEach(function (lx) { ga.add(box(0.75, 0.25, 1.5, silver(), lx, 0.35, -2.1)); });
    ga.add(box(3.0, 0.3, 1.8, silver(), 0, 0.4, 2.35));
    ga.position.set(6.4, SMD_Y, 11.0); ga.rotation.y = Math.PI / 2;
    fp(6.4, 11.0, Math.PI / 2, [[-2.3, -2.5, 0.95, 1.6], [0, -2.5, 0.95, 1.6], [2.3, -2.5, 0.95, 1.6], [0, 2.6, 3.2, 1.8]]);

    /* ---- tantalum caps ---- */
    addTantalum('c_in', 'c_in', 2.6, 14.6);
    addTantalum('c_out', 'c_out', 2.6, 8.2);

    /* ---- LEDs ---- */
    addLed('led_pwr', 'led_pwr', -8.6, 17.4, 0xb21818, 0xff2a2a);
    addLed('led_user', 'led_user', 8.6, 17.4, 0x1a4fb8, 0x3a7bff);
    parts.led_pwr.led.material.emissive.setHex(0xff3030); parts.led_pwr.led.material.emissiveIntensity = 0.9;

    /* ---- buttons ---- */
    [['btn_en', -7.4], ['btn_boot', 7.4]].forEach(function (b) {
      var g = addPart(b[0], 'smd', { tagPos: new T.Vector3(0, 5, 0) });
      g.add(box(6, 2.2, 6, plastic(0x2a2e34, 0.6), 0, 1.2, 0));
      [[-3, -1.9], [-3, 1.9], [3, -1.9], [3, 1.9]].forEach(function (l) { g.add(box(1.0, 0.25, 0.6, silver(), l[0] * 1.07, 0.3, l[1])); });
      var cap = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 1.5, 28), M(0x0f1113, { roughness: 0.4 })); cap.position.y = 2.9; g.add(cap);
      var ring = new T.Mesh(new T.TorusGeometry(1.85, 0.12, 8, 28), silver()); ring.rotation.x = Math.PI / 2; ring.position.y = 2.15; g.add(ring);
      g.position.set(b[1], SMD_Y, 21.2);
      parts[b[0]].cap = cap; parts[b[0]].capY = cap.position.y;
      fp(b[1], 21.2, 0, [[-3.1, -1.9, 1.2, 1.2], [-3.1, 1.9, 1.2, 1.2], [3.1, -1.9, 1.2, 1.2], [3.1, 1.9, 1.2, 1.2]]);
    });

    /* ---- transistors, resistors, caps ---- */
    addSot23('q_dtr', 'q_dtr', -1.6, 6.0);
    addSot23('q_rts', 'q_rts', 1.6, 6.0);
    addPassive('r_base1', 'r_base', -1.6, 3.6, 0, 'res');
    addPassive('r_base2', 'r_base', 1.6, 3.6, 0, 'res');
    addPassive('r_en', 'r_en', -8.0, 3.2, 0, 'res');
    addPassive('c_en', 'c_en', -5.9, 3.2, 0, 'cap');
    addPassive('r_led1', 'r_led', -8.9, 14.6, Math.PI / 2, 'res');
    addPassive('r_led2', 'r_led', 8.9, 14.6, Math.PI / 2, 'res');
    addPassive('cd1', 'c_dec', -1.3, 11.4, Math.PI / 2, 'cap');
    addPassive('cd2', 'c_dec', -1.3, 13.4, Math.PI / 2, 'cap');
    addPassive('cd3', 'c_dec', -9.0, 9.6, Math.PI / 2, 'cap');
  }

  /* ================================================================
   *  5. RF MODULE
   * ================================================================ */
  function meander() {
    return canvasTex(680, 236, function (ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#e3bf55'; ctx.lineWidth = 15; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(40, 222); ctx.lineTo(40, 175);
      var x = 40, up = true;
      for (var i = 0; i < 7; i++) {
        ctx.lineTo(x, up ? 26 : 175); x += 52; ctx.lineTo(x, up ? 26 : 175); up = !up;
      }
      ctx.lineTo(x, 175); ctx.lineTo(w - 40, 175); ctx.stroke();
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 214); ctx.lineTo(w, 214); ctx.stroke();    // ground edge
    });
  }
  function shieldTex() {
    return canvasTex(720, 760, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#d3d8dd'); g.addColorStop(0.5, '#b9bfc6'); g.addColorStop(1, '#cfd4d9');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < 1600; i++) { ctx.fillStyle = 'rgba(' + (90 + Math.random() * 60) + ',' + (95 + Math.random() * 60) + ',' + (100 + Math.random() * 60) + ',0.07)'; ctx.fillRect(Math.random() * w, Math.random() * h, 3, 1); }
      ctx.fillStyle = '#2b3036'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 58px sans-serif'; ctx.fillText('ESPRESSIF', w / 2, 170);
      ctx.font = 'bold 68px "DejaVu Sans Mono",monospace'; ctx.fillText('ESP-WROOM-32', w / 2, 290);
      ctx.font = 'bold 40px "DejaVu Sans Mono",monospace'; ctx.fillText('2.4 GHz  Wi-Fi + BT/BLE', w / 2, 370);
      var s = 14, x0 = w / 2 - 6 * s * 2, y0 = 440;                    // decorative data-matrix
      for (var r = 0; r < 12; r++) for (var c = 0; c < 12; c++) if (r === 11 || c === 0 || ((r * 7 + c * 13 + r * c) % 3 === 0 && r > 0 && c < 11)) ctx.fillRect(x0 + c * s * 2, y0 + r * s * 2 - 20, s * 1.6, s * 1.6);
    });
  }

  function buildModule() {
    var cx = MOD.x, cz = MOD.z, y0 = MOD_Y;

    /* ---- module PCB + castellated pads ---- */
    var gm = addPart('modpcb', 'module', { tagPos: new T.Vector3(0, 6, 8) });
    gm.add(box(MOD.w, MOD.t, MOD.l, plastic(0x101215, 0.5), 0, MOD.t / 2, 0));
    var tex = canvasTex(360, 510, function (ctx, w, h) {                // top face: antenna-area copper edge + pads
      ctx.fillStyle = '#101215'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d9b44a';
      for (var i = 0; i < 14; i++) { ctx.fillRect(2, 126 + i * 25.4 - 6, 22, 12); ctx.fillRect(w - 24, 126 + i * 25.4 - 6, 22, 12); }
      for (var j = 0; j < 10; j++) ctx.fillRect(w / 2 - 114 + j * 25.4 - 6, h - 24, 12, 22);
    });
    var top = new T.Mesh(new T.PlaneGeometry(MOD.w, MOD.l), new T.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.2 }));
    top.rotation.x = -Math.PI / 2; top.position.y = MOD.t + 0.005; gm.add(top);
    for (var a = 0; a < 14; a++) {
      var zz = -MOD.l / 2 + 7.25 + a * 1.27 - 0.0;                       // -12.75 + 7.25 = -5.5 -> matches board pad z (-18.5 + a*1.27) after +MOD.z
      gm.add(box(0.7, 0.8, 0.85, gold(), -MOD.w / 2 + 0.1, 0.4, zz));
      gm.add(box(0.7, 0.8, 0.85, gold(), MOD.w / 2 - 0.1, 0.4, zz));
    }
    for (var b = 0; b < 10; b++) gm.add(box(0.85, 0.8, 0.7, gold(), -5.715 + b * 1.27, 0.4, MOD.l / 2 - 0.1));
    gm.position.set(cx, y0, cz);

    /* ---- antenna ---- */
    var ga = addPart('antenna', 'module', { tagPos: new T.Vector3(0, 3, 0) });
    var an = new T.Mesh(new T.PlaneGeometry(17, 5.9), new T.MeshStandardMaterial({ map: meander(), transparent: true, roughness: 0.3, metalness: 0.7 }));
    an.rotation.x = -Math.PI / 2; an.position.y = 0.02; ga.add(an);
    ga.position.set(cx, y0 + MOD.t, cz - MOD.l / 2 + 3.1);

    /* ---- metal shield can (hollow) ---- */
    var gs = addPart('shield', 'module', { tagPos: new T.Vector3(0, 3, 0) });
    var sw = 17.8, sl = 19.1, sh = 2.3, sm = silver;
    var topM = new T.Mesh(new T.BoxGeometry(sw, 0.18, sl), [sm(), sm(), M(0xffffff, { map: shieldTex(), metalness: 0.9, roughness: 0.35 }), sm(), sm(), sm()]);
    topM.position.y = sh; gs.add(topM);
    gs.add(box(sw, sh, 0.18, sm(), 0, sh / 2, -sl / 2 + 0.09)); gs.add(box(sw, sh, 0.18, sm(), 0, sh / 2, sl / 2 - 0.09));
    gs.add(box(0.18, sh, sl, sm(), -sw / 2 + 0.09, sh / 2, 0)); gs.add(box(0.18, sh, sl, sm(), sw / 2 - 0.09, sh / 2, 0));
    gs.position.set(cx, y0 + MOD.t, cz + 3.1 - 0.1);

    /* ---- ESP32 SoC chip (QFN-48) ---- */
    var ge = addPart('esp32', 'module', { tagPos: new T.Vector3(0, 3, 0) });
    qfn(ge, 5, ['ESP32', 'D0WD-V3', 'XXXXXXX'], 12);
    ge.position.set(0, y0 + MOD.t, -10.4);

    /* ---- SPI flash (SOIC-8) ---- */
    var gf = addPart('flash', 'module', { tagPos: new T.Vector3(0, 3, 0) });
    gf.add(box(5.3, 1.5, 5.2, plastic(0x0e0f11, 0.45), 0, 0.85, 0));
    [-1.9, -0.63, 0.63, 1.9].forEach(function (lz) { gf.add(box(1.0, 0.2, 0.5, silver(), -3.0, 0.2, lz)); gf.add(box(1.0, 0.2, 0.5, silver(), 3.0, 0.2, lz)); });
    var ft = new T.Mesh(new T.PlaneGeometry(4.6, 4.2), new T.MeshBasicMaterial({ map: textTex(240, 220, ['25Q32', 'JVSIQ', '2315'], { fs: 40 }), transparent: true }));
    ft.rotation.x = -Math.PI / 2; ft.position.y = 1.61; ft.userData.noShadow = true; gf.add(ft);
    gf.position.set(0, y0 + MOD.t, -3.9);

    /* ---- 40 MHz crystal ---- */
    var gx = addPart('xtal', 'module', { tagPos: new T.Vector3(0, 3, 0) });
    gx.add(box(3.2, 0.7, 2.5, silver(), 0, 0.5, 0));
    [[-1.4, -1.05], [1.4, -1.05], [-1.4, 1.05], [1.4, 1.05]].forEach(function (p) { gx.add(box(0.7, 0.15, 0.6, gold(), p[0], 0.08, p[1])); });
    gx.position.set(-6.0, y0 + MOD.t, -10.4);

    /* ---- RF matching network + decoupling caps (module inside) ---- */
    [-2.2, -0.7, 0.8, 2.3].forEach(function (x, i) {
      var g = addPart('rfm' + i, 'module', { key: 'rfmatch' });
      g.add(box(1.0, 0.4, 0.55, M(i % 2 ? 0x2a2a2e : 0xb99a6b, { roughness: 0.55 }), 0, 0.25, 0));
      g.add(box(0.2, 0.45, 0.55, silver(), -0.5, 0.25, 0)); g.add(box(0.2, 0.45, 0.55, silver(), 0.5, 0.25, 0));
      g.position.set(x, y0 + MOD.t, -17.2);
    });
    [[-3.6, -8.0], [3.6, -8.0], [-3.6, -12.8], [3.6, -12.8], [-6.2, -6.2], [6.2, -6.2], [6.2, -11.5]].forEach(function (p, i) {
      var g = addPart('mc' + i, 'module', { key: 'c_dec' });
      g.add(box(1.0, 0.4, 0.55, M(0xb99a6b, { roughness: 0.6 }), 0, 0.25, 0));
      g.add(box(0.2, 0.45, 0.55, silver(), -0.5, 0.25, 0)); g.add(box(0.2, 0.45, 0.55, silver(), 0.5, 0.25, 0));
      g.position.set(p[0], y0 + MOD.t, p[1]);
    });
  }

  /* ================================================================
   *  6. HEADER PINS
   * ================================================================ */
  function buildHeaders() {
    var tip = new T.CylinderGeometry(0.2, 0.45, 0.7, 4); tip.rotateY(Math.PI / 4);
    D.pins.forEach(function (p) {
      var q = pinXZ(p);
      var g = addPart(p.id, 'header', { key: p.id, tagPos: new T.Vector3(0, 10, 0) });
      g.add(box(2.54, 2.5, 2.54, plastic(0x141618, 0.5), 0, TOP + 1.25 + 0.05, 0));
      var pin = box(0.64, 10.8, 0.64, gold(), 0, TOP - 3 + 5.4, 0); g.add(pin);       // from y=-2.2 to 8.6
      var t = new T.Mesh(tip, gold()); t.position.y = 8.6 + 0.35; g.add(t);
      g.position.set(q[0], 0, q[1]);
      parts[p.id].pin = pin;
    });
  }

  /* ================================================================
   *  7. SoC FLOORPLAN
   * ================================================================ */
  var CELL = 4;
  function tileTexture(t, color) {
    var w = t.w * 96, h = t.h * 96;
    return canvasTex(w, h, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, shade(color, 1.15)); g.addColorStop(1, shade(color, 0.8));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(3, 3, w - 6, h - 6);
      var lines = t.label.split('\n'), maxLen = 1;
      lines.forEach(function (l) { maxLen = Math.max(maxLen, l.length); });
      var fs = Math.min(h / (lines.length + 1.0), (w - 14) / (maxLen * 0.7), 44);
      ctx.font = 'bold ' + Math.floor(fs) + 'px system-ui,"Segoe UI",Roboto,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 5;
      ctx.fillStyle = '#fff';
      lines.forEach(function (l, i) { ctx.fillText(l, w / 2, h * (i + 1) / (lines.length + 1)); });
    });
  }
  function shade(hex, f) {
    var c = new T.Color(hex);
    c.r = Math.min(1, c.r * f); c.g = Math.min(1, c.g * f); c.b = Math.min(1, c.b * f);
    return '#' + c.getHexString();
  }

  function buildSoc() {
    socGroup = new T.Group();
    socGroup.position.set(0, 30, -6);
    socGroup.visible = false;
    scene.add(socGroup);
    var W = 14 * CELL, H = 15 * CELL;

    /* base plate ("die") */
    var plate = new T.Mesh(new T.BoxGeometry(W + 3, 0.8, H + 3), M(0x0b1626, { roughness: 0.5, metalness: 0.3 }));
    plate.position.y = -0.4; plate.userData.noPick = true; socGroup.add(plate);
    var gridT = canvasTex(1024, 1100, function (ctx, w, h) {
      ctx.fillStyle = '#0b1626'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(80,140,200,0.18)'; ctx.lineWidth = 1;
      for (var x = 0; x <= w; x += w / 14) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (var y = 0; y <= h; y += h / 15) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    });
    var plateTop = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: gridT }));
    plateTop.rotation.x = -Math.PI / 2; plateTop.position.y = 0.02; plateTop.userData.noPick = true; socGroup.add(plateTop);

    D.soc.forEach(function (t) {
      var color = D.socGroups[t.group].color;
      var sw = t.w * CELL - 0.6, sd = t.h * CELL - 0.6, sh = t.h3;
      var side = M(shade(color, 0.55), { roughness: 0.5, metalness: 0.1 });
      var topMat = M(0x9c9c9c, { map: tileTexture(t, color), roughness: 0.6, metalness: 0, envMapIntensity: 0.2 });
      var mesh = new T.Mesh(new T.BoxGeometry(sw, sh, sd), [side, side.clone(), topMat, side.clone(), side.clone(), side.clone()]);
      mesh.position.set(-W / 2 + (t.c + t.w / 2) * CELL, sh / 2, -H / 2 + (t.r + t.h / 2) * CELL);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData.socId = t.id; mesh.userData.baseY = sh / 2;
      socGroup.add(mesh);
      socTiles[t.id] = { id: t.id, mesh: mesh, y: sh / 2, lift: 0, sel: false, hov: false, color: new T.Color(color).getHex() };
    });

    /* guide lines chip -> floorplan (zoom-in effect) */
    var pts = [], cy = MOD_Y + MOD.t + 0.9, c = [[-2.5, -7.9], [2.5, -7.9], [2.5, -12.9], [-2.5, -12.9]];
    var fc = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]];
    var order = [[0, 0], [1, 1], [2, 2], [3, 3]];
    order.forEach(function (o) {
      pts.push(new T.Vector3(c[o[0]][0], cy, c[o[0]][1]));
      pts.push(new T.Vector3(fc[o[1]][0], 30, fc[o[1]][1] - 6));
    });
    socGuide = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x38e1ff, transparent: true, opacity: 0.35 }));
    socGuide.visible = false; scene.add(socGuide);
  }

  /* ================================================================
   *  8. FLOWS (power / usb / wifi)
   * ================================================================ */
  var FLOW_DEF = {
    power: {
      color: 0xff5d5d, speed: 14,
      paths: [
        [[0, 3, 22], [0, 3, 17.8], [2.6, 3, 14.6], [6.4, 3, 11], [6.4, 3, 8], [2.6, 3, 8.2], [2.6, 3, 1.5], [-9.85, 3, 1.5], [-9.85, 3, -17.2]],
        [[2.6, 3, 14.6], [2.6, 3, 17.16], [-HX, 3, 17.16]],
        [[6.4, 3, 8], [9.0, 3, 8], [9.0, 3, 17.16], [HX, 3, 17.16]]
      ]
    },
    usb: {
      color: 0x38e1ff, speed: 16,
      paths: [
        [[0, 3, 22], [0, 3, 17], [-5, 3, 14.5], [-5, 3, 12.2]],
        [[-5, 3, 12.2], [-5, 3, 2.8], [9.8, 3, 2.8], [9.8, 3, -5.0]],
        [[-5.5, 3, 12.2], [-6.6, 3, 4.4], [-9.9, 3, 3.4], [-9.9, 3, -15.9]],
        [[-5.5, 3, 9.7], [-1.6, 3, 6.0], [3.0, 3, 2.2]]
      ]
    }
  };
  function pathLen(pts) {
    var L = 0; for (var i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]); return L;
  }
  function buildFlows() {
    var sph = new T.SphereGeometry(0.7, 12, 10);
    Object.keys(FLOW_DEF).forEach(function (name) {
      var def = FLOW_DEF[name], grp = new T.Group(), mat = new T.MeshBasicMaterial({ color: def.color });
      grp.visible = false; scene.add(grp);
      var list = def.paths.map(function (p) {
        var pts = p.map(function (v) { return new T.Vector3(v[0], v[1], v[2]); });
        var geo = new T.BufferGeometry().setFromPoints(pts);
        grp.add(new T.Line(geo, new T.LineBasicMaterial({ color: def.color, transparent: true, opacity: 0.55 })));
        var len = pathLen(pts), n = Math.max(3, Math.round(len / 4)), spheres = [];
        for (var i = 0; i < n; i++) { var s = new T.Mesh(sph, mat); s.userData.noPick = true; grp.add(s); spheres.push(s); }
        return { pts: pts, len: len, spheres: spheres };
      });
      flows[name] = { group: grp, list: list, speed: def.speed, t: 0 };
    });

    /* Wi-Fi rings at the antenna */
    wifiRings = new T.Group();
    wifiRings.position.set(0, MOD_Y + MOD.t + 1.2, MOD.z - MOD.l / 2 + 3.1);
    for (var i = 0; i < 4; i++) {
      var r = new T.Mesh(new T.RingGeometry(0.96, 1, 72), new T.MeshBasicMaterial({ color: 0x4de3a0, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }));
      r.rotation.x = -Math.PI / 2; wifiRings.add(r);
    }
    wifiRings.visible = false; scene.add(wifiRings);
  }
  function updateFlows(dt) {
    var f = S.flow && flows[S.flow];
    if (f) {
      f.t += dt * f.speed;
      f.list.forEach(function (p) {
        var n = p.spheres.length, spacing = p.len / n;
        for (var i = 0; i < n; i++) {
          var d = (f.t + i * spacing) % p.len, acc = 0;
          for (var k = 1; k < p.pts.length; k++) {
            var seg = p.pts[k].distanceTo(p.pts[k - 1]);
            if (d <= acc + seg) { p.spheres[i].position.lerpVectors(p.pts[k - 1], p.pts[k], (d - acc) / seg); break; }
            acc += seg;
          }
        }
      });
    }
    if (wifiRings && wifiRings.visible) {
      var t = performance.now() / 1000;
      wifiRings.children.forEach(function (r, i) {
        var k = (t * 0.35 + i / 4) % 1;
        r.scale.setScalar(2 + k * 34); r.material.opacity = 0.85 * (1 - k);
      });
    }
  }

  /* ================================================================
   *  9. INTERACTION
   * ================================================================ */
  var pointer = new T.Vector2();
  function setRay(e) {
    var r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }
  function visibleDeep(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

  function pickList() {
    if (pickCache && pickCache.mode === S.mode) return pickCache.list;
    var list = [];
    if (S.mode === 'soc') Object.keys(socTiles).forEach(function (k) { list.push(socTiles[k].mesh); });
    else Object.keys(parts).forEach(function (id) { parts[id].meshes.forEach(function (m) { if (!m.userData.noPick) list.push(m); }); });
    pickCache = { mode: S.mode, list: list };
    return list;
  }
  function pick(e) {
    setRay(e);
    var hits = raycaster.intersectObjects(pickList(), false);
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i];
      if (!visibleDeep(h.object)) continue;
      var o = h.object;
      while (o && !o.userData.partId && !o.userData.socId) o = o.parent;
      if (!o) continue;
      return { id: o.userData.partId || o.userData.socId, soc: !!o.userData.socId, point: h.point, obj: h.object };
    }
    return null;
  }

  var down = null, drag = null;
  var dragPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), ipt = new T.Vector3();

  function onDown(e) {
    if (e.button !== 0) return;
    var hit = pick(e);
    down = { x: e.clientX, y: e.clientY, hit: hit, t: performance.now(), cand: null };
    if (hit && !hit.soc && S.dragEnabled && S.mode === 'board' && parts[hit.id].draggable) {
      down.cand = parts[hit.id];
      controls.enabled = false;                          // orbit tab tak band jab tak drag/click decide ho
    }
  }
  function startDrag(p, point) {
    drag = { part: p, start: p.group.position.clone(), y: p.group.position.y, lastY: 0, moved: false };
    dragPlane.constant = -point.y;
    raycaster.ray.intersectPlane(dragPlane, ipt);
    drag.pt0 = ipt.clone();
    tween(160, (function (y0) { return function (k) { if (drag) { drag.y = y0 + 3 * k; p.group.position.y = drag.y; } }; })(p.group.position.y));
    renderer.domElement.style.cursor = 'grabbing';
    if (B.onDrag) B.onDrag(p.id, true);
  }
  function onMove(e) {
    if (down && down.cand && !drag) {
      var dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (dx * dx + dy * dy > 36) startDrag(down.cand, down.hit.point);
    }
    if (drag) {
      setRay(e);
      if (raycaster.ray.intersectPlane(dragPlane, ipt)) {
        drag.part.group.position.x = drag.start.x + (ipt.x - drag.pt0.x);
        drag.part.group.position.z = drag.start.z + (ipt.z - drag.pt0.z);
      }
      if (e.shiftKey) { drag.y += (drag.lastY - e.clientY) * 0.15; drag.part.group.position.y = drag.y; }
      drag.lastY = e.clientY; drag.moved = true;
      return;
    }
    if (e.buttons) return;                               // orbiting
    if (e.target !== renderer.domElement) {              // pointer dock / panel ke upar hai: hover band
      if (S.hover) { var o = S.hover; S.hover = null; if (parts[o]) refresh(parts[o]); if (socTiles[o]) socTiles[o].hov = false; if (B.onHover) B.onHover(null, 0, 0); }
      return;
    }
    hoverAt(e);
  }
  var hoverBusy = false;
  function hoverAt(e) {
    if (hoverBusy) return; hoverBusy = true;
    requestAnimationFrame(function () {
      hoverBusy = false;
      var h = pick(e), id = h ? h.id : null;
      if (id !== (S.hover || null)) {
        var old = S.hover; S.hover = id;
        if (old && parts[old]) refresh(parts[old]);
        if (id && parts[id]) refresh(parts[id]);
        if (old && socTiles[old]) socTiles[old].hov = false;
        if (id && socTiles[id]) socTiles[id].hov = true;
        renderer.domElement.style.cursor = id ? 'pointer' : '';
      }
      if (B.onHover) B.onHover(id, e.clientX, e.clientY);
    });
  }
  function onUp(e) {
    if (e.button !== 0 && e.button !== undefined) return;
    var wasDrag = drag;
    if (drag) {
      var p = drag.part, g = p.group;
      var dh = Math.hypot(g.position.x - p.home.x, g.position.z - p.home.z);
      if (dh < 1.4) returnHome(p);                       // chhodte waqt apni jagah ke paas = snap
      renderer.domElement.style.cursor = '';
      if (B.onDrag) B.onDrag(p.id, false);
      drag = null;
    } else if (down) {
      var dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (dx * dx + dy * dy < 36 && performance.now() - down.t < 600) {
        var hit = down.hit;
        if (hit) { if (hit.soc) B.selectSoc(hit.id, true); else B.select(hit.id, true); }
        else if (B.onSelect) { B.select(null, true); }
      }
    }
    controls.enabled = true;
    down = null;
    if (wasDrag) hoverAt(e);
  }
  function onDbl(e) {
    var h = pick(e);
    if (h && !h.soc) {
      var p = parts[h.id];
      if (p && p.draggable && (Math.abs(p.group.position.x - p.home.x) + Math.abs(p.group.position.y - p.home.y) + Math.abs(p.group.position.z - p.home.z)) > 0.2) returnHome(p);
      else B.focusPart(h.id);
    }
  }

  function returnHome(p) {
    var from = p.group.position.clone();
    tween(380, function (k) { p.group.position.lerpVectors(from, p.home, k); });
    if (p.id === 'shield') S.shieldOpen = false;
  }

  /* ---- camera ---- */
  var camTween = null;
  function flyTo(pos, target, ms) {
    if (camTween) cancelTween(camTween);
    var p0 = camera.position.clone(), t0 = controls.target.clone();
    camTween = tween(ms || 900, function (k) {
      camera.position.lerpVectors(p0, pos, k);
      controls.target.lerpVectors(t0, target, k);
    }, function () { camTween = null; });
  }
  var VIEWS = {
    overview: [[0, 88, 76], [0, 0, 9]], top: [[0, 112, 0.5], [0, 0, -1]], front: [[0, 24, 98], [0, 4, 0]],
    iso: [[84, 74, 84], [0, 8, -2]], bottom: [[0, -105, 0.5], [0, 0, -1]], back: [[0, 30, -98], [0, 4, -6]],
    soc: [[0, 148, 74], [0, 26, -3]], pins: [[0, 62, 64], [0, 3, 2]]
  };

  /* ---- labels (HTML tags following 3D points) ---- */
  function tagKeyIds() {
    var ids = ['usb', 'cp2102', 'ams1117', 'btn_en', 'btn_boot', 'led_pwr', 'led_user', 'q_dtr'];
    if (S.shieldOpen) ids.push('esp32', 'flash', 'xtal'); else ids.push('shield');
    ids.push('antenna');
    return ids;
  }
  function refreshLabels() {
    Object.keys(tags).forEach(function (k) { if (tags[k].kind === 'label') { tags[k].el.remove(); delete tags[k]; } });
    if (!S.labels || S.mode !== 'board') return;
    tagKeyIds().forEach(function (id) {
      var L = LABELS[id]; if (!L || !parts[id]) return;
      B.setTag('lbl_' + id, L[0], id, { dx: L[1], dy: L[2], kind: 'label' });
    });
  }
  B.setTag = function (key, text, partId, o) {
    o = o || {};
    if (text === null || text === undefined) { if (tags[key]) { tags[key].el.remove(); delete tags[key]; } return; }
    var t = tags[key];
    if (!t) {
      var el = document.createElement('div'); el.className = 'tag' + (o.cls ? ' ' + o.cls : '');
      tagsEl.appendChild(el);
      t = tags[key] = { el: el, part: partId, dx: o.dx || 0, dy: o.dy || 0, kind: o.kind || 'info' };
    }
    t.part = partId; if (o.dx !== undefined) t.dx = o.dx; if (o.dy !== undefined) t.dy = o.dy;
    if (t.el.textContent !== text) t.el.textContent = text;
  };
  var _v = new T.Vector3();
  function updateTags() {
    var r = renderer.domElement.getBoundingClientRect();
    Object.keys(tags).forEach(function (k) {
      var t = tags[k], p = parts[t.part];
      if (!p) { t.el.style.display = 'none'; return; }
      _v.copy(p.tagPos); p.group.localToWorld(_v); _v.project(camera);
      if (_v.z > 1 || _v.z < -1) { t.el.style.display = 'none'; return; }
      var x = (_v.x * 0.5 + 0.5) * r.width + t.dx, y = (-_v.y * 0.5 + 0.5) * r.height + t.dy;
      t.el.style.display = '';
      t.el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)';
    });
  }

  /* ================================================================
   *  10. PUBLIC API
   * ================================================================ */
  B.init = function (hostEl, tagsLayer) {
    host = hostEl; tagsEl = tagsLayer;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'none';

    scene = new T.Scene();
    camera = new T.PerspectiveCamera(34, 1, 1, 1500);
    camera.position.set.apply(camera.position, VIEWS.overview[0]);

    controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.09;
    controls.screenSpacePanning = true;
    controls.minDistance = 14; controls.maxDistance = 260;
    controls.target.set.apply(controls.target, VIEWS.overview[1]);
    controls.autoRotateSpeed = 1.4;

    /* lights + environment (offline RoomEnvironment) */
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    var key = new T.DirectionalLight(0xffffff, 1.7);
    key.position.set(34, 90, 46); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    var sc = key.shadow.camera; sc.left = -62; sc.right = 62; sc.top = 62; sc.bottom = -62; sc.near = 10; sc.far = 260;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04;
    scene.add(key); B.keyLight = key;
    var fill = new T.DirectionalLight(0x9bbcff, 0.7); fill.position.set(-50, 30, -30); scene.add(fill);

    /* stage floor */
    var ground = new T.Mesh(new T.PlaneGeometry(600, 600), new T.ShadowMaterial({ opacity: 0.5 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -7; ground.receiveShadow = true; scene.add(ground);

    root = new T.Group(); scene.add(root);
    buildLayers(); buildSmd(); buildModule(); buildHeaders();
    applyBoardTextures();
    finishParts();
    buildSoc(); buildFlows();
    refreshAll();

    var el = renderer.domElement;
    el.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('dblclick', onDbl);
    el.addEventListener('pointerleave', function () { if (S.hover && !drag) { var o = S.hover; S.hover = null; if (parts[o]) refresh(parts[o]); if (socTiles[o]) socTiles[o].hov = false; if (B.onHover) B.onHover(null, 0, 0); } });

    function resize() {
      var w = host.clientWidth || 800, h = host.clientHeight || 600;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);
    resize();
    renderer.setAnimationLoop(loop);
    B.debug = { scene: scene, camera: camera, renderer: renderer };   // console / test ke liye
  };

  var lastT = 0;
  function loop(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    runTweens(performance.now());

    /* explode */
    if (Math.abs(S.explode - S.explodeTarget) > 0.0005) {
      S.explode += (S.explodeTarget - S.explode) * (1 - Math.exp(-dt * 7));
      if (Math.abs(S.explode - S.explodeTarget) < 0.0008) S.explode = S.explodeTarget;
      applyExplode();
    }

    /* selected pulse */
    var sp = S.selected && parts[S.selected];
    if (sp) {
      var pulse = (0.65 + 0.3 * Math.sin(now / 220)) * sp.hl;
      for (var i = 0; i < sp.meshes.length; i++) if (sp.meshes[i].material.emissive) sp.meshes[i].material.emissiveIntensity = pulse;
    }
    /* soc tiles */
    Object.keys(socTiles).forEach(function (k) {
      var t = socTiles[k], target = (t.sel ? 2.2 : (t.hov ? 0.9 : 0));
      t.lift += (target - t.lift) * (1 - Math.exp(-dt * 12));
      t.mesh.position.y = t.y + t.lift;
      var em = t.sel ? 0.55 : (t.hov ? 0.35 : 0);
      t.mesh.material.forEach(function (m) { m.emissive.setHex(em ? t.color : 0); m.emissiveIntensity = em; });
    });

    updateFlows(dt);
    controls.autoRotate = S.autoRotate && S.mode === 'board';
    controls.update();
    renderer.render(scene, camera);
    updateTags();
  }

  function applyExplode() {
    Object.keys(layerGroups).forEach(function (k) { layerGroups[k].position.y = (EXPLODE[k] || 0) * S.explode; });
    var f = (B.onExplode); if (f) f(S.explode);
  }

  /* ---- selection ---- */
  B.select = function (id, fromUser) {
    var old = S.selected;
    S.selected = id;
    Object.keys(parts).forEach(function (k) { parts[k].layerSel = false; });
    if (id && /^l_(smd|header)$/.test(id)) {              // whole-layer highlight (no single mesh)
      var lay = id === 'l_smd' ? 'smd' : 'header';
      Object.keys(parts).forEach(function (k) { if (parts[k].layer === lay) parts[k].layerSel = true; });
    } else if (id === 'l_mask' || id === 'l_copper') { /* planes: normal selection */ }
    if (old && parts[old]) refresh(parts[old]);
    refreshAll();
    if (B.onSelect) B.onSelect(id, !!fromUser);
  };
  B.selectSoc = function (id, fromUser) {
    Object.keys(socTiles).forEach(function (k) { socTiles[k].sel = (k === id); });
    B.socSelected = id;
    if (B.onSocSelect) B.onSocSelect(id, !!fromUser);
  };

  B.focusPart = function (id) {
    var p = parts[id]; if (!p) return;
    if (p.id.indexOf('l_') === 0 || p.layerSel) { return; }
    var bb = new T.Box3().setFromObject(p.group), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
    var v = camera.position.clone().sub(controls.target), az = Math.atan2(v.x, v.z), el = 0.95;
    var dist = Math.max(42, Math.min(120, sz.length() * 2.1 + 26));   // jitna bada part, utna door se (context dikhe)
    var pos = new T.Vector3(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
    flyTo(pos, c, 800);
  };
  B.focusSoc = function (id) {
    var t = socTiles[id]; if (!t) return;
    var c = t.mesh.getWorldPosition(new T.Vector3());
    flyTo(new T.Vector3(c.x * 0.4, c.y + 84, c.z + 54), new T.Vector3(c.x * 0.6, c.y - 2, c.z), 800);
  };
  B.view = function (name, ms) {
    var v = VIEWS[name] || VIEWS.overview;
    flyTo(new T.Vector3(v[0][0], v[0][1], v[0][2]), new T.Vector3(v[1][0], v[1][1], v[1][2]), ms || 900);
  };

  /* ---- toggles ---- */
  B.setExplode = function (v) { S.explodeTarget = Math.max(0, Math.min(1, v)); };
  B.setShield = function (open) {
    S.shieldOpen = !!open;
    var p = parts.shield, g = p.group, from = g.position.clone();
    var to = new T.Vector3(p.home.x, p.home.y + (open ? 27 : 0), p.home.z);
    tween(700, function (k) { g.position.lerpVectors(from, to, k); }, refreshLabels);
  };
  B.setLabels = function (on) { S.labels = !!on; refreshLabels(); };
  B.setDrag = function (on) { S.dragEnabled = !!on; };
  B.setAutoRotate = function (on) { S.autoRotate = !!on; };
  B.setShadows = function (on) { renderer.shadowMap.enabled = !!on; B.keyLight.castShadow = !!on; scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; }); };
  B.resetParts = function () {
    Object.keys(parts).forEach(function (id) {
      var p = parts[id], d = p.group.position.distanceTo(p.home);
      if (d > 0.01) returnHome(p);
    });
    S.shieldOpen = false; refreshLabels();
  };
  B.movedCount = function () {
    var n = 0; Object.keys(parts).forEach(function (id) { var p = parts[id]; if (p.group.position.distanceTo(p.home) > 0.3) n++; }); return n;
  };

  B.setFlow = function (name) {
    S.flow = name && flows[name] ? name : null;
    Object.keys(flows).forEach(function (k) { flows[k].group.visible = (k === S.flow); });
    if (wifiRings) wifiRings.visible = (name === 'wifi') && S.mode === 'board';
    if (S.flow) { B.setExplode(0); }
  };

  /* Wi-Fi rings stay on while "live"  */
  B.setWifiRings = function (on) { if (wifiRings) wifiRings.visible = !!on && S.mode === 'board'; };

  B.setMode = function (mode) {
    if (mode === S.mode) return;
    S.mode = mode; pickCache = null;
    var soc = mode === 'soc';
    if (soc) {
      B.setFlow(null); B.setExplode(0); B.setWifiRings(false);
      S.shieldOpen = true;                              // chip dikhe: shield ko hata do
      parts.shield.group.position.set(parts.shield.home.x, parts.shield.home.y + 27, parts.shield.home.z);
      parts.shield.group.visible = false;
      socGroup.visible = true; socGuide.visible = true;
      var t0 = performance.now(); socGroup.scale.setScalar(0.2);
      tween(900, function (k) { socGroup.scale.setScalar(0.2 + 0.8 * k); });
      B.view('soc', 1100);
    } else {
      socGroup.visible = false; socGuide.visible = false;
      parts.shield.group.visible = true;
      Object.keys(socTiles).forEach(function (k) { socTiles[k].sel = false; });
      B.view('overview', 900);
    }
    refreshAll(); refreshLabels();
  };

  /* Pinout filter: pred(pin) -> true = highlight, colour = hex */
  B.setPinFilter = function (pred, colorHex) {
    D.pins.forEach(function (pin) {
      var p = parts[pin.id];
      if (!pred) { p.filterColor = null; p.dimFilter = false; }
      else if (pred(pin)) { p.filterColor = colorHex; p.dimFilter = false; }
      else { p.filterColor = null; p.dimFilter = true; }
      refresh(p);
      if (pred && pred(pin)) B.setTag('pf_' + pin.id, pin.silk, pin.id, { dy: -4, cls: 'pin', kind: 'pinfilter' });
      else B.setTag('pf_' + pin.id, null);
    });
  };

  /* LIVE data -> 3D reactions */
  B.setLive = function (d) {
    S.live = !!d;
    if (!d) { setLed(false); B.setTag('adc', null); B.setTag('chipinfo', null); pressBoot(false); return; }
    setLed(!!d.led);
    pressBoot(!!d.boot);
  };
  function setLed(on) {
    var p = parts.led_user, m = p.led.material;
    m.emissive.setHex(0x3a7bff); m.emissiveIntensity = on ? 3.2 : 0;
    p.meshes.forEach(function (mm) { if (mm === p.led) mm.userData.base.e = 0x3a7bff, mm.userData.base.ei = on ? 3.2 : 0; });
    refresh(p);
  }
  function pressBoot(on) {
    var p = parts.btn_boot; if (!p.cap) return;
    p.cap.position.y = p.capY - (on ? 0.6 : 0);
    p.cap.material.emissive.setHex(on ? 0x38ff9a : 0x000000);
    p.cap.material.emissiveIntensity = on ? 1.2 : 0;
    p.cap.userData.base.e = on ? 0x38ff9a : 0; p.cap.userData.base.ei = on ? 1.2 : 0;
  }

  /* part ka screen position (px) - testing / future tooltips ke liye */
  B.screenPos = function (id) {
    var p = parts[id], v = new T.Vector3(); if (!p) return null;
    p.group.getWorldPosition(v); v.y += 1; v.project(camera);
    var r = renderer.domElement.getBoundingClientRect();
    return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height };
  };
  B.partIds = function () { return Object.keys(parts); };
  B.isMoved = function (id) { var p = parts[id]; return p && p.group.position.distanceTo(p.home) > 0.3; };
  B.screenshot = function () { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); };
})();
