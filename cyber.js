/* ═══════════════════════════════════════════════════════════════
   SM://ANALYTICS.SYS  —  CYBER.JS
   Features: Cursor · Matrix Rain · Clock · Skill Bars ·
             Counter Animation · Scroll Reveal · Log Feed ·
             Contact Form Validation · Formspree Integration
═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── 1. CUSTOM CURSOR ──────────────────────────────────────── */
  const cursor = document.getElementById('sm-cursor');

  if (cursor) {
    let mx = 0, my = 0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = mx + 'px';
      cursor.style.top  = my + 'px';
    });

    // All interactive elements get diamond cursor
    function bindHover() {
      document.querySelectorAll(
        'a, button, .sm-proj-card, .sm-conn-card, .sm-kpi, ' +
        '.sm-sk, .sm-chip, .sm-tool-badge, .sm-data-row, ' +
        '.sm-cs-link, .sm-course-item, .sm-id-row'
      ).forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('link'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('link'));
      });
    }
    bindHover();
  }

  /* ─── 2. MATRIX RAIN ────────────────────────────────────────── */
  const matCanvas = document.getElementById('sm-matrix');

  if (matCanvas) {
    const ctx = matCanvas.getContext('2d');

    function resizeMat() {
      matCanvas.width  = window.innerWidth;
      matCanvas.height = window.innerHeight;
    }
    resizeMat();
    window.addEventListener('resize', resizeMat);

    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' +
                   '0123456789@#$%^&*∑∆ΩπΨスジット分析データSQL{}[]|><≡=+-';
    const COL_W  = 15;
    let drops    = [];

    function initDrops() {
      const cols = Math.floor(matCanvas.width / COL_W);
      drops = Array(cols).fill(1);
    }
    initDrops();
    window.addEventListener('resize', initDrops);

    function drawMatrix() {
      ctx.fillStyle = 'rgba(6,6,8,0.05)';
      ctx.fillRect(0, 0, matCanvas.width, matCanvas.height);
      ctx.fillStyle = '#00ff41';
      ctx.font = '13px "Courier Prime", monospace';

      drops.forEach((y, i) => {
        const ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        ctx.fillText(ch, i * COL_W, y * COL_W);
        if (y * COL_W > matCanvas.height && Math.random() > 0.972) drops[i] = 0;
        drops[i]++;
      });
    }
    setInterval(drawMatrix, 56);
  }

  /* ─── 3. LIVE CLOCK ─────────────────────────────────────────── */
  function updateClock() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const ts  = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    document.querySelectorAll('.sm-nav-clock').forEach(el => (el.textContent = ts));
    document.querySelectorAll('.sm-sb-clock').forEach(el  => (el.textContent = ts));
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ─── 4. NAV ACTIVE STATE ───────────────────────────────────── */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sm-navlist a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ─── 5. SCROLL REVEAL ──────────────────────────────────────── */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.07 });

  document.querySelectorAll('.sm-reveal').forEach(el => revObs.observe(el));

  /* ─── 6. COUNTER ANIMATION ──────────────────────────────────── */
  function animCount(el, target, ms) {
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / ms, 1);
      el.textContent = String(Math.round(pct * target)).padStart(2, '0');
      if (pct < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const kpiSection = document.getElementById('sm-kpi');
  if (kpiSection) {
    const kpiObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        document.querySelectorAll('[data-count]').forEach(el => {
          animCount(el, parseInt(el.dataset.count, 10), 1400);
        });
        kpiObs.disconnect();
      });
    }, { threshold: 0.3 });
    kpiObs.observe(kpiSection);
  }

  /* ─── 7. SKILL BAR ANIMATION ────────────────────────────────── */
  function makeBlocks(pct) {
    const total  = 11;
    const filled = Math.round(pct * total);
    return '█'.repeat(filled) + '░'.repeat(total - filled);
  }

  const skillObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;

      e.target.querySelectorAll('.sm-sk-fill').forEach((bar, i) => {
        const w = parseFloat(bar.dataset.w || 0);
        setTimeout(() => {
          bar.style.transition = 'transform 1.15s cubic-bezier(.4,0,.2,1)';
          bar.style.transform  = `scaleX(${w})`;
        }, i * 85);
      });

      e.target.querySelectorAll('.sm-sk-blocks').forEach((el, i) => {
        const w = parseFloat(el.dataset.w || 0);
        setTimeout(() => {
          el.textContent = makeBlocks(w);
        }, i * 85 + 720);
      });

      skillObs.unobserve(e.target);
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.sm-skills-col').forEach(col => skillObs.observe(col));

  /* ─── 8. LIVE TERMINAL LOG ──────────────────────────────────── */
  const logEl = document.getElementById('sm-log-feed');

  if (logEl) {
    const LOG_LINES = [
      { t: 'cmd', v: 'loading dataset airline_prices.csv' },
      { t: 'ok',  v: 'dataset loaded — 12,847 rows × 11 cols' },
      { t: 'cmd', v: 'df.isnull().sum()' },
      { t: 'inf', v: 'price:0  airline:3  route:0  stops:0' },
      { t: 'cmd', v: "df.dropna(subset=['airline'], inplace=True)" },
      { t: 'ok',  v: '3 null rows removed — shape (12844,11)' },
      { t: 'cmd', v: "run_regression(y='price', x=['stops','duration'])" },
      { t: 'ok',  v: 'R² = 0.847 | p-value < 0.001 | n=12844' },
      { t: 'cmd', v: 'detect_anomalies(sigma=2.5)' },
      { t: 'wn',  v: '⚡ Pricing anomaly: DEL→BOM vs BOM→DEL Δ34%' },
      { t: 'cmd', v: 'export_dashboard("flights_kpi.twbx")' },
      { t: 'ok',  v: 'Dashboard published to Tableau Public ✓' },
      { t: 'cmd', v: 'loading dataset ecommerce_india.csv' },
      { t: 'ok',  v: 'dataset loaded — 8,320 rows × 14 cols' },
      { t: 'cmd', v: 'pearson_corr(discount_pct, rating)' },
      { t: 'ok',  v: 'r = −0.624 | strong negative correlation' },
      { t: 'cmd', v: 'generate_kpi_cards()' },
      { t: 'ok',  v: '6 KPI metrics active — dashboard built' },
      { t: 'cmd', v: 'detect_outliers(col="discount_pct", z=3)' },
      { t: 'wn',  v: '⚡ 12 outliers — 3 critical price anomalies' },
      { t: 'cmd', v: "fit_regression(y='calories', x=['duration','bpm'])" },
      { t: 'ok',  v: 'R² = 0.71 | optimal session: 52 min detected' },
      { t: 'cmd', v: 'calc_revenue_concentration(top_n=3)' },
      { t: 'wn',  v: '⚡ 68% revenue in top-3 categories — long-tail' },
      { t: 'cmd', v: 'status --system' },
      { t: 'ok',  v: '4/4 dashboards live · 0 errors · nominal' },
    ];

    let li = 0;

    function appendLog() {
      const entry = LOG_LINES[li % LOG_LINES.length];
      li++;

      const div = document.createElement('div');
      if (entry.t === 'cmd') {
        div.className = 'sm-tl';
        div.innerHTML = `<span class="sm-tp">$</span><span class="sm-tc" style="margin-left:5px">${entry.v}</span>`;
      } else {
        const cls = entry.t === 'ok' ? 'ok' : entry.t === 'wn' ? 'wn' : 'inf';
        const pre = entry.t === 'ok' ? '✓ ' : '';
        div.className = `sm-to ${cls}`;
        div.textContent = pre + entry.v;
      }

      logEl.appendChild(div);
      logEl.scrollTop = logEl.scrollHeight;

      while (logEl.children.length > 44) logEl.removeChild(logEl.firstChild);
    }

    setInterval(appendLog, 2700);
  }

  /* ─── 9. WORKFLOW STEP CYCLER ───────────────────────────────── */
  const wfSteps = document.querySelectorAll('.sm-wf-step');
  if (wfSteps.length) {
    let idx = Array.from(wfSteps).findIndex(s => s.classList.contains('active'));
    if (idx < 0) idx = 0;
    setInterval(() => {
      wfSteps[idx].classList.remove('active');
      idx = (idx + 1) % wfSteps.length;
      wfSteps[idx].classList.add('active');
    }, 3000);
  }

  /* ─── 10. CONTACT FORM ──────────────────────────────────────── */
  const form      = document.getElementById('sm-form');
  const txOverlay = document.getElementById('sm-tx');
  const txFill    = document.getElementById('sm-tx-fill');
  const txStatus  = document.getElementById('sm-tx-status');
  const fSuccess  = document.querySelector('.sm-f-success');

  const TX_STEPS = [
    'Initializing secure channel...',
    'Encrypting payload...',
    'Establishing connection...',
    'Transmitting data packet...',
    'Verifying delivery...',
    'Message delivered ✓',
  ];

  function showError(el) {
    el.classList.add('error');
    el.addEventListener('input', () => el.classList.remove('error'), { once: true });
  }

  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      // Validation
      const name    = form.querySelector('[name="name"]');
      const email   = form.querySelector('[name="email"]');
      const message = form.querySelector('[name="message"]');
      let valid = true;

      if (!name.value.trim())    { showError(name);    valid = false; }
      if (!email.value.trim() || !email.value.includes('@')) { showError(email); valid = false; }
      if (!message.value.trim()) { showError(message); valid = false; }

      if (!valid) return;

      // Transmit animation
      if (txOverlay) txOverlay.classList.add('show');

      let p = 0, si = 0;
      if (txStatus) txStatus.textContent = TX_STEPS[0];

      const interval = setInterval(() => {
        p += 1.9 + Math.random() * 2.4;
        const capped = Math.min(p, 100);
        if (txFill)   txFill.style.width = capped + '%';

        const nextStep = Math.floor((capped / 100) * (TX_STEPS.length - 1));
        if (nextStep > si) { si = nextStep; if (txStatus) txStatus.textContent = TX_STEPS[si]; }

        if (capped >= 100) {
          clearInterval(interval);
          setTimeout(async () => {
            if (txOverlay) txOverlay.classList.remove('show');
            if (txFill) txFill.style.width = '0';

            // If action attribute is set (Formspree), submit via fetch
            const action = form.getAttribute('action');
            if (action && action.includes('formspree')) {
              try {
                await fetch(action, {
                  method: 'POST',
                  body: new FormData(form),
                  headers: { Accept: 'application/json' },
                });
              } catch (_) { /* silently proceed */ }
            }

            form.reset();
            if (fSuccess) fSuccess.classList.add('show');
            setTimeout(() => { if (fSuccess) fSuccess.classList.remove('show'); }, 5000);
          }, 600);
        }
      }, 50);
    });
  }

})();
