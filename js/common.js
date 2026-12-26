(() => {
  window.addEventListener('pageshow', () => {
    document.querySelectorAll('.trikon-transition-overlay').forEach(el => el.remove());
  });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    if (!href.includes('.html')) return;
    e.preventDefault();
    const ov = document.createElement('div');
    ov.className = 'trikon-transition-overlay';
    ov.innerHTML = '<img src="assets/logo.png" alt="TRIKON">';
    document.body.append(ov);
    setTimeout(() => {
      ov.remove();
      location.href = href;
    }, 400);
  });
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const here = location.pathname.split('/').pop() || 'index.html';

  /* ---------- 1. Populate Dynamic Content from SITE (js/config.js) ---------- */
  const el = (tag, text, parent, cls) => {
    const e = document.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.append(e);
    return e;
  };

  const makeLink = (text, url, parent, cls) => {
    const a = el('a', text, parent, cls);
    a.href = url;
    if (!url.startsWith('mailto:') && !url.startsWith('tel:')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  };

  function populateCards(id, list, fill) {
    const sec = document.getElementById(id);
    if (!sec || !Array.isArray(list) || !list.length) return;
    sec.hidden = false;
    const box = sec.querySelector('.cards');
    if (!box) return;
    box.textContent = '';
    list.forEach((item, idx) => {
      const card = el('article', '', box);
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--d', `${(idx % 4) * 70}ms`);
      fill(item, card);
    });
  }

  if (typeof SITE !== 'undefined') {
    let allEvents = Array.isArray(SITE.events) ? SITE.events : [];
    try {
      const rawEv = localStorage.getItem('trikon_admin_events');
      if (rawEv !== null) allEvents = JSON.parse(rawEv);
    } catch (e) {}

    populateCards('events', allEvents, (x, a) => {
      const idx = allEvents.indexOf(x);
      const head = el('div', '', a, 'event-card-head');
      el('h3', x.title, head);
      if (x.date) el('span', x.date, head, 'event-date');
      if (x.text) el('p', x.text, a);
      const foot = el('div', '', a, 'card-foot');
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'view-all-events-button';
      viewBtn.style.border = 'none';
      viewBtn.style.cursor = 'pointer';
      viewBtn.textContent = 'View Event →';
      viewBtn.onclick = () => {
        const ov = document.createElement('div');
        ov.className = 'trikon-transition-overlay';
        ov.innerHTML = '<img src="assets/logo.png" alt="TRIKON">';
        document.body.append(ov);
        setTimeout(() => {
          ov.remove();
          location.href = `event.html?id=${idx}`;
        }, 550);
      };
      foot.append(viewBtn);
    });

    const renderMemberCard = (x, a) => {
      const face = el('div', '', a, 'face');
      if (x.photo) {
        const img = document.createElement('img');
        img.src = x.photo;
        img.alt = x.name || 'Team member';
        face.append(img);
      } else {
        face.textContent = x.name ? x.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() : '?';
      }
      el('h3', x.name, a);
      if (x.role) el('p', x.role, a);
      if (x.bio) el('p', x.bio, a, 'member-bio');
      if (x.link) {
        const foot = el('div', '', a, 'card-foot');
        makeLink('Profile ↗', x.link, foot);
      }
    };

    let allTeam = Array.isArray(SITE.team) ? SITE.team : [];
    try {
      const rawT = localStorage.getItem('trikon_admin_team');
      if (rawT !== null) allTeam = JSON.parse(rawT);
    } catch (e) {}
    populateCards('team', allTeam, renderMemberCard);

    const foundersBox = document.querySelector('#founders .cards');
    let foundersList = Array.isArray(SITE.founders) ? SITE.founders : [];
    try {
      const rawF = localStorage.getItem('trikon_admin_founders');
      if (rawF !== null) foundersList = JSON.parse(rawF);
    } catch {}
    if (foundersBox) {
      foundersBox.textContent = '';
      foundersList.forEach((x, idx) => {
        const a = el('article', '', foundersBox);
        a.setAttribute('data-reveal', '');
        a.style.setProperty('--d', `${idx * 80}ms`);
        renderMemberCard({
          name: x.name || 'Name to be added',
          role: x.role || 'Founder',
          bio: x.bio || '',
          photo: x.photo || '',
          link: x.link || ''
        }, a);
      });
    }

    const cEmail = document.getElementById('c-email');
    const cPhone = document.getElementById('c-phone');
    const cFaculty = document.getElementById('c-faculty');
    if (SITE.phone && cPhone) cPhone.textContent = SITE.phone;
    if (SITE.facultyAdvisor && cFaculty) cFaculty.textContent = SITE.facultyAdvisor;
    if (SITE.email && cEmail) {
      cEmail.textContent = '';
      makeLink(SITE.email, 'mailto:' + SITE.email, cEmail);
    }

    // Apply custom hero banner image if set by Admin
    try {
      const customHero = localStorage.getItem('trikon_admin_hero');
      const heroImg = document.querySelector('.hero-banner-img');
      if (customHero && heroImg) heroImg.src = customHero;
    } catch (e) {}

    // Notices (syncs Recent Notices ticker, homepage Notices section, and notices.html + Notice Modal)
    let notices = Array.isArray(SITE.notices) ? SITE.notices.filter(n => n && n.title) : [];
    try {
      const rawN = localStorage.getItem('trikon_admin_notices');
      if (rawN !== null) notices = JSON.parse(rawN).filter(n => n && n.title);
    } catch (e) {}

    const openNoticeModal = n => {
      let modal = document.getElementById('notice-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'notice-modal';
        modal.className = 'notice-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
          <div class="notice-modal-card">
            <div class="notice-modal-head">
              <h3 id="nm-title"></h3>
              <button type="button" class="notice-modal-close" id="nm-close">Close ✕</button>
            </div>
            <div class="notice-modal-body" id="nm-body"></div>
            <div class="notice-modal-foot" id="nm-foot"></div>
          </div>
        `;
        document.body.append(modal);
        modal.addEventListener('click', e => {
          if (e.target === modal) modal.hidden = true;
        });
        modal.querySelector('#nm-close').addEventListener('click', () => {
          modal.hidden = true;
        });
        document.addEventListener('keydown', e => {
          if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
        });
      }

      modal.querySelector('#nm-title').textContent = n.date ? `${n.title} (${n.date})` : n.title;
      const body = modal.querySelector('#nm-body');
      const foot = modal.querySelector('#nm-foot');
      body.textContent = '';
      foot.textContent = '';

      if (n.file) {
        if (n.file.toLowerCase().endsWith('.pdf') || n.file.startsWith('data:application/pdf')) {
          const frame = document.createElement('iframe');
          frame.src = n.file;
          frame.title = n.title;
          body.append(frame);
        } else {
          const img = document.createElement('img');
          img.src = n.file;
          img.alt = n.title;
          body.append(img);
        }
        makeLink('Open File ↗', n.file, foot, 'btn btn-outline');
      } else if (n.text) {
        const p = el('p', n.text, body);
        p.style.background = '#fff';
        p.style.padding = '24px';
      }

      if (n.link) {
        makeLink('Open Form / Link ↗', n.link, foot, 'btn btn-navy');
      }

      modal.hidden = false;
      modal.querySelector('#nm-close').focus();
    };

    const scrollEl = document.getElementById('notice-scroll');
    if (scrollEl && notices.length) {
      scrollEl.textContent = '';
      notices.forEach((n, idx) => {
        if (idx > 0) el('span', '|', scrollEl);
        if (n.file) {
          const b = el('button', '★ ' + n.title, scrollEl, 'notice-ticker-btn');
          b.type = 'button';
          b.onclick = () => openNoticeModal(n);
        } else if (n.link) {
          makeLink('★ ' + n.title, n.link, scrollEl);
        } else {
          el('span', '★ ' + n.title, scrollEl);
        }
      });
    }

    const renderNoticeBoard = (boardId, emptyId) => {
      const board = document.getElementById(boardId);
      const empty = document.getElementById(emptyId);
      if (!board) return;
      if (!notices.length) {
        board.hidden = true;
        if (empty) empty.hidden = false;
        return;
      }
      board.hidden = false;
      if (empty) empty.hidden = true;
      board.textContent = '';
      notices.forEach(n => {
        const row = el('div', '', board, 'notice-item');
        const info = el('div', '', row);
        el('span', n.date || 'Notice', info, 'notice-tag new');
        el('h3', n.title, info);
        if (n.text) el('p', n.text, info);
        if (n.file) {
          const b = el('button', 'View Notice', row, 'notice-open-btn');
          b.type = 'button';
          b.onclick = () => openNoticeModal(n);
        } else if (n.link) {
          makeLink('Open Notice ↗', n.link, row);
        }
      });
    };
    renderNoticeBoard('home-notices', 'home-notices-empty');
    renderNoticeBoard('notices-board', 'notices-empty');

    const socialLinks = Object.entries(SITE.links || {}).filter(([, url]) => Boolean(url));
    if (SITE.joinForm) socialLinks.unshift(['Apply to join', SITE.joinForm]);
    if (SITE.email) socialLinks.push(['Email us', 'mailto:' + SITE.email]);

    const socialIcons = {
      Instagram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:7px;"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
      LinkedIn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:7px;"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>'
    };

    const linksBox = document.getElementById('links');
    if (linksBox && socialLinks.length) {
      linksBox.textContent = '';
      socialLinks.forEach(([name, url], idx) => {
        const a = makeLink(name, url, linksBox, idx === 0 ? 'btn btn-primary' : 'btn btn-outline');
        if (socialIcons[name]) a.innerHTML = socialIcons[name] + name;
      });
    }
  }

  /* ---------- 2. Navigation Active State, Sticky Elevation & Mobile Drawer ---------- */
  const navLinks = document.getElementById('nav-links');
  const navToggle = document.getElementById('nav-toggle');
  const header = document.querySelector('.site-header');

  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === here || (here === '' && href === 'index.html')) {
        a.setAttribute('aria-current', 'page');
      }
      a.addEventListener('click', () => {
        if (navLinks.classList.contains('open')) closeMenu();
      });
    });
  }

  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
        navToggle.focus();
      }
    });
    document.addEventListener('click', e => {
      if (navLinks.classList.contains('open') && !header.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ---------- 3. Accessibility Font Size Switcher & IST Clock ---------- */
  const fontBtns = document.querySelectorAll('.font-controls button[data-font]');
  const applyFont = size => {
    document.documentElement.setAttribute('data-font', size);
    fontBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.font === size)));
    try { localStorage.setItem('trikon_font', size); } catch (e) {}
  };
  if (fontBtns.length) {
    let saved = 'md';
    try { saved = localStorage.getItem('trikon_font') || 'md'; } catch (e) {}
    applyFont(saved);
    fontBtns.forEach(b => b.addEventListener('click', () => applyFont(b.dataset.font)));
  }

  const clockEl = document.getElementById('ist-clock');
  if (clockEl) {
    const updateClock = () => {
      try {
        const str = new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
        clockEl.textContent = `IST ${str}`;
      } catch (e) {}
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  /* ---------- 4. Opening Mathematical Line-Drawing Intro (Homepage, 1x/session) ---------- */
  let seenIntro = false;
  try {
    seenIntro = Boolean(sessionStorage.getItem('intro'));
    sessionStorage.setItem('intro', '1');
  } catch (e) {}

  if (!seenIntro && !calm && here === 'index.html') {
    const intro = document.createElement('div');
    intro.id = 'intro';
    intro.setAttribute('role', 'dialog');
    intro.setAttribute('aria-label', 'TRIKON introduction');
    intro.innerHTML = `
      <div class="intro-stage">
        <svg class="intro-geo" viewBox="0 0 240 240" aria-hidden="true">
          <line class="axis" x1="120" y1="8" x2="120" y2="232"/>
          <line class="axis" x1="8" y1="120" x2="232" y2="120"/>
          <circle class="draw" cx="120" cy="120" r="102" stroke-width="1.2" pathLength="1"/>
          <circle class="draw d2" cx="120" cy="120" r="78" stroke-width="0.9" stroke-opacity="0.55" pathLength="1"/>
          <path class="draw d3" d="M120 26 L201 167 L39 167 Z" stroke-width="1.6" pathLength="1"/>
          <path class="draw d4" d="M120 202 L50 81 L190 81 Z" stroke-width="0.9" stroke-opacity="0.45" pathLength="1"/>
        </svg>
        <img class="intro-logo" src="assets/logo.png" alt="TRIKON emblem">
        <div class="intro-caption">
          <strong>TRIKON</strong>
          <span>The Mathematics Society · NSUT</span>
        </div>
      </div>
      <button type="button" class="intro-skip">Skip intro →</button>
    `;
    document.body.append(intro);
    document.documentElement.classList.remove('pre');

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      intro.classList.add('out');
      setTimeout(() => intro.remove(), 680);
    };

    intro.querySelector('.intro-skip').addEventListener('click', dismiss);
    intro.addEventListener('click', e => {
      if (e.target === intro) dismiss();
    });
    setTimeout(dismiss, 2150);
  } else {
    document.documentElement.classList.remove('pre');
  }

  /* ---------- 5. Scroll Progress Bar & Sticky Header State ---------- */
  const bar = document.getElementById('bar');
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 16);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)) : 0})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- 6. Staggered Scroll Reveals ---------- */
  const revealEls = document.querySelectorAll('[data-reveal], .rv');
  if (revealEls.length) {
    if (calm || !('IntersectionObserver' in window)) {
      revealEls.forEach(e => e.classList.add('in'));
    } else {
      revealEls.forEach(e => e.classList.add('rv'));
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      revealEls.forEach(e => io.observe(e));
    }
  }

  /* ---------- 7. Formula Wave Stream (paused when off-screen) ---------- */
  const tp = document.getElementById('tp');
  if (tp && tp.getComputedTextLength) {
    const unit = 'e^{iπ} + 1 = 0   ◇   V − E + F = 2   ◇   φ² = φ + 1   ◇   ∑ 1/n² = π²/6   ◇   ∇ × F = 0   ◇   ';
    tp.textContent = unit;
    const len = tp.getComputedTextLength();
    tp.textContent = unit.repeat(4);

    if (len && !calm && window.requestAnimationFrame) {
      let visible = true;
      let raf = 0;
      const flowEl = tp.closest('.flow');
      const tick = now => {
        if (!visible) { raf = 0; return; }
        tp.setAttribute('startOffset', -((now * 0.025) % len));
        raf = requestAnimationFrame(tick);
      };
      if (flowEl && 'IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting;
          if (visible && !raf) raf = requestAnimationFrame(tick);
        }).observe(flowEl);
      }
      raf = requestAnimationFrame(tick);
    }
  }

  /* ---------- 8. Subtle Floating Mathematical Glyphs ---------- */
  const symBox = document.getElementById('sym');
  if (symBox) {
    const glyphs = [...'πΣ∫∞φθ√Δλ∂∇≈'];
    const nodes = glyphs.map((ch, i) => {
      const s = document.createElement('i');
      s.textContent = ch;
      s.style.left = ((i * 37 + 5) % 92 + 2) + '%';
      s.style.top = ((i * 19 + 8) % 88 + 4) + '%';
      symBox.append(s);
      return s;
    });
    if (!calm) {
      let ticking = false;
      const moveGlyphs = () => {
        ticking = false;
        const y = window.scrollY || 0;
        nodes.forEach((n, i) => {
          const speed = (i % 3 + 1) * 0.04;
          const dir = i % 2 === 0 ? 1 : -1;
          n.style.transform = `translate3d(0, ${(y * speed * dir).toFixed(1)}px, 0) rotate(${(y * 0.02 * dir).toFixed(1)}deg)`;
        });
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(moveGlyphs);
        }
      }, { passive: true });
    }
  }
})();
