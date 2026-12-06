/* ==========================================================================
   DISCRETE MATH ARCADE — APP LOGIC
   Vanilla JS only. Sections:
   1. Helpers & DOM refs
   2. Game card rendering
   3. Search & filters
   4. Launch modal (briefing + iframe mode)
   5. Navigation & mobile menu
   6. Scroll reveals, progress, header state
   7. Hero canvas background
   8. Boot
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------- 1. HELPERS & REFS ------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const games = window.GAMES || [];

  const grid = $('#gameGrid');
  const heroDeck = $('#heroDeck');
  const emptyState = $('#emptyState');
  const resultsText = $('#resultsText');
  const searchInput = $('#gameSearch');
  const searchClear = $('#searchClear');
  const filterChips = $$('.chip[data-filter]');

  const modal = $('#gameModal');
  const modalShell = $('#modalShell');
  const modalPreview = $('#modalPreview');
  const embedView = $('#embedView');
  const embedFrame = $('#gameFrame');
  const embedWrap = $('#embedWrap');
  const embedLoading = $('#embedLoading');
  const gameModalTitle = $('#modalTitle');

  const iconArrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const iconPlay = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>';
  const iconLock = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke-linecap="round"/></svg>';
  const iconCheck = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m5 13 4 4L19 7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let currentGame = null;
  let lastFocused = null;
  let embedTimer = null;
  let state = { filter: 'all', query: '' };

  /* ------------------------ 2. GAME CARD RENDERING ---------------------- */
  function liveCard(game) {
    return `
      <article class="game-card reveal" data-group="${game.filterGroup}" data-id="${game.id}" data-search="${(game.title + ' ' + game.category + ' ' + game.description).toLowerCase()}">
        <div class="card-media">
          <img src="${game.cover}" alt="${game.title} cover illustration" loading="lazy" width="1248" height="832">
          <div class="card-media-shade" aria-hidden="true"></div>
          <div class="card-media-top">
            <span class="card-index">${pad(game.id)}</span>
            <span class="difficulty-pill" data-level="${game.level}">${game.difficulty}</span>
          </div>
          <button class="card-play" type="button" data-open-game="${game.id}" aria-label="Play ${game.title} — opens the game briefing">
            ${iconPlay}
            Play now
            ${iconArrow}
          </button>
        </div>
        <div class="card-body">
          <p class="card-category">${game.category}</p>
          <h3 class="card-title">${game.title}</h3>
          <p class="card-desc">${game.description}</p>
          <div class="card-foot">
            <span class="live-tag"><span class="dot" aria-hidden="true"></span>Playable</span>
            <span title="${game.source.name}">${game.source.name}</span>
          </div>
        </div>
      </article>`;
  }

  function lockedCard(game) {
    return `
      <article class="game-card is-locked reveal" data-group="soon" data-id="${game.id}" data-search="${(game.title + ' ' + game.category + ' ' + game.description).toLowerCase()}">
        <div class="card-media">
          <div class="locked-art" style="--hue:${game.hue}">
            <span class="locked-glyph" aria-hidden="true">${game.glyph}</span>
            <span class="locked-lock" aria-hidden="true">${iconLock}</span>
            <span class="locked-label">Coming soon</span>
          </div>
          <div class="card-media-top">
            <span class="card-index">${pad(game.id)}</span>
          </div>
        </div>
        <div class="card-body">
          <p class="card-category">${game.category}</p>
          <h3 class="card-title">${game.title}</h3>
          <p class="card-desc">${game.description}</p>
          <div class="card-foot">
            <span class="locked-pill">${iconLock}Locked</span>
            <span>Season 02</span>
          </div>
        </div>
      </article>`;
  }

  function renderCards() {
    if (!grid) return;
    grid.innerHTML = games.map((g) => (g.locked ? lockedCard(g) : liveCard(g))).join('');
    observeReveals(grid);
    bindSpotlight(grid);
  }

  function renderHeroDeck() {
    if (!heroDeck) return;
    const live = games.filter((g) => !g.locked);
    heroDeck.innerHTML = live.map((g) => `
      <button class="deck-row" type="button" data-open-game="${g.id}" aria-label="Open ${g.title} launch window">
        <span class="deck-index">${pad(g.id)}</span>
        <span class="deck-thumb"><img src="${g.cover}" alt="" width="1248" height="832"></span>
        <span class="deck-info">
          <span class="deck-name">${g.title}</span>
          <span class="deck-tag">${g.category} · ${g.difficulty}</span>
        </span>
        <span class="deck-play" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>
        </span>
      </button>`).join('');
  }

  /* --------------------------- 3. SEARCH & FILTERS --------------------- */
  function matchesFilter(card) {
    if (state.filter === 'all') return true;
    return card.dataset.group === state.filter;
  }

  function applyFilters() {
    if (!grid) return;
    const cards = $$('.game-card', grid);
    let visible = 0;

    cards.forEach((card) => {
      const haystack = card.dataset.search || '';
      const ok = matchesFilter(card) && (!state.query || haystack.includes(state.query));
      card.hidden = !ok;
      if (ok) visible += 1;
    });

    if (emptyState) emptyState.hidden = visible !== 0;
    if (grid) grid.style.display = visible === 0 ? 'none' : '';

    if (resultsText) {
      const allView = state.filter === 'all' && !state.query;
      resultsText.textContent = allView
        ? `Showing all ${games.length} games`
        : `Showing ${visible} of ${games.length} games`;
    }
    if (searchClear) searchClear.hidden = state.query.length === 0;
  }

  function setFilter(value) {
    state.filter = value;
    filterChips.forEach((chip) => {
      const active = chip.dataset.filter === value;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
  }

  function bindFilters() {
    filterChips.forEach((chip) => {
      chip.addEventListener('click', () => setFilter(chip.dataset.filter));
    });

    if (searchInput) {
      let t;
      searchInput.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          state.query = searchInput.value.trim().toLowerCase();
          applyFilters();
        }, 120);
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        state.query = '';
        applyFilters();
        searchInput.focus();
      });
    }

    const reset = $('#resetFilters');
    if (reset) {
      reset.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        state = { filter: 'all', query: '' };
        filterChips.forEach((chip) => {
          const active = chip.dataset.filter === 'all';
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', String(active));
        });
        applyFilters();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (modal.open) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      if (!searchInput) return;
      e.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------------------------- 4. LAUNCH MODAL ------------------------ */
  function resetEmbed() {
    clearTimeout(embedTimer);
    if (embedFrame) {
      embedFrame.onload = null;
      embedFrame.src = 'about:blank';
    }
    if (embedLoading) {
      embedLoading.classList.remove('is-hidden');
      const p = embedLoading.querySelector('p');
      if (p) p.textContent = 'Loading game…';
    }
    if (modalShell) modalShell.classList.remove('is-embedding');
    if (modalPreview) modalPreview.hidden = false;
    if (embedView) embedView.hidden = true;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function populateModal(game) {
    $('#modalCover').src = game.cover;
    $('#modalCover').alt = `${game.title} cover illustration`;
    $('#modalIndex').textContent = pad(game.id);
    const diff = $('#modalDifficulty');
    diff.textContent = game.difficulty;
    diff.dataset.level = game.level;
    $('#modalCategory').textContent = game.category;
    gameModalTitle.textContent = game.title;
    $('#modalDesc').textContent = game.longDescription || game.description;

    $('#modalTags').innerHTML = (game.tags || []).map((tag) => `<span>${tag}</span>`).join('');
    $('#modalInstructions').innerHTML = (game.instructions || []).map((step) => `<li>${step}</li>`).join('');
    $('#modalSkills').innerHTML = (game.skills || []).map((skill) => `<span>${iconCheck}${skill}</span>`).join('');

    const sourceLink = game.builtIn ? 'Play standalone' : 'Visit source site';
    $('#modalSource').innerHTML = `${game.source.name}${game.source.author ? ` by ${game.source.author}` : ''} · ${game.source.note}. <a href="${game.source.url}" target="_blank" rel="noopener noreferrer">${sourceLink}</a>`;

    const start = $('#modalStart');
    start.setAttribute('aria-label', `Start ${game.title} inside the arcade`);

    const openTab = $('#modalOpenTab');
    openTab.href = game.gameUrl;
    openTab.setAttribute('aria-label', `Open ${game.title} in a new tab`);

    $('#modalNote').textContent = game.note || 'Runs in the arcade · free · no download';

    $('#embedTitle').textContent = game.title;
    $('#embedExternal').href = game.gameUrl;
  }

  function openGame(id) {
    const game = games.find((g) => g.id === Number(id));
    if (!game || game.locked) return;

    currentGame = game;
    lastFocused = document.activeElement;
    resetEmbed();
    populateModal(game);

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
    const closeBtn = $('#modalClose');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeModal() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
    document.body.classList.remove('modal-open');
  }

  function startEmbed() {
    if (!currentGame || !currentGame.embedAllowed) return;

    if (modalPreview) modalPreview.hidden = true;
    if (embedView) embedView.hidden = false;
    if (modalShell) modalShell.classList.add('is-embedding');
    if (embedLoading) embedLoading.classList.remove('is-hidden');

    embedFrame.title = `${currentGame.title} embedded game`;
    embedFrame.onload = () => {
      // Ignore the initial about:blank load.
      if (!embedFrame.src || embedFrame.src === 'about:blank') return;
      clearTimeout(embedTimer);
      if (embedLoading) embedLoading.classList.add('is-hidden');
    };
    embedFrame.src = currentGame.gameUrl;

    // Gentle fallback if a creator's site refuses to load in a frame.
    embedTimer = setTimeout(() => {
      if (!embedLoading || embedLoading.classList.contains('is-hidden')) return;
      const p = embedLoading.querySelector('p');
      if (p) p.textContent = 'Still loading — if nothing appears, open the game in a new tab.';
    }, 12000);
  }

  function stopEmbed() {
    resetEmbed();
    const startBtn = $('#modalStart');
    if (startBtn) startBtn.focus({ preventScroll: true });
  }

  function bindModal() {
    if (!modal) return;

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-game]');
      if (trigger) {
        e.preventDefault();
        openGame(trigger.dataset.openGame);
      }
    });

    $('#modalClose').addEventListener('click', closeModal);
    $('#modalBack').addEventListener('click', closeModal);
    $('#modalStart').addEventListener('click', startEmbed);
    $('#embedBack').addEventListener('click', stopEmbed);

    // Games run inside an iframe and ask the arcade to close when their own
    // "Back to arcade" control is used.
    window.addEventListener('message', (e) => {
      if (!embedFrame || e.source !== embedFrame.contentWindow) return;
      if (e.data && e.data.type === 'arcade:close') closeModal();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    modal.addEventListener('close', () => {
      // A new game may have been opened before this queued close event ran.
      if (modal.open) return;
      document.body.classList.remove('modal-open');
      resetEmbed();
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
      currentGame = null;
    });

    // Fullscreen toggle for the embedded game
    const fullBtn = $('#embedFull');
    if (fullBtn && embedWrap) {
      fullBtn.addEventListener('click', () => {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
          return;
        }
        const request = embedWrap.requestFullscreen || embedWrap.webkitRequestFullscreen;
        if (request) {
          Promise.resolve(request.call(embedWrap)).catch(() => {
            const p = embedLoading && embedLoading.querySelector('p');
            if (p) p.textContent = 'Fullscreen was blocked — use Open in new tab instead.';
          });
        } else {
          window.open(currentGame.gameUrl, '_blank', 'noopener');
        }
      });

      document.addEventListener('fullscreenchange', () => {
        fullBtn.innerHTML = document.fullscreenElement
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M20 15v5h-5M4 15v5h5" stroke-linecap="round" stroke-linejoin="round"/></svg> Exit fullscreen'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5" stroke-linecap="round" stroke-linejoin="round"/></svg> Fullscreen';
      });
    }
  }

  /* ------------------------ 5. NAVIGATION & MOBILE MENU ---------------- */
  function bindNav() {
    const header = $('#siteHeader');
    const toggle = $('#menuToggle');
    const nav = $('#primaryNav');
    if (!toggle || !nav) return;

    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      overlay.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    overlay.addEventListener('click', () => setMenu(false));
    $$('.nav-link, .nav-cta', nav).forEach((link) => link.addEventListener('click', () => setMenu(false)));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) setMenu(false);
    });

    window.addEventListener('scroll', () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    }, { passive: true });

    // Active section highlighting
    const links = $$('.nav-link', nav);
    const sections = ['home', 'games', 'about', 'how']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window) {
      const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      sections.forEach((section) => sectionObserver.observe(section));
    }
  }

  /* ---------------------- 6. REVEALS, PROGRESS, SPOTLIGHT -------------- */
  let revealObserver = null;

  function observeReveals(scope = document) {
    const items = $$('.reveal', scope);
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    items.forEach((el, i) => {
      if (el.classList.contains('in') || el.dataset.observed) return;
      el.dataset.observed = '1';
      el.style.setProperty('--delay', `${Math.min(i, 5) * 70}ms`);
      revealObserver.observe(el);
    });
  }

  function bindSpotlight(scope) {
    scope.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const card = e.target.closest('.game-card, .why-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  }

  function animateProgress() {
    $$('.progress-fill').forEach((bar) => {
      const value = bar.dataset.progress || '0';
      setTimeout(() => { bar.style.width = `${value}%`; }, 380);
    });
  }

  /* ---------------------------- 7. HERO CANVAS ------------------------- */
  function initCanvas() {
    const canvas = $('#heroCanvas');
    const hero = document.querySelector('.hero');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let raf = null;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const rect = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(26, Math.min(72, Math.round(width / 24)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.7 + 0.9,
        cyan: Math.random() > 0.55
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 700 ? 118 : 150;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.26;
            ctx.strokeStyle = a.cyan && b.cyan
              ? `rgba(34, 211, 238, ${alpha})`
              : `rgba(167, 139, 250, ${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.cyan ? 'rgba(34, 211, 238, 0.65)' : 'rgba(196, 181, 253, 0.6)';
        ctx.shadowColor = n.cyan ? 'rgba(34, 211, 238, 0.8)' : 'rgba(139, 92, 246, 0.8)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    function tick() {
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;

        // Gentle push away from the pointer
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.01) {
          n.x += (dx / d) * 0.45;
          n.y += (dy / d) * 0.45;
        }
      });
      draw();
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (raf) cancelAnimationFrame(raf);
      if (reducedMotion) { draw(); return; }
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = -9999; mouse.y = -9999; });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); draw(); }, 180);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    resize();
    start();
  }

  /* -------------------------------- 8. BOOT ---------------------------- */
  function hideLoader() {
    const loader = $('#pageLoader');
    if (!loader || loader.classList.contains('is-done')) return;
    loader.classList.add('is-done');
    setTimeout(() => loader.remove(), 800);
    animateProgress();
  }

  function init() {
    renderHeroDeck();
    renderCards();
    bindFilters();
    bindModal();
    bindNav();
    bindSpotlight(document.querySelector('.why-grid') || document.body);
    observeReveals(document);
    initCanvas();
    applyFilters();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
