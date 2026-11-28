/* Orbit Command — visual effects: nebula background, drawn planets, solar-system map, particles, juice.
 * No libraries; works offline. Exposes window.FX.
 */
(function () {
  "use strict";
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FX = { reduced: reduced };

  // ---------- 1. Background: WebGL nebula + parallax stars (2D canvas fallback) ----------
  var warp = 0, par = { x: 0, y: 0 }, parTarget = { x: 0, y: 0 };
  FX.warp = function () { warp = 1; };
  addEventListener("pointermove", function (e) { parTarget.x = (e.clientX / innerWidth - .5) * 2; parTarget.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; parTarget.x = Math.max(-1, Math.min(1, e.gamma / 30)); parTarget.y = Math.max(-1, Math.min(1, (e.beta - 40) / 30)); }, { passive: true });

  var FRAG = [
    "precision mediump float;",
    "uniform vec2 r; uniform float t; uniform float w; uniform vec2 p;",
    "float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}",
    "float fbm(vec2 q){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
    "float stars(vec2 uv,float sc,float sp){vec2 g=uv*sc;g.y+=t*sp*(1.+w*25.);vec2 id=floor(g),f=fract(g)-.5;float rnd=h(id);if(rnd<.9)return 0.;",
    " vec2 o=vec2(h(id+3.1)-.5,h(id+7.3)-.5)*.6;vec2 d=(f-o)*vec2(1.,1./(1.+w*10.));float s=smoothstep(.07,0.,length(d));",
    " return s*(.55+.45*sin(t*1.7+rnd*60.));}",
    "void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 q=uv+p*.04;",
    " float f=fbm(q*1.5+vec2(t*.012,t*.007));float g=fbm(q*2.6+f*1.8-vec2(t*.009,0.));",
    " vec3 col=vec3(.022,.035,.11);",
    " col+=vec3(.42,.2,.85)*pow(g,2.6)*1.15;",
    " col+=vec3(.05,.5,.78)*pow(f,3.4)*1.25;",
    " col+=vec3(1.,.42,.5)*pow(f*g,2.4)*.9;",
    " col*=.55+.45*smoothstep(1.4,.1,length(uv-vec2(.3,.25)));",
    " col+=vec3(.9,.95,1.)*(stars(uv+p*.01,26.,.015)*.5+stars(uv+p*.025,14.,.03)*.8+stars(uv+p*.05,7.,.06));",
    " gl_FragColor=vec4(col,1.);}"
  ].join("\n");
  var VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  FX.background = function (canvas) {
    var gl = null;
    try { gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); } catch (e) {}
    if (gl) {
      var ok = true;
      function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) ok = false; return s; }
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
      if (ok && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uW = gl.getUniformLocation(prog, "w"), uP = gl.getUniformLocation(prog, "p");
        // render at reduced resolution: the nebula is soft, and phones stay cool
        var scale = Math.min(1, (window.devicePixelRatio || 1) * .6);
        function size() { canvas.width = Math.max(1, Math.round(innerWidth * scale)); canvas.height = Math.max(1, Math.round(innerHeight * scale)); gl.viewport(0, 0, canvas.width, canvas.height); }
        size(); addEventListener("resize", function () { size(); if (reduced) draw(performance.now()); });
        var t0 = performance.now();
        function draw(now) {
          par.x += (parTarget.x - par.x) * .04; par.y += (parTarget.y - par.y) * .04;
          gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, reduced ? 20 : (now - t0) / 1000);
          gl.uniform1f(uW, warp); gl.uniform2f(uP, par.x, -par.y);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          warp *= .93;
        }
        if (reduced) draw(performance.now());
        else (function loop(now) { if (!document.hidden) draw(now); requestAnimationFrame(loop); })(performance.now());
        FX.backgroundMode = "webgl";
        return;
      }
    }
    // Fallback: 2D layered stars with a painted nebula
    var x = canvas.getContext("2d"), list = [];
    function size2() {
      var d = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * d; canvas.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0);
      list = []; for (var i = 0; i < Math.min(240, innerWidth * innerHeight / 4500); i++) list.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: Math.random() * .9 + .1 });
    }
    function draw2() {
      x.fillStyle = "#070B1F"; x.fillRect(0, 0, innerWidth, innerHeight);
      [["rgba(120,70,230,.22)", .75, .2, .8], ["rgba(20,140,200,.16)", .2, .7, .7], ["rgba(255,100,130,.10)", .55, .55, .5]].forEach(function (c) {
        var g = x.createRadialGradient(innerWidth * c[1], innerHeight * c[2], 0, innerWidth * c[1], innerHeight * c[2], innerWidth * c[3]);
        g.addColorStop(0, c[0]); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, innerWidth, innerHeight);
      });
      for (var i = 0; i < list.length; i++) {
        var s = list[i]; if (!reduced) { s.y += s.z * (.15 + warp * 6); if (s.y > innerHeight) { s.y = 0; s.x = Math.random() * innerWidth; } }
        x.fillStyle = "rgba(255,255,255," + (.35 + s.z * .6) + ")"; x.fillRect(s.x + par.x * 8 * s.z, s.y, s.z * 1.8, s.z * 1.8 * (1 + warp * 10 * s.z));
      }
      warp *= .94; par.x += (parTarget.x - par.x) * .04;
      if (!reduced) requestAnimationFrame(draw2);
    }
    size2(); addEventListener("resize", size2); draw2();
    FX.backgroundMode = "2d";
  };

  // ---------- 2. Drawn planets ----------
  // spec: {kind:'rocky'|'gas'|'star'|'galaxy'|'comet'|'ice', c1, c2, c3, ring}
  FX.SPECS = {
    bigbang:   { kind: "star", c1: "#FFFFFF", c2: "#FF6FD8", c3: "#7A2BFF" },
    structure: { kind: "galaxy", c1: "#F1E6FF", c2: "#9C7BFF", c3: "#3D2A8A" },
    stars:     { kind: "star", c1: "#FFFFFF", c2: "#FFE27A", c3: "#E0A300" },
    distance:  { kind: "ice", c1: "#D9FFFA", c2: "#3DD6C4", c3: "#0E6E7A" },
    planets:   { kind: "gas", c1: "#FFE3B0", c2: "#D99A56", c3: "#7A4A26", ring: true },
    small:     { kind: "comet", c1: "#FFFFFF", c2: "#FF8FC0", c3: "#7A3DFF" }
  };
  FX.planet = function (x, cx, cy, r, spec, t) {
    t = t || 0;
    x.save();
    if (spec.kind === "star") {
      var gl = x.createRadialGradient(cx, cy, r * .2, cx, cy, r * 2.4);
      gl.addColorStop(0, spec.c2 + "cc"); gl.addColorStop(.4, spec.c3 + "44"); gl.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gl; x.beginPath(); x.arc(cx, cy, r * 2.4, 0, 7); x.fill();
      // corona rays
      x.globalAlpha = .35; x.strokeStyle = spec.c1; x.lineWidth = Math.max(1, r * .06);
      for (var k = 0; k < 12; k++) { var a = k / 12 * Math.PI * 2 + t * .2; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05); x.lineTo(cx + Math.cos(a) * r * (1.4 + .15 * Math.sin(t * 2 + k)), cy + Math.sin(a) * r * (1.4 + .15 * Math.sin(t * 2 + k))); x.stroke(); }
      x.globalAlpha = 1;
      var g = x.createRadialGradient(cx - r * .3, cy - r * .3, 0, cx, cy, r);
      g.addColorStop(0, spec.c1); g.addColorStop(.6, spec.c2); g.addColorStop(1, spec.c3);
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    } else if (spec.kind === "galaxy") {
      var gg = x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.6); gg.addColorStop(0, spec.c1); gg.addColorStop(.25, spec.c2 + "aa"); gg.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gg; x.beginPath(); x.arc(cx, cy, r * 1.6, 0, 7); x.fill();
      x.translate(cx, cy); x.rotate(t * .25); x.scale(1, .55);
      for (var arm = 0; arm < 2; arm++) {
        for (var i = 0; i < 70; i++) {
          var th = i / 70 * Math.PI * 2.2 + arm * Math.PI, rad = r * .15 + i / 70 * r * 1.35;
          x.fillStyle = i % 3 ? spec.c2 : spec.c1; x.globalAlpha = .9 - i / 90;
          x.beginPath(); x.arc(Math.cos(th) * rad, Math.sin(th) * rad, Math.max(.6, r * .07 * (1 - i / 90)), 0, 7); x.fill();
        }
      }
      x.globalAlpha = 1;
    } else if (spec.kind === "comet") {
      var ang = -0.6;
      var tail = x.createLinearGradient(cx, cy, cx + Math.cos(ang) * r * 4, cy + Math.sin(ang) * r * 4);
      tail.addColorStop(0, spec.c2 + "cc"); tail.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = tail; x.beginPath();
      x.moveTo(cx + Math.cos(ang + 1.57) * r * .8, cy + Math.sin(ang + 1.57) * r * .8);
      x.lineTo(cx + Math.cos(ang) * r * 4.2, cy + Math.sin(ang) * r * 4.2);
      x.lineTo(cx + Math.cos(ang - 1.57) * r * .8, cy + Math.sin(ang - 1.57) * r * .8); x.fill();
      var cg = x.createRadialGradient(cx, cy, 0, cx, cy, r); cg.addColorStop(0, spec.c1); cg.addColorStop(.5, spec.c2); cg.addColorStop(1, spec.c3 + "00");
      x.fillStyle = cg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    } else {
      // rocky / gas / ice planet with soft terminator, bands and an optional ring
      var halo = x.createRadialGradient(cx, cy, r * .9, cx, cy, r * 1.5); halo.addColorStop(0, spec.c2 + "55"); halo.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = halo; x.beginPath(); x.arc(cx, cy, r * 1.5, 0, 7); x.fill();
      if (spec.ring) ringHalf(x, cx, cy, r, spec, true);
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
      var base = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r * 1.05);
      base.addColorStop(0, spec.c1); base.addColorStop(.55, spec.c2); base.addColorStop(1, spec.c3);
      x.fillStyle = base; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      if (spec.kind === "gas") {
        for (var b = 0; b < 7; b++) { x.globalAlpha = .18; x.fillStyle = b % 2 ? spec.c3 : spec.c1; var yy = cy - r + (b + .5) * (2 * r / 7) + Math.sin(t + b) * r * .02; x.fillRect(cx - r, yy - r * .06, r * 2, r * .12); }
      } else if (spec.kind === "ice") {
        x.globalAlpha = .25; x.fillStyle = spec.c1; x.beginPath(); x.ellipse(cx, cy - r * .78, r * .7, r * .25, 0, 0, 7); x.fill();
      }
      x.globalAlpha = .55; var sh = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); sh.addColorStop(.45, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,12,.9)");
      x.fillStyle = sh; x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.restore();
      if (spec.ring) ringHalf(x, cx, cy, r, spec, false);
    }
    x.restore();
  };
  function ringHalf(x, cx, cy, r, spec, back) {
    x.save(); x.translate(cx, cy); x.rotate(-.35); x.scale(1, .3);
    x.beginPath(); x.arc(0, 0, r * 1.75, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); x.lineWidth = r * .38;
    var rg = x.createLinearGradient(-r * 2, 0, r * 2, 0); rg.addColorStop(0, spec.c3 + "99"); rg.addColorStop(.5, spec.c1 + "dd"); rg.addColorStop(1, spec.c3 + "99");
    x.strokeStyle = rg; x.globalAlpha = back ? .6 : .95; x.stroke(); x.restore();
  }
  // a small canvas with one planet, for cards and briefs
  FX.planetCanvas = function (spec, size, animate) {
    var c = document.createElement("canvas"), d = Math.min(2, devicePixelRatio || 1);
    c.width = size * d; c.height = size * d; c.style.width = size + "px"; c.style.height = size + "px"; c.setAttribute("aria-hidden", "true");
    var x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0);
    var r = size * (spec.kind === "comet" ? .2 : spec.ring ? .26 : .3);
    var cx = spec.kind === "comet" ? size * .35 : size / 2, cy = spec.kind === "comet" ? size * .62 : size / 2;
    function draw(t) { x.clearRect(0, 0, size, size); FX.planet(x, cx, cy, r, spec, t); }
    draw(0);
    if (animate && !reduced) (function loop(now) { if (!c.isConnected) return; draw(now / 1000); requestAnimationFrame(loop); })(performance.now());
    return c;
  };

  // ---------- 3. Solar-system mission map ----------
  // missions: [{id, name, color}], status(id) -> 'gold'|'silver'|'bronze'|null, nextId, onPick(mission)
  FX.missionMap = function (missions, status, nextId, onPick) {
    var wrap = document.createElement("div"); wrap.className = "orrery";
    var c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); wrap.append(c);
    var x = c.getContext("2d"), W = 0, H = 0, d = Math.min(2, devicePixelRatio || 1);
    var bodies = missions.map(function (m, i) { return { m: m, a: i * 1.07 + .4, speed: .05 + (missions.length - i) * .012, r: 0, px: 0, py: 0 }; });
    // accessible buttons positioned over the planets
    var btns = bodies.map(function (b, i) {
      var el = document.createElement("button"); el.className = "orrery-btn"; el.type = "button";
      el.setAttribute("aria-label", "משימה " + (i + 1) + ": " + b.m.name + (status(b.m.id) ? " · הושלמה" : ""));
      el.addEventListener("click", function () { onPick(b.m); }); wrap.append(el); return el;
    });
    var hover = -1;
    btns.forEach(function (el, i) { el.addEventListener("pointerenter", function () { hover = i; }); el.addEventListener("pointerleave", function () { hover = -1; }); el.addEventListener("focus", function () { hover = i; }); el.addEventListener("blur", function () { hover = -1; }); });
    function size() {
      var rect = wrap.getBoundingClientRect(); W = rect.width; H = rect.height;
      c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    }
    var PATCH = { gold: "#FFD447", silver: "#C9D3E8", bronze: "#D08A57" };
    function draw(now) {
      if (!wrap.isConnected) return;
      if (!W) size();
      var t = reduced ? 3 : now / 1000;
      x.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2, maxR = Math.min(W / 2 - 26, (H / 2 - 22) / .62), tilt = .62;
      // sun
      FX.planet(x, cx, cy, Math.max(12, maxR * .1), { kind: "star", c1: "#FFF6D6", c2: "#FFC24A", c3: "#FF6A1A" }, t);
      bodies.forEach(function (b, i) {
        var orbit = maxR * (.28 + i * .145);
        x.save(); x.strokeStyle = "rgba(160,180,255,.16)"; x.lineWidth = 1; x.setLineDash(i === bodies.findIndex(function (q) { return q.m.id === nextId; }) ? [4, 5] : []);
        x.beginPath(); x.ellipse(cx, cy, orbit, orbit * tilt, 0, 0, Math.PI * 2); x.stroke(); x.restore();
        var a = b.a + (reduced ? 0 : t * b.speed);
        b.px = cx + Math.cos(a) * orbit; b.py = cy + Math.sin(a) * orbit * tilt;
        var depth = .82 + .18 * Math.sin(a); // nearer = bigger
        b.r = Math.max(9, maxR * .075) * depth * (hover === i ? 1.25 : 1);
        var st = status(b.m.id), isNext = b.m.id === nextId;
        if (isNext) { x.save(); x.strokeStyle = "rgba(255,181,71," + (.5 + .4 * Math.sin(t * 3)) + ")"; x.lineWidth = 2; x.beginPath(); x.arc(b.px, b.py, b.r * 1.9 + Math.sin(t * 3) * 2, 0, 7); x.stroke(); x.restore(); }
        FX.planet(x, b.px, b.py, b.r, FX.SPECS[b.m.id] || { kind: "rocky", c1: "#fff", c2: b.m.color, c3: "#223" }, t);
        if (st) { x.save(); x.fillStyle = PATCH[st]; x.strokeStyle = "#070B1F"; x.lineWidth = 2; x.beginPath(); x.arc(b.px + b.r * .9, b.py - b.r * .9, Math.max(5, b.r * .38), 0, 7); x.fill(); x.stroke(); x.restore(); }
        // label
        x.save(); x.font = "700 " + (W < 420 ? 12 : 14) + "px Rubik, Heebo, system-ui, sans-serif"; x.textAlign = "center"; x.direction = "rtl";
        var label = (i + 1) + ". " + (b.m.short || b.m.name), lw = x.measureText(label).width + 12;
        var lx = Math.max(lw / 2 + 2, Math.min(W - lw / 2 - 2, b.px)); // keep labels inside the map
        x.fillStyle = "rgba(7,11,31,.7)"; x.fillRect(lx - lw / 2, b.py + b.r * 1.35 + 2, lw, 18);
        x.fillStyle = isNext ? "#FFB547" : "#EEF1FF"; x.fillText(label, lx, b.py + b.r * 1.35 + 15); x.restore();
        var bs = btns[i].style; var hit = Math.max(44, b.r * 2.6);
        bs.left = (b.px - hit / 2) + "px"; bs.top = (b.py - hit / 2) + "px"; bs.width = hit + "px"; bs.height = hit + "px";
      });
      if (!reduced) requestAnimationFrame(draw);
    }
    addEventListener("resize", function () { if (wrap.isConnected) { size(); if (reduced) draw(0); } });
    requestAnimationFrame(function (now) { size(); draw(now); });
    return wrap;
  };

  // ---------- 4. Juice ----------
  FX.particles = function (fromEl, colors, n) {
    if (reduced || !fromEl) return;
    var rect = fromEl.getBoundingClientRect(), ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;
    var c = document.createElement("canvas"); c.className = "fx-layer"; document.body.append(c);
    var d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; var x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0);
    colors = colors || ["#FFD447", "#3DDC97", "#FFFFFF", "#9C7BFF"];
    var ps = []; for (var i = 0; i < (n || 46); i++) { var a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 7; ps.push({ x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, r: 1.5 + Math.random() * 3.5, c: colors[i % colors.length], star: i % 4 === 0 }); }
    (function step() {
      x.clearRect(0, 0, innerWidth, innerHeight); var alive = 0;
      ps.forEach(function (p) {
        if (p.life <= 0) return; alive++;
        p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy = p.vy * .96 + .12; p.life -= .022;
        x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.c;
        if (p.star) { x.save(); x.translate(p.x, p.y); x.rotate(p.life * 4); x.fillRect(-p.r * 1.6, -.6, p.r * 3.2, 1.2); x.fillRect(-.6, -p.r * 1.6, 1.2, p.r * 3.2); x.restore(); }
        else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
      });
      if (alive) requestAnimationFrame(step); else c.remove();
    })();
  };
  FX.shake = function (el, strength) {
    if (reduced || !el || !el.animate) return;
    var s = strength || 6;
    el.animate([{ transform: "translate(0,0)" }, { transform: "translate(" + -s + "px," + s * .3 + "px)" }, { transform: "translate(" + s * .8 + "px," + -s * .3 + "px)" }, { transform: "translate(" + -s * .5 + "px,0)" }, { transform: "translate(" + s * .3 + "px,0)" }, { transform: "translate(0,0)" }], { duration: 320, easing: "ease-out" });
  };
  FX.flash = function (color) {
    if (reduced) return;
    var f = document.createElement("div"); f.className = "fx-flash"; f.style.background = color; document.body.append(f);
    f.animate([{ opacity: .35 }, { opacity: 0 }], { duration: 380, easing: "ease-out" }).onfinish = function () { f.remove(); };
  };
  // a glowing orb carrying "+XP" from an element to the rank bar
  FX.flyXp = function (fromEl, toEl, text) {
    if (!fromEl || !toEl) return;
    var a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    var o = document.createElement("div"); o.className = "fx-xp"; o.textContent = text; document.body.append(o);
    var sx = a.left + a.width / 2, sy = a.top + a.height / 2, ex = b.left + b.width / 2, ey = b.top + b.height / 2;
    if (reduced) { o.remove(); return; }
    o.animate([
      { transform: "translate(" + sx + "px," + sy + "px) translate(-50%,-50%) scale(.6)", opacity: 0 },
      { transform: "translate(" + sx + "px," + (sy - 40) + "px) translate(-50%,-50%) scale(1.15)", opacity: 1, offset: .25 },
      { transform: "translate(" + ex + "px," + ey + "px) translate(-50%,-50%) scale(.5)", opacity: .2 }
    ], { duration: 900, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = function () {
      o.remove(); toEl.animate && toEl.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 260 });
    };
  };
  FX.countUp = function (el, to, prefix, suffix, ms) {
    prefix = prefix || ""; suffix = suffix || "";
    if (reduced) { el.textContent = prefix + to.toLocaleString() + suffix; return; }
    var start = performance.now(); ms = ms || 900;
    (function tick(now) {
      var k = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + Math.round(to * e).toLocaleString() + suffix;
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  };

  window.FX = FX;
})();
