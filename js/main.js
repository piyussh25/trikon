(() => {
  const $ = id => document.getElementById(id);
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 0. Welcome Read More Toggle (NSS NSUT Cell Pattern) ---------- */
  const readMoreBtn = $('readMoreBtn');
  const collapsiblePillars = $('collapsiblePillars');
  if (readMoreBtn && collapsiblePillars) {
    readMoreBtn.onclick = () => {
      const open = collapsiblePillars.classList.toggle('open');
      readMoreBtn.setAttribute('aria-expanded', String(open));
      readMoreBtn.textContent = open ? 'Read Less' : 'Read More';
    };
  }

  /* ---------- Helper: Viewport-aware animation runner ---------- */
  function observeLoop(target, step) {
    if (!target || !window.requestAnimationFrame) return { setPaused: () => {} };
    let visible = false;
    let paused = false;
    let raf = 0;

    const tick = now => {
      if (!visible || paused || calm) {
        raf = 0;
        return;
      }
      step(now);
      raf = requestAnimationFrame(tick);
    };

    const ensure = () => {
      if (visible && !paused && !calm && !raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        ensure();
      }, { threshold: 0.02 }).observe(target);
    } else {
      visible = true;
      ensure();
    }

    return {
      setPaused(val) {
        paused = val;
        ensure();
      },
      isPaused() {
        return paused;
      }
    };
  }

  /* ---------- 1. Hero Subtle Geometric Field (#hero-bg) ---------- */
  const heroBg = $('hero-bg');
  if (heroBg && !calm) {
    const ctx = heroBg.getContext('2d');
    const resizeBg = () => {
      const r = heroBg.getBoundingClientRect();
      heroBg.width = Math.max(320, Math.round(r.width));
      heroBg.height = Math.max(240, Math.round(r.height));
    };
    resizeBg();
    window.addEventListener('resize', resizeBg, { passive: true });

    const N = 26;
    const pts = Array.from({ length: N }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00032,
      vy: (Math.random() - 0.5) * 0.00032,
      r: i % 5 === 0 ? 2.2 : 1.4,
      accent: i % 7 === 0 ? '#E58A3C' : i % 9 === 0 ? '#2B936A' : '#DFBA63'
    }));

    observeLoop(heroBg, () => {
      const w = heroBg.width;
      const h = heroBg.height;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < N; i++) {
        const p = pts[i];
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
      }

      ctx.lineWidth = 0.7;
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = (pts[i].x - pts[j].x) * w;
          const dy = (pts[i].y - pts[j].y) * h;
          const d = Math.hypot(dx, dy);
          if (d < 170) {
            ctx.strokeStyle = `rgba(223, 186, 99, ${((1 - d / 170) * 0.16).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x * w, pts[i].y * h);
            ctx.lineTo(pts[j].x * w, pts[j].y * h);
            ctx.stroke();
          }
        }
      }

      pts.forEach(p => {
        ctx.fillStyle = p.accent;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- 2. Sierpinski Triangle Chaos Game (#s) ---------- */
  const s = $('s');
  if (s) {
    const c = s.getContext('2d');
    const DEFAULT_V = [[460, 52], [72, 764], [848, 764]];
    let V = DEFAULT_V.map(v => [...v]);
    let P = [460, 410];
    let count = 0;
    let drag = -1;
    const countEl = $('s-count');

    function drawGuide() {
      c.save();
      c.strokeStyle = 'rgba(223, 186, 99, 0.18)';
      c.lineWidth = 1.5;
      c.setLineDash([6, 6]);
      c.beginPath();
      c.moveTo(V[0][0], V[0][1]);
      c.lineTo(V[1][0], V[1][1]);
      c.lineTo(V[2][0], V[2][1]);
      c.closePath();
      c.stroke();
      c.restore();

      V.forEach((v, idx) => {
        c.beginPath();
        c.arc(v[0], v[1], 20, 0, Math.PI * 2);
        c.fillStyle = 'rgba(223, 186, 99, 0.14)';
        c.fill();

        c.beginPath();
        c.arc(v[0], v[1], 9, 0, Math.PI * 2);
        c.fillStyle = idx === 0 ? '#E58A3C' : idx === 1 ? '#DFBA63' : '#2B936A';
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = '#F4EFE6';
        c.stroke();
      });
    }

    function dots(k) {
      const limit = 32000;
      while (k-- && count < limit) {
        const idx = (Math.random() * 3) | 0;
        const v = V[idx];
        P = [(P[0] + v[0]) / 2, (P[1] + v[1]) / 2];
        c.fillStyle = idx === 0 ? 'rgba(229, 138, 60, 0.85)' : idx === 1 ? 'rgba(223, 186, 99, 0.9)' : 'rgba(244, 239, 230, 0.82)';
        c.fillRect(P[0], P[1], 2.4, 2.4);
        count++;
      }
      if (countEl) countEl.textContent = count.toLocaleString('en-IN');
    }

    function reset(fillInstant = calm) {
      c.clearRect(0, 0, 920, 820);
      count = 0;
      P = [...V[0]];
      drawGuide();
      if (fillInstant) dots(28000);
      else if (countEl) countEl.textContent = '0';
    }

    const at = e => {
      const r = s.getBoundingClientRect();
      return [(e.clientX - r.left) * 920 / r.width, (e.clientY - r.top) * 820 / r.height];
    };

    s.onpointerdown = e => {
      const [x, y] = at(e);
      drag = V.findIndex(v => Math.hypot(v[0] - x, v[1] - y) < 75);
      if (drag >= 0) s.setPointerCapture(e.pointerId);
    };

    s.onpointermove = e => {
      if (drag < 0) return;
      V[drag] = at(e).map((n, i) => Math.max(24, Math.min(n, i ? 792 : 896)));
      reset(false);
      dots(4500);
    };

    s.onpointerup = s.onpointercancel = () => {
      drag = -1;
    };

    s.addEventListener('touchstart', e => {
      const [x, y] = at(e.touches[0]);
      if (V.some(v => Math.hypot(v[0] - x, v[1] - y) < 75)) e.preventDefault();
    }, { passive: false });

    reset();
    const sierpinskiLoop = observeLoop(s, () => {
      if (count < 32000) dots(160);
    });

    const resetBtn = $('s-reset');
    if (resetBtn) {
      resetBtn.onclick = () => {
        V = DEFAULT_V.map(v => [...v]);
        reset();
      };
    }

    const pauseBtn = $('s-pause');
    if (pauseBtn) {
      pauseBtn.onclick = () => {
        const next = !sierpinskiLoop.isPaused();
        sierpinskiLoop.setPaused(next);
        pauseBtn.textContent = next ? 'Resume' : 'Pause';
      };
    }
  }

  /* ---------- 3. Interactive "Why TRIKON?" Triangle ---------- */
  const pickNodes = document.querySelectorAll('.pick g[data-t]');
  const forceTabs = document.querySelectorAll('.force-tab[data-idx]');
  const ftEl = $('ft');
  const fdEl = $('fd');
  const fNumEl = $('f-num');

  function selectForce(idx) {
    pickNodes.forEach((o, i) => o.setAttribute('aria-pressed', String(i === idx)));
    forceTabs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === idx)));
    const target = pickNodes[idx];
    if (target && ftEl && fdEl) {
      ftEl.textContent = target.dataset.t;
      fdEl.textContent = target.dataset.d;
    }
    if (fNumEl) {
      fNumEl.textContent = `0${idx + 1} / 03 · Pillar`;
    }
  }

  pickNodes.forEach((g, idx) => {
    g.onclick = () => selectForce(idx);
    g.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectForce(idx);
      }
    };
  });
  forceTabs.forEach((btn, idx) => {
    btn.onclick = () => selectForce(idx);
  });

  /* ---------- 4. Interactive "What We Do" Tiles ---------- */
  document.querySelectorAll('.tiles button').forEach(btn => {
    btn.onclick = () => {
      const next = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(next));
      const cue = btn.querySelector('.tile-cue');
      if (cue) cue.textContent = next ? 'Tap to close −' : 'Explore +';
    };

    btn.addEventListener('pointermove', e => {
      if (calm || e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      btn.style.setProperty('--x', px + 'px');
      btn.style.setProperty('--y', py + 'px');
      btn.style.transform = `perspective(800px) rotateX(${(0.5 - py / r.height) * 6}deg) rotateY(${(px / r.width - 0.5) * 6}deg) translateY(-3px)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
      btn.style.removeProperty('--x');
      btn.style.removeProperty('--y');
    });
  });

  /* ---------- 5. Scroll-Driven Spiral & Phyllotaxis Journey ---------- */
  const jr = document.querySelector('.journey[data-journey="spiral"]');
  const sp = $('sp');
  const cap = $('cap');
  const rot = $('rot');
  const dotsBox = $('dots');

  if (jr && sp && cap && rot && dotsBox) {
    let d = '';
    for (let i = 0; i <= 600; i++) {
      const t = (i / 600) * 8 * Math.PI;
      const r = 2 * Math.exp(t * 0.182);
      d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
    }
    sp.setAttribute('d', d);
    const len = sp.getTotalLength();
    sp.style.strokeDasharray = len;

    const phylloDots = [...Array(36)].map((_, i) => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      const a = i * 2.399963;
      const r = 32 * Math.sqrt(i);
      c.setAttribute('cx', (r * Math.cos(a)).toFixed(1));
      c.setAttribute('cy', (r * Math.sin(a)).toFixed(1));
      c.setAttribute('r', (2.6 + i / 13).toFixed(1));
      if (i % 6 === 0) c.setAttribute('fill', '#E58A3C');
      dotsBox.append(c);
      return c;
    });

    const words = [
      'It starts with a point.',
      'Then a pattern appears.',
      'Patterns connect ideas.',
      'Ideas find direction.'
    ];
    const stepBars = jr.querySelectorAll('.journey-step');

    const updateSpiral = () => {
      const b = jr.getBoundingClientRect();
      const denom = Math.max(1, b.height - window.innerHeight);
      const p = calm ? 1 : Math.max(0, Math.min(1, -b.top / denom));

      sp.style.strokeDashoffset = len * (1 - p);
      rot.setAttribute('transform', `rotate(${(p * 180).toFixed(2)})`);
      phylloDots.forEach((c, i) => {
        c.style.opacity = i < p * 36 ? '0.88' : '0';
      });

      const idx = Math.min(3, (p * 4) | 0);
      if (cap.textContent !== words[idx]) cap.textContent = words[idx];
      stepBars.forEach((bar, i) => bar.classList.toggle('active', i <= idx));
    };

    window.addEventListener('scroll', updateSpiral, { passive: true });
    window.addEventListener('resize', updateSpiral, { passive: true });
    updateSpiral();
  }

  /* ---------- 6. Scroll-Driven Particle Morph (#morph) ---------- */
  const morphSec = $('morph');
  if (morphSec) {
    const canvas = morphSec.querySelector('canvas');
    const x = canvas.getContext('2d');
    const nameEl = morphSec.querySelector('h2');
    const pills = morphSec.querySelectorAll('.shape-pill');
    const N = 960;
    const T = Math.PI * 2;
    const tri = [[400, 90], [728, 660], [72, 660]];

    const shapes = [
      ['Triangle', i => {
        const u = (i / N) * 3;
        const k = u | 0;
        const f = u - k;
        const a = tri[k];
        const b = tri[(k + 1) % 3];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }],
      ['Sunflower', i => {
        const r = 11.2 * Math.sqrt(i);
        const t = i * 2.399963;
        return [400 + r * Math.cos(t), 400 + r * Math.sin(t)];
      }],
      ['Rose curve', i => {
        const t = (i / N) * T;
        const r = 340 * Math.cos(4 * t);
        return [400 + r * Math.cos(t), 400 + r * Math.sin(t)];
      }],
      ['Infinity', i => {
        const t = (i / N) * T;
        const q = 1 + Math.sin(t) ** 2;
        return [400 + (350 * Math.cos(t)) / q, 400 + (350 * Math.sin(t) * Math.cos(t)) / q];
      }]
    ];

    const P = shapes.map(v => [...Array(N)].map((_, i) => v[1](i)));

    const drawMorph = () => {
      const b = morphSec.getBoundingClientRect();
      const denom = Math.max(1, b.height - window.innerHeight);
      const raw = calm ? 0 : Math.max(0, Math.min(1, -b.top / denom)) * 3;
      const k = Math.min(2, raw | 0);
      let f = Math.max(0, Math.min(1, (raw - k - 0.18) / 0.64));
      f = f * f * (3 - 2 * f);

      x.clearRect(0, 0, 800, 800);
      for (let i = 0; i < N; i++) {
        const a = P[k][i];
        const c = P[k + 1][i];
        const px = a[0] + (c[0] - a[0]) * f;
        const py = a[1] + (c[1] - a[1]) * f;
        x.fillStyle = i % 12 === 0 ? '#E58A3C' : i % 17 === 0 ? '#2B936A' : '#DFBA63';
        x.fillRect(px - 2.1, py - 2.1, 4.2, 4.2);
      }

      const activeIdx = f > 0.5 ? k + 1 : k;
      if (nameEl.textContent !== shapes[activeIdx][0]) {
        nameEl.textContent = shapes[activeIdx][0];
      }
      pills.forEach((pill, i) => pill.classList.toggle('active', i === activeIdx));
    };

    window.addEventListener('scroll', drawMorph, { passive: true });
    window.addEventListener('resize', drawMorph, { passive: true });
    drawMorph();
  }

  /* ---------- 7. Lorenz Attractor (.lorenz canvas) ---------- */
  const lzCanvas = document.querySelector('.lorenz canvas');
  if (lzCanvas) {
    const x = lzCanvas.getContext('2d');
    const pts = [];
    let a = 0.1, b = 0, d = 0;
    for (let i = 0; i < 4000; i++) {
      const dx = 10 * (b - a);
      const dy = a * (28 - d) - b;
      const dz = a * b - (8 / 3) * d;
      a += dx * 0.008;
      b += dy * 0.008;
      d += dz * 0.008;
      pts.push([a, b, d - 25]);
    }

    let turn = 0.35;
    let last = null;
    let shown = calm ? 4000 : 200;

    function drawLorenz() {
      x.clearRect(0, 0, 1000, 640);
      const cs = Math.cos(turn);
      const sn = Math.sin(turn);
      x.lineWidth = 1.4;

      for (let i = 1; i < shown; i++) {
        const p = pts[i - 1];
        const q = pts[i];
        const ratio = i / 4000;
        const hue = 36 + ratio * 115; // antique gold -> saffron -> emerald
        const light = 54 + ratio * 12;
        x.strokeStyle = `hsla(${hue.toFixed(0)}, 68%, ${light.toFixed(0)}%, 0.78)`;
        x.beginPath();
        x.moveTo(500 + (p[0] * cs - p[1] * sn) * 13.5, 330 - p[2] * 12);
        x.lineTo(500 + (q[0] * cs - q[1] * sn) * 13.5, 330 - q[2] * 12);
        x.stroke();
      }
    }

    lzCanvas.onpointerdown = e => {
      last = e.clientX;
      lzCanvas.setPointerCapture(e.pointerId);
    };
    lzCanvas.onpointermove = e => {
      if (last === null) return;
      turn += (e.clientX - last) * 0.01;
      last = e.clientX;
      drawLorenz();
    };
    lzCanvas.onpointerup = lzCanvas.onpointercancel = () => {
      last = null;
    };

    drawLorenz();
    const lorenzLoop = observeLoop(lzCanvas, () => {
      shown = Math.min(4000, shown + 18);
      if (last === null) turn += 0.0038;
      drawLorenz();
    });

    const lzReset = $('lz-reset');
    if (lzReset) {
      lzReset.onclick = () => {
        turn = 0.35;
        shown = calm ? 4000 : 120;
        drawLorenz();
      };
    }

    const lzPause = $('lz-pause');
    if (lzPause) {
      lzPause.onclick = () => {
        const next = !lorenzLoop.isPaused();
        lorenzLoop.setPaused(next);
        lzPause.textContent = next ? 'Resume' : 'Pause';
      };
    }
  }
})();
