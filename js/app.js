(() => {
  const C = window.BIRTHDAY;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const confetti = (o) => window.confetti && window.confetti({ zIndex: 150, disableForReducedMotion: true, ...o });
  const NAME = esc(C.recipient), SENDER = esc(C.sender);

  const app = $("#app");
  let current = 0;

  // timers tied to the "run" so Replay can cancel everything cleanly
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  /* ---------- shared effects ---------- */
  function sprinkleStars(el, n) {
    el.innerHTML = Array.from({ length: n }, () => {
      const s = rand(1, 2.8).toFixed(1);
      return `<i style="left:${rand(0, 100)}%;top:${rand(0, 100)}%;width:${s}px;height:${s}px;animation-delay:${rand(-4, 0).toFixed(2)}s;animation-duration:${rand(2.2, 4.5).toFixed(2)}s"></i>`;
    }).join("");
  }

  function floaties(el, n, chars, colors) {
    el.innerHTML = Array.from({ length: n }, () => {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      const c = colors[Math.floor(Math.random() * colors.length)];
      return `<span style="left:${rand(0, 100)}%;color:${c};font-size:${rand(10, 22).toFixed(0)}px;animation-duration:${rand(9, 17).toFixed(1)}s;animation-delay:${rand(-17, 0).toFixed(1)}s;--sway:${rand(-40, 40).toFixed(0)}px">${ch}</span>`;
    }).join("");
  }

  function burst(x, y, colors, count = 16, dist = 120) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "particle";
      const size = rand(5, 11);
      p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${colors[i % colors.length]};border-radius:${Math.random() > 0.5 ? "50%" : "2px"}`;
      document.body.appendChild(p);
      const a = rand(0, Math.PI * 2), d = rand(dist * 0.4, dist);
      const anim = p.animate(
        [
          { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 30}px)) scale(.3) rotate(${rand(-360, 360)}deg)`, opacity: 0 },
        ],
        { duration: rand(600, 950), easing: "cubic-bezier(.2,.8,.3,1)" }
      );
      anim.onfinish = () => p.remove();
    }
  }

  const center = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  /* ---------- SVG art ---------- */
  const giftSVG = `
  <svg class="gift-svg" viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <linearGradient id="gBox" x1="0" x2="1"><stop offset="0" stop-color="#9f1239"/><stop offset=".45" stop-color="#ef4444"/><stop offset="1" stop-color="#881337"/></linearGradient>
      <linearGradient id="gLid" x1="0" x2="1"><stop offset="0" stop-color="#be123c"/><stop offset=".45" stop-color="#f87171"/><stop offset="1" stop-color="#9f1239"/></linearGradient>
      <linearGradient id="gGold" x1="0" x2="1"><stop offset="0" stop-color="#b45309"/><stop offset=".5" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient>
    </defs>
    <ellipse cx="80" cy="150" rx="48" ry="6" fill="rgba(0,0,0,.35)"/>
    <g class="box">
      <rect x="32" y="70" width="96" height="76" rx="7" fill="url(#gBox)"/>
      <rect x="72" y="70" width="16" height="76" fill="url(#gGold)"/>
      <rect x="32" y="70" width="96" height="7" fill="rgba(0,0,0,.2)"/>
      <rect x="38" y="82" width="6" height="56" rx="3" fill="rgba(255,255,255,.18)"/>
    </g>
    <g class="lid">
      <rect x="25" y="52" width="110" height="22" rx="6" fill="url(#gLid)"/>
      <rect x="71" y="52" width="18" height="22" fill="url(#gGold)"/>
      <path d="M80 53C62 22 34 28 45 46c7 11 24 9 35 7z" fill="url(#gGold)"/>
      <path d="M80 53c18-31 46-25 35-7-7 11-24 9-35 7z" fill="url(#gGold)"/>
      <path d="M80 53c-6 8-12 18-20 22M80 53c6 8 12 18 20 22" stroke="#d97706" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="80" cy="51" r="7.5" fill="#f59e0b"/><circle cx="78" cy="49" r="2.5" fill="#fef3c7"/>
    </g>
  </svg>`;

  const heartSVG = `
  <svg class="heart-svg" viewBox="0 2 24 20" aria-hidden="true">
    <defs><radialGradient id="hG" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ff7a8f"/><stop offset=".55" stop-color="#e11d48"/><stop offset="1" stop-color="#9f1239"/></radialGradient></defs>
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="url(#hG)"/>
    <ellipse cx="7.2" cy="7.4" rx="2.7" ry="1.5" fill="#fff" opacity=".55" transform="rotate(-35 7.2 7.4)"/>
    <circle cx="9.6" cy="5.6" r=".55" fill="#fff" opacity=".7"/>
  </svg>`;

  const bowSVG = `
  <svg class="bow-svg" viewBox="0 0 300 260" aria-hidden="true">
    <defs>
      <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#7c2d12"/><stop offset=".5" stop-color="#c2410c"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>
    </defs>
    <path d="M28 162Q150 38 272 162" stroke="url(#wood)" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M28 162Q150 38 272 162" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none" stroke-linecap="round" transform="translate(0,-3)"/>
    <rect x="136" y="91" width="28" height="18" rx="5" fill="#451a03"/>
    <polyline class="string" points="28,162 150,162 272,162" stroke="#57534e" stroke-width="1.8" fill="none"/>
    <g class="arrow">
      <line x1="150" y1="162" x2="150" y2="6" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
      <polygon points="150,-10 140,12 160,12" fill="#94a3b8"/>
      <polygon points="150,-10 150,12 160,12" fill="#64748b"/>
      <path d="M150 166l-11 9v-28l11-9z" fill="#e11d48"/>
      <path d="M150 166l11 9v-28l-11-9z" fill="#be123c"/>
    </g>
  </svg>`;

  const rose = (x, y, s, cls) => `
    <g transform="translate(${x},${y}) scale(${s})"><g class="rose ${cls}">
      <circle r="22" fill="url(#roseG)"/>
      <path d="M-15 5C-16-12 9-18 15-3" stroke="#9f1239" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M-9 10C4 14 15 5 12-6" stroke="#9f1239" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M-7-2C-5-10 7-10 7-2 7 5-2 6-3 0" stroke="#881337" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="1" cy="-2" r="3.5" fill="#be123c"/>
      <ellipse cx="-8" cy="-10" rx="5" ry="2.5" fill="#fff" opacity=".25" transform="rotate(-30 -8 -10)"/>
    </g></g>`;
  const leaf = (x, y, r, cls) => `<g transform="translate(${x},${y}) rotate(${r})"><ellipse class="leaf ${cls}" rx="15" ry="6.5" fill="#3f8f4a"/></g>`;

  const potSVG = `
  <svg class="pot-svg" viewBox="0 0 220 300" aria-hidden="true">
    <defs>
      <linearGradient id="potG" x1="0" x2="1"><stop offset="0" stop-color="#9a3412"/><stop offset=".42" stop-color="#d9734a"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>
      <linearGradient id="rimG" x1="0" x2="1"><stop offset="0" stop-color="#a63d1c"/><stop offset=".42" stop-color="#e88a60"/><stop offset="1" stop-color="#8a3010"/></linearGradient>
      <radialGradient id="roseG" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ff5a76"/><stop offset=".6" stop-color="#e11d48"/><stop offset="1" stop-color="#9f1239"/></radialGradient>
    </defs>
    <ellipse cx="110" cy="294" rx="62" ry="6" fill="rgba(120,53,15,.18)"/>
    <path class="stem s-a" pathLength="1" d="M110 205C113 160 105 120 110 70"/>
    <path class="stem s-b" pathLength="1" d="M107 202C94 168 70 142 62 108"/>
    <path class="stem s-c" pathLength="1" d="M113 202C128 162 152 140 160 96"/>
    ${leaf(99, 158, -35, "l1")}${leaf(122, 146, 35, "l2")}${leaf(78, 132, -20, "l3")}${leaf(146, 128, 25, "l4")}
    ${rose(110, 66, 1, "r1")}${rose(62, 104, 0.8, "r2")}${rose(160, 92, 0.82, "r3")}
    <path d="M56 214h108l-14 76q-40 7-80 0z" fill="url(#potG)"/>
    <rect x="48" y="199" width="124" height="23" rx="5" fill="url(#rimG)"/>
    <ellipse cx="110" cy="202" rx="57" ry="5.5" fill="#3b2416"/>
    <rect x="66" y="228" width="6" height="52" rx="3" fill="rgba(255,255,255,.18)"/>
  </svg>`;

  const teddySVG = `
  <svg class="teddy-svg" viewBox="0 -14 240 304" aria-hidden="true">
    <defs>
      <radialGradient id="fur" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#dca56b"/><stop offset=".7" stop-color="#b07840"/><stop offset="1" stop-color="#8a5a2b"/></radialGradient>
      <radialGradient id="furL" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#f8e2c0"/><stop offset="1" stop-color="#e2b987"/></radialGradient>
      <linearGradient id="tGift" x1="0" x2="1"><stop offset="0" stop-color="#be185d"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#9d174d"/></linearGradient>
      <linearGradient id="tLid" x1="0" x2="1"><stop offset="0" stop-color="#db2777"/><stop offset=".5" stop-color="#f9a8d4"/><stop offset="1" stop-color="#be185d"/></linearGradient>
      <linearGradient id="hatG" x1="0" x2="1"><stop offset="0" stop-color="#6d28d9"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b21b6"/></linearGradient>
    </defs>
    <ellipse cx="120" cy="282" rx="78" ry="7" fill="rgba(0,0,0,.35)"/>
    <g class="bear">
      <ellipse cx="82" cy="260" rx="26" ry="18" fill="url(#fur)"/><ellipse cx="158" cy="260" rx="26" ry="18" fill="url(#fur)"/>
      <ellipse cx="82" cy="262" rx="14" ry="10" fill="url(#furL)"/><ellipse cx="158" cy="262" rx="14" ry="10" fill="url(#furL)"/>
      <ellipse cx="120" cy="208" rx="62" ry="58" fill="url(#fur)"/>
      <ellipse cx="120" cy="220" rx="38" ry="34" fill="url(#furL)"/>
      <circle cx="72" cy="62" r="22" fill="url(#fur)"/><circle cx="72" cy="62" r="12" fill="#e8b98a"/>
      <circle cx="168" cy="62" r="22" fill="url(#fur)"/><circle cx="168" cy="62" r="12" fill="#e8b98a"/>
      <circle cx="120" cy="105" r="58" fill="url(#fur)"/>
      <ellipse cx="120" cy="129" rx="27" ry="20" fill="url(#furL)"/>
      <ellipse cx="120" cy="119" rx="9.5" ry="7" fill="#3b2314"/><ellipse cx="117" cy="116.5" rx="3" ry="1.6" fill="#fff" opacity=".6"/>
      <path d="M120 126v6m0 0q-7 7-13 1m13-1q7 7 13 1" stroke="#3b2314" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g class="eyes">
        <circle cx="96" cy="100" r="7.5" fill="#24140b"/><circle cx="144" cy="100" r="7.5" fill="#24140b"/>
        <circle cx="98.6" cy="97.4" r="2.5" fill="#fff"/><circle cx="146.6" cy="97.4" r="2.5" fill="#fff"/>
      </g>
      <ellipse cx="82" cy="124" rx="10" ry="6" fill="#f472b6" opacity=".5"/><ellipse cx="158" cy="124" rx="10" ry="6" fill="#f472b6" opacity=".5"/>
      <g class="hat">
        <polygon points="120,-2 95,56 145,56" fill="url(#hatG)"/>
        <polygon points="109.2,24 130.8,24 134.2,32 105.8,32" fill="#fde047"/>
        <polygon points="103.4,42 136.6,42 139.9,50 100.1,50" fill="#f472b6"/>
        <ellipse cx="120" cy="56" rx="27" ry="5.5" fill="#5b21b6"/>
        <circle cx="120" cy="-4" r="8.5" fill="#fde047"/><circle cx="117" cy="-7" r="3" fill="#fff" opacity=".6"/>
      </g>
      <g class="present">
        <rect x="86" y="188" width="68" height="52" rx="5" fill="url(#tGift)"/>
        <rect x="114" y="188" width="12" height="52" fill="#fde68a"/>
        <rect x="82" y="177" width="76" height="15" rx="4" fill="url(#tLid)"/>
        <rect x="114" y="177" width="12" height="15" fill="#fcd34d"/>
        <path d="M120 178c-12-20-30-14-22-4 5 6 15 5 22 4zM120 178c12-20 30-14 22-4-5 6-15 5-22 4z" fill="#fcd34d"/>
        <circle cx="120" cy="177" r="5" fill="#f59e0b"/>
      </g>
      <ellipse cx="78" cy="196" rx="16" ry="27" fill="url(#fur)" transform="rotate(-28 78 196)"/>
      <ellipse cx="162" cy="196" rx="16" ry="27" fill="url(#fur)" transform="rotate(28 162 196)"/>
      <circle cx="90" cy="214" r="11" fill="url(#furL)"/><circle cx="150" cy="214" r="11" fill="url(#furL)"/>
    </g>
  </svg>`;

  /* ============================================================
     STAGES
     ============================================================ */
  const S = {};

  /* ---------- 1. Gift box welcome ---------- */
  S[1] = {
    html: () => `
    <section class="stage s1" data-stage="1">
      <div class="stars"></div>
      <div class="stage-inner">
        <div class="s1-wrap">
          <div class="gift"><span class="gift-rays"></span>${giftSVG}</div>
          <div class="glass-card">
            <p class="eyebrow">A surprise for</p>
            <h1 class="script-title">${NAME}</h1>
            <p class="card-sub">${SENDER} made this — just for you.</p>
            <button class="pill glow" id="unwrap">Unwrap it ✨</button>
            <p class="micro">🔊 Sound on for the full magic</p>
          </div>
        </div>
      </div>
    </section>`,
    init(el) {
      sprinkleStars($(".stars", el), 90);
      $("#unwrap", el).addEventListener("click", (e) => {
        const btn = e.currentTarget;
        if (btn.disabled) return;
        btn.disabled = true;
        Music.start();
        showMute();
        el.classList.add("opened");
        const c = center($(".gift", el));
        later(() => {
          confetti({ particleCount: 90, spread: 80, startVelocity: 32, origin: { x: c.x / innerWidth, y: c.y / innerHeight }, colors: ["#fde68a", "#f59e0b", "#ef4444", "#ffffff", "#60a5fa"] });
          Music.chime();
        }, 250);
        later(() => go(2), 1400);
      });
    },
    enter(el) {
      el.classList.remove("opened");
      $("#unwrap", el).disabled = false;
    },
  };

  /* ---------- 2. Cupid's bow ---------- */
  S[2] = {
    html: () => `
    <section class="stage s2" data-stage="2">
      <div class="stage-inner s2-inner">
        <h2 class="s2-title">Your birthday surprise starts here</h2>
        <div class="heart-wrap"><div class="heart">${heartSVG}</div></div>
        <div class="bow-zone" tabindex="0" role="button" aria-label="Pull back and shoot the arrow">${bowSVG}</div>
        <p class="hint dark s2-hint">Pull back the arrow to begin</p>
      </div>
      <div class="crimson">
        <div class="crimson-floaties"></div>
        <h2 class="crimson-text">It’s your birthday!<br/>Yay!!! 🎉</h2>
      </div>
    </section>`,
    init(el) {
      const svg = $(".bow-svg", el), zone = $(".bow-zone", el);
      const arrow = $(".arrow", el), string = $(".string", el);
      const MAX = 72;
      let pull = 0, dragging = false, startY = 0, fired = false;

      const setPull = (p) => {
        pull = p;
        string.setAttribute("points", `28,162 150,${162 + p} 272,162`);
        arrow.setAttribute("transform", `translate(0,${p})`);
      };
      const scale = () => svg.getBoundingClientRect().height / 260;

      zone.addEventListener("pointerdown", (e) => {
        if (fired) return;
        dragging = true; startY = e.clientY;
        zone.setPointerCapture(e.pointerId);
        zone.classList.add("grab");
      });
      zone.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        setPull(Math.max(0, Math.min(MAX, (e.clientY - startY) / scale())));
      });
      const release = () => {
        if (!dragging) return;
        dragging = false; zone.classList.remove("grab");
        pull > 22 ? shoot() : autoShoot();
      };
      zone.addEventListener("pointerup", release);
      zone.addEventListener("pointercancel", release);
      zone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); autoShoot(); } });

      function autoShoot() {
        if (fired) return;
        const from = pull, t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 420);
          setPull(from + (62 - from) * (1 - Math.pow(1 - k, 3)));
          k < 1 ? requestAnimationFrame(step) : later(shoot, 120);
        };
        requestAnimationFrame(step);
      }

      function shoot() {
        if (fired) return;
        fired = true;
        $(".s2-hint", el).classList.add("fade");
        const sc = scale(), start = pull;
        const heart = $(".heart", el);
        const hc = center(heart);
        const tipY = svg.getBoundingClientRect().top + (-10 + start) * sc;
        const target = start + (hc.y - tipY) / sc + 10;
        // string snaps back with a little wobble
        const s0 = performance.now();
        const wob = (t) => {
          const k = (t - s0) / 320;
          const y = k >= 1 ? 0 : Math.sin(k * Math.PI * 4) * 10 * (1 - k);
          string.setAttribute("points", `28,162 150,${162 + y} 272,162`);
          if (k < 1) requestAnimationFrame(wob);
        };
        requestAnimationFrame(wob);
        const t0 = performance.now(), dur = 360;
        const fly = (t) => {
          const k = Math.min(1, (t - t0) / dur);
          arrow.setAttribute("transform", `translate(0,${start + (target - start) * (k * k)})`);
          k < 1 ? requestAnimationFrame(fly) : hit(hc);
        };
        requestAnimationFrame(fly);
      }

      function hit(hc) {
        const heart = $(".heart", el);
        heart.classList.add("hit");
        Music.pop();
        burst(hc.x, hc.y, ["#e11d48", "#fb7185", "#fde68a", "#ffffff"], 22, 160);
        const crimson = $(".crimson", el);
        const r = el.getBoundingClientRect();
        crimson.style.setProperty("--x", `${hc.x - r.left}px`);
        crimson.style.setProperty("--y", `${hc.y - r.top}px`);
        floaties($(".crimson-floaties", el), 30, ["♥", "✦", "•", "♥"], ["#ffe4e6", "#fecdd3", "#fde68a", "#ffffff"]);
        later(() => crimson.classList.add("on"), 380);
        later(() => {
          Music.chime();
          confetti({ particleCount: 140, spread: 100, startVelocity: 45, origin: { y: 0.6 }, colors: ["#ffffff", "#fde68a", "#fecdd3", "#f472b6"] });
        }, 1250);
        later(() => crimson.addEventListener("click", () => go(3), { once: true }), 1800);
        later(() => current === 2 && go(3), 4600);
      }
    },
  };

  /* ---------- 3. Greeting + flower pot ---------- */
  S[3] = {
    html: () => `
    <section class="stage s3" data-stage="3">
      <div class="floaties"></div>
      <div class="stage-inner">
        <div class="s3-grid">
          <div class="s3-text">
            <p class="s3-kicker">It's officially your day</p>
            <h1 class="s3-title">Happy Birthday,<br/><span>${NAME}</span></h1>
            <p class="s3-sub">and somehow, you are ${esc(C.age)} already ✨</p>
          </div>
          <div class="pot-wrap">${potSVG}</div>
        </div>
        <p class="hint dark tap-hint">Tap anywhere to continue</p>
      </div>
    </section>`,
    init(el) {
      floaties($(".floaties", el), 26, ["✦", "♥", "★", "•"], ["#fb7185", "#fbbf24", "#93c5fd", "#f9a8d4", "#fca5a5"]);
      el.addEventListener("click", () => { if (el.classList.contains("ready")) go(4); });
    },
    enter(el) {
      later(() => el.classList.add("grow"), 450);
      later(() => el.classList.add("ready"), 2200);
    },
  };

  /* ---------- 4. Cake ---------- */
  S[4] = {
    html: () => `
    <section class="stage s4" data-stage="4">
      <div class="stage-inner">
        <h2 class="title-light">Cake first. Obviously. 🎂</h2>
        <div class="cake-area">
          <div class="cake">
            <div class="candle pending"><span class="flame"></span></div>
            <div class="tier t3 pending"><span class="berries"><i>🍓</i><i>🍓</i><i>🍓</i><i>🍓</i></span></div>
            <div class="tier t2 pending"></div>
            <div class="tier t1"></div>
            <div class="plate"></div>
          </div>
        </div>
        <p class="hint light cake-hint">Tap anywhere &amp; make a wish ✨</p>
      </div>
    </section>`,
    init(el) {
      let step = 0, lock = false;
      el.addEventListener("click", () => {
        if (lock || current !== 4) return;
        lock = true; later(() => (lock = false), 650);
        if (step === 0) {
          $(".t2", el).classList.replace("pending", "drop");
          step = 1;
        } else if (step === 1) {
          $(".t3", el).classList.replace("pending", "drop");
          later(() => $(".candle", el).classList.replace("pending", "drop"), 260);
          step = 2;
          later(() => {
            const c = center($(".candle", el));
            confetti({ particleCount: 160, spread: 110, startVelocity: 42, origin: { x: c.x / innerWidth, y: c.y / innerHeight } });
            later(() => confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } }), 200);
            later(() => confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } }), 350);
            Music.chime();
            const h = $(".cake-hint", el);
            h.classList.add("swap");
            later(() => { h.textContent = "Yay! Wish sent ✨"; h.classList.remove("swap"); }, 250);
          }, 900);
          later(() => current === 4 && go(5), 4400);
        } else if (step === 2) go(5);
      });
    },
  };

  /* ---------- 5. Balloons ---------- */
  const BALLOONS = [
    ["#f9a8d4", "#db2777"],
    ["#c4b5fd", "#7c3aed"],
    ["#86efac", "#16a34a"],
    ["#fde68a", "#d97706"],
  ];
  S[5] = {
    html: () => `
    <section class="stage s5" data-stage="5">
      <div class="stage-inner">
        <h2 class="title-light">Pop the balloons 🎈</h2>
        <p class="sub-light">${C.reasons.length} reasons are waiting inside. One pop at a time.</p>
        <div class="balloons">
          ${C.reasons.map((_, i) => {
            const [c1, c2] = BALLOONS[i % BALLOONS.length];
            return `<button class="balloon-slot" style="--c1:${c1};--c2:${c2};--d:${(i * 0.55).toFixed(2)}s" aria-label="Pop balloon ${i + 1}">
              <span class="balloon"></span>
              <svg class="b-string" viewBox="0 0 20 80" aria-hidden="true"><path d="M10 0c-6 12 6 22 0 34s6 24 0 46" stroke="rgba(255,255,255,.45)" stroke-width="1.4" fill="none"/></svg>
            </button>`;
          }).join("")}
        </div>
        <div class="reasons"></div>
        <button class="pill reveal-btn" id="bNext">Keep going 💙</button>
      </div>
    </section>`,
    init(el) {
      let n = 0;
      $$(".balloon-slot", el).forEach((slot) => {
        slot.addEventListener("click", () => {
          if (slot.classList.contains("popped")) return;
          slot.classList.add("popped");
          slot.disabled = true;
          Music.pop();
          const c = center($(".balloon", slot));
          const col = getComputedStyle(slot).getPropertyValue("--c1").trim();
          const col2 = getComputedStyle(slot).getPropertyValue("--c2").trim();
          burst(c.x, c.y, [col, col2, "#ffffff", "#fde68a"], 20, 110);
          n++;
          const card = document.createElement("div");
          card.className = "reason-card";
          card.style.setProperty("--accent", col);
          card.innerHTML = `<span class="reason-no">Reason no. ${n}</span><p>${esc(C.reasons[n - 1])}</p>`;
          $(".reasons", el).appendChild(card);
          requestAnimationFrame(() => card.classList.add("in"));
          later(() => card.scrollIntoView({ behavior: "smooth", block: "nearest" }), 150);
          if (n === C.reasons.length) {
            later(() => {
              confetti({ particleCount: 80, spread: 90, origin: { y: 0.7 } });
              $(".balloons", el).classList.add("done");
              const b = $("#bNext", el);
              b.classList.add("show");
              b.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }, 700);
          }
        });
      });
      $("#bNext", el).addEventListener("click", () => go(6));
    },
  };

  /* ---------- 6. Polaroid carousel ---------- */
  S[6] = {
    html: () => `
    <section class="stage s6" data-stage="6">
      <div class="ambient"></div>
      <div class="stage-inner">
        <h2 class="title-light">A few of my favourite frames 📸</h2>
        <p class="sub-light">Swipe through →</p>
        <div class="carousel">
          <button class="nav prev" aria-label="Previous photo">‹</button>
          <div class="track">
            ${C.photos.map((p, i) => `
              <figure class="polaroid" style="--tilt:${i % 2 ? 3.5 : -3.5}deg">
                <div class="photo"><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" draggable="false"/></div>
                <figcaption>${esc(p.caption)}</figcaption>
              </figure>`).join("")}
          </div>
          <button class="nav next" aria-label="Next photo">›</button>
        </div>
        <div class="dots">${C.photos.map((_, i) => `<button aria-label="Photo ${i + 1}"></button>`).join("")}</div>
        <button class="pill" id="pNext">Keep going ✨</button>
      </div>
    </section>`,
    init(el) {
      const track = $(".track", el);
      const cards = $$(".polaroid", el);
      const dots = $$(".dots button", el);
      $$("img", el).forEach((img) =>
        img.addEventListener("error", () => {
          img.parentElement.classList.add("missing");
          img.parentElement.innerHTML = `<span>📷<br/>Add photo:<br/><code>${esc(img.getAttribute("src"))}</code></span>`;
        })
      );
      let raf = 0;
      const update = () => {
        raf = 0;
        const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
        let best = 0, bestD = Infinity;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = (r.left + r.width / 2 - mid) / r.width;
          const a = Math.min(Math.abs(d), 1.4);
          c.style.setProperty("--ry", `${(-d * 22).toFixed(2)}deg`);
          c.style.setProperty("--s", (1 - Math.min(a, 1) * 0.12).toFixed(3));
          c.style.setProperty("--k", Math.min(a, 1).toFixed(3));
          if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        });
        dots.forEach((d, i) => d.classList.toggle("on", i === best));
        cards.forEach((c, i) => c.classList.toggle("active", i === best));
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
      track.addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      const goTo = (i) => {
        const c = cards[Math.max(0, Math.min(cards.length - 1, i))];
        track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2, behavior: "smooth" });
      };
      const active = () => cards.findIndex((c) => c.classList.contains("active"));
      $(".prev", el).addEventListener("click", () => goTo(active() - 1));
      $(".next", el).addEventListener("click", () => goTo(active() + 1));
      dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
      cards.forEach((c, i) => c.addEventListener("click", () => goTo(i)));
      $("#pNext", el).addEventListener("click", () => go(7));
      this._update = update;
    },
    enter(el) {
      const track = $(".track", el);
      track.scrollLeft = 0;
      requestAnimationFrame(() => this._update && this._update());
    },
  };

  /* ---------- 7. Envelope + letter ---------- */
  S[7] = {
    html: () => `
    <section class="stage s7" data-stage="7">
      <div class="stage-inner">
        <h2 class="title-light">Before this ends, ${NAME}...</h2>
        <p class="sub-light">A letter from ${SENDER} is waiting inside.</p>
        <div class="env-area">
          <button class="envelope" aria-label="Open the letter">
            <span class="env-back"></span>
            <span class="env-paper"></span>
            <span class="env-front"></span>
            <span class="env-flap"></span>
            <span class="seal">${esc(C.senderInitial)}</span>
          </button>
          <p class="hint light env-hint">Open when you are ready 💌</p>
        </div>
        <div class="letter">
          <div class="paper"><p class="letter-text"><span class="typed"></span><span class="caret"></span></p></div>
          <p class="skip-hint">tap the letter to show it all</p>
        </div>
        <button class="pill reveal-btn" id="lNext">Keep going</button>
      </div>
    </section>`,
    init(el) {
      const env = $(".envelope", el);
      const L = C.letter;
      const text = [L.greeting, "", ...L.body.flatMap((p) => [p, ""]), L.signoff, L.signature].join("\n");
      const typed = $(".typed", el), paper = $(".paper", el);
      let i = 0, done = false;

      const finish = () => {
        if (done) return;
        done = true;
        typed.textContent = text;
        el.classList.add("typed-done");
        later(() => $("#lNext", el).classList.add("show"), 300);
      };
      const type = () => {
        if (done) return;
        i++;
        typed.textContent = text.slice(0, i);
        if (paper.scrollHeight > paper.clientHeight) paper.scrollTop = paper.scrollHeight;
        if (i >= text.length) return finish();
        const ch = text[i - 1];
        later(type, ch === "\n" ? 160 : ".,—!".includes(ch) ? 140 : 26);
      };

      env.addEventListener("click", () => {
        if (el.classList.contains("open")) return;
        el.classList.add("open");
        Music.chime();
        later(() => el.classList.add("lift"), 700);
        later(() => el.classList.add("reading"), 1700);
        later(type, 2500);
      });
      paper.addEventListener("click", finish);
      $("#lNext", el).addEventListener("click", () => go(8));
    },
  };

  /* ---------- 8. Finale ---------- */
  let finaleTimer = null;
  S[8] = {
    html: () => `
    <section class="stage s8" data-stage="8">
      <div class="stars"></div>
      <div class="stage-inner">
        <h1 class="hb">HAPPY BIRTHDAY</h1>
        <p class="hb-name">${NAME}!</p>
        <div class="teddy">${teddySVG}</div>
        <p class="sub-light">Made with love, just for you — ${NAME} 💖</p>
        <button class="pill glow" id="thanks">Say thanks to ${SENDER}!</button>
        <button class="text-btn" id="replay">Replay ✨</button>
      </div>
    </section>`,
    init(el) {
      sprinkleStars($(".stars", el), 60);
      $("#thanks", el).addEventListener("click", openModal);
      $("#replay", el).addEventListener("click", replay);
    },
    enter() {
      confetti({ particleCount: 180, spread: 120, startVelocity: 50, origin: { y: 0.55 } });
      Music.chime();
      if (reduceMotion) return;
      clearInterval(finaleTimer);
      finaleTimer = setInterval(() => {
        confetti({ particleCount: 3, angle: 270, spread: 80, startVelocity: 4, gravity: 0.55, ticks: 520, scalar: 0.9, drift: rand(-0.6, 0.6), origin: { x: Math.random(), y: -0.05 } });
      }, 140);
    },
    leave() { clearInterval(finaleTimer); },
  };

  /* ---------- thank-you modal ---------- */
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="mTitle">
      <button class="modal-x" aria-label="Close">×</button>
      <div class="modal-emoji">💌</div>
      <h3 id="mTitle">Send ${SENDER} a little thank-you</h3>
      <textarea rows="4" aria-label="Your message">${esc(C.thanks.message)}</textarea>
      <div class="modal-actions">
        <a class="pill wa" target="_blank" rel="noopener">WhatsApp</a>
        <a class="pill sms">Text message</a>
        <button class="pill ghost copy">Copy</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  const phone = String(C.thanks.phone || "").replace(/\D/g, "");
  const refreshLinks = () => {
    const msg = encodeURIComponent($("textarea", modal).value);
    $(".wa", modal).href = `https://wa.me/${phone}?text=${msg}`;
    $(".sms", modal).href = `sms:${phone}?&body=${msg}`;
  };
  $("textarea", modal).addEventListener("input", refreshLinks);
  $(".copy", modal).addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText($("textarea", modal).value); e.target.textContent = "Copied ✓"; }
    catch { $("textarea", modal).select(); }
    setTimeout(() => (e.target.textContent = "Copy"), 1600);
  });
  const closeModal = () => { modal.classList.remove("in"); setTimeout(() => (modal.hidden = true), 300); };
  $(".modal-x", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  function openModal() {
    refreshLinks();
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("in"));
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, shapes: ["circle"], colors: ["#f472b6", "#fb7185", "#fde68a"] });
  }

  /* ---------- mute button ---------- */
  const muteBtn = $("#muteBtn");
  function showMute() { muteBtn.hidden = false; requestAnimationFrame(() => muteBtn.classList.add("in")); }
  muteBtn.addEventListener("click", () => {
    const m = Music.toggle();
    muteBtn.classList.toggle("muted", m);
    muteBtn.setAttribute("aria-label", m ? "Unmute music" : "Mute music");
  });

  /* ---------- engine ---------- */
  function go(n) {
    const prev = $(".stage.active");
    const next = $(`.stage[data-stage="${n}"]`);
    if (!next || prev === next) return;
    if (prev) {
      prev.classList.remove("active");
      S[+prev.dataset.stage].leave?.(prev);
    }
    next.scrollTop = 0;
    next.classList.add("active");
    current = n;
    document.body.dataset.stage = n;
    S[n].enter?.(next);
  }

  function build(n) {
    const tmp = document.createElement("div");
    tmp.innerHTML = S[n].html().trim();
    const el = tmp.firstElementChild;
    const old = $(`.stage[data-stage="${n}"]`);
    old ? old.replaceWith(el) : app.appendChild(el);
    S[n].init?.(el);
    return el;
  }

  function replay() {
    clearTimers();
    S[8].leave();
    go(1);
    // rebuild the rest while stage 1 is showing, so every interaction is fresh
    later(() => { for (let n = 2; n <= 8; n++) build(n); }, 1000);
  }

  // keyboard: Enter/Space acts as "tap anywhere" on stages 3 & 4
  addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && (current === 3 || current === 4) && document.activeElement === document.body) {
      e.preventDefault();
      $(`.stage[data-stage="${current}"]`).click();
    }
  });

  for (let n = 1; n <= 8; n++) build(n);
  // quick preview while editing: index.html#5 opens stage 5 directly
  const start = parseInt(location.hash.slice(1), 10);
  go(start >= 1 && start <= 8 ? start : 1);
})();
