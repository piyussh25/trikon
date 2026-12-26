(() => {
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  function observeLoop(canvas, step) {
    if (!canvas || !window.requestAnimationFrame) return { setPaused: () => {}, isPaused: () => false };
    let visible = false;
    let paused = false;
    let raf = 0;

    const tick = () => {
      if (!visible || paused || calm) {
        raf = 0;
        return;
      }
      step();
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
      }, { threshold: 0.02 }).observe(canvas);
    } else {
      visible = true;
      ensure();
    }

    return {
      setPaused(v) {
        paused = v;
        ensure();
      },
      isPaused() {
        return paused;
      }
    };
  }

  /* ---------- 1. Times Table on a Circle (#tt on index.html) ---------- */
  if ($('tt')) {
    const x = $('tt').getContext('2d');
    const N = 240;
    let k = 2;
    const kEl = $('tt-k');
    const pt = i => [
      350 + 322 * Math.cos((i / N) * Math.PI * 2 + Math.PI),
      350 + 322 * Math.sin((i / N) * Math.PI * 2 + Math.PI)
    ];

    const draw = () => {
      x.clearRect(0, 0, 700, 700);

      x.strokeStyle = 'rgba(11, 27, 52, 0.14)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(350, 350, 322, 0, Math.PI * 2);
      x.stroke();

      x.strokeStyle = 'rgba(11, 27, 52, 0.36)';
      x.lineWidth = 1.1;
      x.beginPath();
      for (let i = 0; i < N; i++) {
        const a = pt(i);
        const b = pt((i * k) % N);
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
      }
      x.stroke();

      if (kEl) kEl.textContent = `k = ${k.toFixed(2)}`;
    };

    draw();
    const ttLoop = observeLoop($('tt'), () => {
      k = k > 12 ? 2 : k + 0.004;
      draw();
    });

    const ttPause = $('tt-pause');
    if (ttPause) {
      ttPause.onclick = () => {
        const next = !ttLoop.isPaused();
        ttLoop.setPaused(next);
        ttPause.textContent = next ? 'Resume' : 'Pause';
      };
    }
  }

  /* ---------- 2. Mandelbrot Set (#mb on lab.html) ---------- */
  if ($('mb')) {
    const c = $('mb');
    const x = c.getContext('2d');
    const zoomEl = $('mb-zoom');
    let cx = -0.6;
    let cy = 0;
    let w = 3.4;

    const draw = () => {
      const im = x.createImageData(600, 450);
      const max = Math.min(480, Math.round(120 + 36 * Math.log2(3.4 / w)));
      for (let j = 0; j < 450; j++) {
        for (let i = 0; i < 600; i++) {
          const a = cx + (i / 600 - 0.5) * w;
          const b = cy + (j / 450 - 0.5) * w * 0.75;
          let u = 0, v = 0, n = 0;
          while (n < max && u * u + v * v < 4) {
            const t = u * u - v * v + a;
            v = 2 * u * v + b;
            u = t;
            n++;
          }
          const o = (j * 600 + i) * 4;
          if (n === max) {
            im.data[o] = 7;
            im.data[o + 1] = 18;
            im.data[o + 2] = 36;
          } else {
            const s = Math.sqrt(n / max);
            im.data[o] = Math.round(11 + 225 * Math.min(1, s * 1.45));
            im.data[o + 1] = Math.round(27 + 165 * s);
            im.data[o + 2] = Math.round(52 + 80 * s * s);
          }
          im.data[o + 3] = 255;
        }
      }
      x.putImageData(im, 0, 0);
      if (zoomEl) zoomEl.textContent = `${(3.4 / w).toFixed(1)}×`;
    };

    c.onclick = e => {
      const r = c.getBoundingClientRect();
      cx += ((e.clientX - r.left) / r.width - 0.5) * w;
      cy += ((e.clientY - r.top) / r.height - 0.5) * w * 0.75;
      w = Math.max(w / 3, 1e-12);
      draw();
    };

    $('mr').onclick = () => {
      cx = -0.6;
      cy = 0;
      w = 3.4;
      draw();
    };
    draw();
  }

  /* ---------- 3. Triple Double Pendulum Chaos (#dp on lab.html) ---------- */
  if ($('dp')) {
    const x = $('dp').getContext('2d');
    const col = ['#DFBA63', '#E58A3C', '#2B936A'];
    let S, T;

    const reset = () => {
      S = [0, 1, 2].map(i => [2.2 + i * 0.001, 2.5, 0, 0]);
      T = [[], [], []];
    };

    const f = ([a, b, p, q]) => {
      const d = a - b;
      const D = 3 - Math.cos(2 * d);
      const g = 9.8;
      return [
        p,
        q,
        (-3 * g * Math.sin(a) - g * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (q * q + p * p * Math.cos(d))) / D,
        (2 * Math.sin(d) * (2 * p * p + 2 * g * Math.cos(a) + q * q * Math.cos(d))) / D
      ];
    };

    const add = (s, k, h) => s.map((v, i) => v + k[i] * h);
    const step = (s, h) => {
      const a = f(s);
      const b = f(add(s, a, h / 2));
      const c = f(add(s, b, h / 2));
      const d = f(add(s, c, h));
      return s.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
    };

    const draw = () => {
      x.clearRect(0, 0, 600, 600);
      x.strokeStyle = 'rgba(223, 186, 99, 0.14)';
      x.lineWidth = 1;
      x.beginPath();
      x.arc(300, 300, 280, 0, Math.PI * 2);
      x.stroke();

      S.forEach((s, n) => {
        for (let i = 0; i < 4; i++) s = step(s, 0.005);
        S[n] = s;
        const a = 300 + 140 * Math.sin(s[0]);
        const b = 300 + 140 * Math.cos(s[0]);
        const c = a + 140 * Math.sin(s[1]);
        const d = b + 140 * Math.cos(s[1]);
        T[n].push([c, d]);
        if (T[n].length > 90) T[n].shift();

        x.strokeStyle = col[n];
        x.fillStyle = col[n];
        x.globalAlpha = 0.45;
        x.lineWidth = 2;
        x.beginPath();
        T[n].forEach((p, idx) => (idx ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
        x.stroke();

        x.globalAlpha = 1;
        x.beginPath();
        x.moveTo(300, 300);
        x.lineTo(a, b);
        x.lineTo(c, d);
        x.stroke();

        x.beginPath();
        x.arc(c, d, 7.5, 0, Math.PI * 2);
        x.fill();
      });
    };

    reset();
    $('pr').onclick = () => {
      reset();
      draw();
    };
    draw();
    const dpLoop = observeLoop($('dp'), draw);
    const dpPause = $('dp-pause');
    if (dpPause) {
      dpPause.onclick = () => {
        const next = !dpLoop.isPaused();
        dpLoop.setPaused(next);
        dpPause.textContent = next ? 'Resume' : 'Pause';
      };
    }
  }

  /* ---------- 4. Barnsley Fern (#fern on lab.html) ---------- */
  if ($('fern')) {
    const x = $('fern').getContext('2d');
    const col = ['#FFFFFF', '#6CD08E', '#DFBA63', '#E58A3C'];
    const P = [];
    let p = 0, q = 0;
    let shown = calm ? 20000 : 0;
    let pick = -1;

    for (let i = 0; i < 20000; i++) {
      const r = Math.random();
      const k = r < 0.01 ? 0 : r < 0.86 ? 1 : r < 0.93 ? 2 : 3;
      [p, q] = k === 0
        ? [0, 0.16 * q]
        : k === 1
          ? [0.85 * p + 0.04 * q, -0.04 * p + 0.85 * q + 1.6]
          : k === 2
            ? [0.2 * p - 0.26 * q, 0.23 * p + 0.22 * q + 1.6]
            : [-0.15 * p + 0.28 * q, 0.26 * p + 0.24 * q + 0.44];
      P.push([300 + p * 105, 690 - q * 67, k]);
    }

    const draw = () => {
      x.clearRect(0, 0, 600, 700);
      for (let i = 0; i < shown; i++) {
        const [a, b, k] = P[i];
        x.globalAlpha = pick < 0 || pick === k ? 0.92 : 0.12;
        x.fillStyle = col[k];
        const z = k ? 1.8 : 4;
        x.fillRect(a, b, z, z);
      }
      x.globalAlpha = 1;
      $('count').textContent = shown.toLocaleString('en-IN');
    };

    const rules = document.querySelectorAll('#rules button');
    rules.forEach((btn, k) => {
      btn.onclick = () => {
        pick = pick === k ? -1 : k;
        rules.forEach((o, i) => o.setAttribute('aria-pressed', String(i === pick)));
        draw();
      };
    });

    $('again').onclick = () => {
      shown = calm ? 20000 : 0;
      draw();
    };

    draw();
    if (!calm) {
      observeLoop($('fern'), () => {
        if (shown < 20000) {
          shown = Math.min(20000, shown + Math.max(4, shown >> 5));
          draw();
        }
      });
    }
  }
})();
