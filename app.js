/**
 * BANCADA. — Revista de Chão de Fábrica (v4)
 * Orquestração do motor de parques industriais, esteira interativa de produtos,
 * catálogo com pranchas técnicas SVG exclusivas, caderno editorial e painel do curador.
 */
(function () {
  const DATA = window.BANCADA_DATA;
  if (!DATA) return;

  const STORAGE_LINKS = 'bancada_meli_links_v4';
  const STORAGE_SAVED = 'bancada_saved_v4';
  const LEGACY_LINKS = 'bancada_ind_affiliate_links_v1';

  const SCENE_PRODUCTS = {
    crane: [
      'ml-tramontina-torq-200',
      'ml-dewalt-dcf896',
      'ml-fluke-1507',
      'ml-unit-uti260b',
      'ml-fluke-302plus',
      'ml-mitutoyo-paquimetro'
    ],
    conveyor: [
      'ml-fluke-117',
      'ml-minipa-et2042f',
      'ml-fluke-62max',
      'ml-minipa-mva400',
      'ml-fluke-linkiq',
      'ml-tramontina-torq-50'
    ],
    robotics: [
      'ml-rigol-ds1104z',
      'ml-hikari-hk939',
      'ml-minipa-mps3005b',
      'ml-unit-uti260b',
      'ml-fluke-117',
      'ml-tramontina-nr10'
    ],
    agv: [
      'ml-fluke-linkiq',
      'ml-fluke-2052',
      'ml-tramontina-nr10',
      'ml-fluke-302plus',
      'ml-gedore-red-100',
      'ml-minipa-et2042f'
    ]
  };

  const products = DATA.items.filter((i) => i.type === 'product');
  const articles = DATA.items.filter((i) => i.type === 'tip' || i.type === 'news');
  const byId = Object.fromEntries(DATA.items.map((i) => [i.id, i]));
  const trackById = Object.fromEntries(DATA.tracks.map((t) => [t.id, t]));

  const state = {
    activeSceneId: DATA.scenes[0].id,
    activeTrack: 'all',
    searchQuery: '',
    sortBy: 'featured',
    journalFilter: 'all',
    conveyorPaused: false,
    curatorTab: 'links',
    curatorSearch: '',
    savedIds: loadSaved(),
    affiliateLinks: loadAffiliateLinks()
  };

  let engine = null;
  let toastTimer = null;

  /* =====================================================================
     UTILITÁRIOS & PERSISTÊNCIA
     ===================================================================== */
  function resolveAsset(path) {
    if (window.EMBEDDED_ASSETS && window.EMBEDDED_ASSETS[path]) {
      return window.EMBEDDED_ASSETS[path];
    }
    return path;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInlineBold(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function loadAffiliateLinks() {
    try {
      const raw = localStorage.getItem(STORAGE_LINKS) || localStorage.getItem(LEGACY_LINKS);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveAffiliateLinks() {
    try {
      localStorage.setItem(STORAGE_LINKS, JSON.stringify(state.affiliateLinks));
    } catch {
      // ignora em modo privado restrito
    }
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify([...state.savedIds]));
    } catch {
      // ignora em modo privado restrito
    }
  }

  function getAffiliateUrl(item) {
    const custom = state.affiliateLinks[item.id];
    if (custom && /^https?:\/\//i.test(custom.trim())) {
      return custom.trim();
    }
    return item.mlUrl;
  }

  function hasCustomAffiliate(itemId) {
    const custom = state.affiliateLinks[itemId];
    return Boolean(custom && /^https?:\/\//i.test(custom.trim()));
  }

  function countActiveAffiliates() {
    return products.filter((p) => hasCustomAffiliate(p.id)).length;
  }

  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(okMsg || 'Copiado para a área de transferência.');
    } catch {
      showToast('Selecione e copie o texto manualmente.');
    }
  }

  /* =====================================================================
     MASTHEAD SCROLL & PARQUES INDUSTRIAIS ANIMADOS
     ===================================================================== */
  function initMasthead() {
    const header = document.getElementById('masthead');
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initScenes() {
    const canvas = document.getElementById('sceneCanvas');
    const tabsEl = document.getElementById('sceneTabs');
    const indexEl = document.getElementById('sceneIndexText');
    const statusEl = document.getElementById('sceneStatusText');
    const conveyorSceneLabel = document.getElementById('conveyorSceneLabel');

    if (!canvas || !window.IndustrialSceneEngine) return;

    tabsEl.innerHTML = DATA.scenes.map((scene, idx) => `
      <button type="button" class="scene-tab${idx === 0 ? ' is-active' : ''}" data-scene-idx="${idx}" role="tab" aria-selected="${idx === 0}">
        <span class="scene-tab__num">${scene.index}</span>${escapeHtml(scene.shortTitle)}
        <span class="scene-tab__bar"></span>
      </button>
    `).join('');

    const tabButtons = [...tabsEl.querySelectorAll('.scene-tab')];

    engine = new window.IndustrialSceneEngine(canvas, DATA.scenes, {
      onSceneChange(idx, scene) {
        state.activeSceneId = scene.id;
        if (indexEl) indexEl.textContent = `${scene.index} / 0${DATA.scenes.length}`;
        if (conveyorSceneLabel) conveyorSceneLabel.textContent = scene.shortTitle;
        tabButtons.forEach((btn, i) => {
          const active = i === idx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
          const bar = btn.querySelector('.scene-tab__bar');
          if (bar && !active) bar.style.width = '0%';
        });
        renderConveyor(scene.id);
      },
      onStatusChange(text) {
        if (statusEl) statusEl.textContent = text;
      },
      onProgress(progress) {
        const activeBtn = tabButtons[engine ? engine.currentIndex : 0];
        if (!activeBtn) return;
        const bar = activeBtn.querySelector('.scene-tab__bar');
        if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
      }
    });

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-scene-idx]');
      if (!btn) return;
      engine.goToScene(Number(btn.dataset.sceneIdx), true);
    });

    const playBtn = document.getElementById('togglePlayBtn');
    const playLabel = document.getElementById('playBtnLabel');
    playBtn.addEventListener('click', () => {
      const playing = engine.togglePlay();
      playLabel.textContent = playing ? 'Pausar' : 'Retomar';
      playBtn.setAttribute('aria-label', playing ? 'Pausar animação' : 'Retomar animação');
    });

    document.getElementById('nextSceneBtn').addEventListener('click', () => {
      engine.nextScene();
    });

    const stage = document.getElementById('stageSection');
    const cleanBtn = document.getElementById('cleanViewBtn');
    const restoreBtn = document.getElementById('restoreStageBtn');

    function setCleanView(enabled) {
      stage.classList.toggle('is-clean-view', enabled);
      restoreBtn.hidden = !enabled;
    }

    cleanBtn.addEventListener('click', () => setCleanView(true));
    restoreBtn.addEventListener('click', () => setCleanView(false));
  }

  /* =====================================================================
     ESTEIRA INTERATIVA DE DESTAQUES (NO PÉ DO HERO)
     ===================================================================== */
  function buildBeltCardHtml(item, isClone) {
    const mlHref = getAffiliateUrl(item);
    const svg = window.getBancadaIllustration ? window.getBancadaIllustration(item.id) : '';
    const shortPrice = item.priceRef.replace(/\s*\(ref\..*?\)/i, '');
    return `
      <article class="belt-card${isClone ? ' belt-card--clone' : ''}" data-item-id="${item.id}"${isClone ? ' aria-hidden="true"' : ''}>
        <div class="belt-card__plate" data-open-product="${item.id}">${svg}</div>
        <div class="belt-card__info">
          <span class="belt-card__brand">${escapeHtml(item.brand)}</span>
          <h3 class="belt-card__title" data-open-product="${item.id}">${escapeHtml(item.title)}</h3>
          <div class="belt-card__foot">
            <span class="belt-card__price">${escapeHtml(shortPrice)}</span>
            <a href="${escapeHtml(mlHref)}" target="_blank" rel="noopener noreferrer sponsored" class="belt-card__ml">
              Ver no Mercado Livre →
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderConveyor(sceneId) {
    const trackEl = document.getElementById('conveyorTrack');
    if (!trackEl) return;
    const ids = SCENE_PRODUCTS[sceneId] || SCENE_PRODUCTS.crane;
    const items = ids.map((id) => byId[id]).filter(Boolean);
    const primaryHtml = items.map((item) => buildBeltCardHtml(item, false)).join('');
    const cloneHtml = items.map((item) => buildBeltCardHtml(item, true)).join('');
    trackEl.innerHTML = primaryHtml + cloneHtml;
  }

  function initConveyorControls() {
    const dock = document.getElementById('conveyorDock');
    const viewport = document.getElementById('conveyorViewport');
    const pauseBtn = document.getElementById('dockPauseBtn');
    const prevBtn = document.getElementById('dockPrevBtn');
    const nextBtn = document.getElementById('dockNextBtn');

    pauseBtn.addEventListener('click', () => {
      state.conveyorPaused = !state.conveyorPaused;
      dock.classList.toggle('is-paused', state.conveyorPaused);
      pauseBtn.textContent = state.conveyorPaused ? 'Retomar esteira' : 'Pausar esteira';
    });

    const nudge = (delta) => {
      state.conveyorPaused = true;
      dock.classList.add('is-paused');
      pauseBtn.textContent = 'Retomar esteira';
      viewport.style.overflowX = 'auto';
      viewport.scrollBy({ left: delta, behavior: 'smooth' });
    };

    prevBtn.addEventListener('click', () => nudge(-322));
    nextBtn.addEventListener('click', () => nudge(322));
  }

  /* =====================================================================
     SEÇÃO 01: ÍNDICE DAS 5 FRENTES DO PARQUE INDUSTRIAL
     ===================================================================== */
  function renderTracksIndex() {
    const container = document.getElementById('tracksIndex');
    if (!container) return;

    container.innerHTML = DATA.tracks.map((track, idx) => {
      const count = products.filter((p) => p.trackId === track.id).length;
      const num = String(idx + 1).padStart(2, '0');
      const active = state.activeTrack === track.id;
      return `
        <button type="button" class="track-col${active ? ' is-active' : ''}" data-select-track="${track.id}">
          <div class="track-col__top">
            <span class="track-col__num">${num}</span>
            <span class="track-col__count">${count} itens</span>
          </div>
          <div class="track-col__photo">
            <img src="${escapeHtml(resolveAsset(track.poster))}" alt="${escapeHtml(track.title)}" loading="lazy" />
          </div>
          <h3 class="track-col__title">${escapeHtml(track.title)}</h3>
          <p class="track-col__desc">${escapeHtml(track.tagline)}</p>
          <span class="track-col__cta">Filtrar área →</span>
        </button>
      `;
    }).join('');
  }

  /* =====================================================================
     SEÇÃO 02: CATÁLOGO COM PRANCHAS TÉCNICAS EXCLUSIVAS
     ===================================================================== */
  function renderCatalogTabs() {
    const tabsEl = document.getElementById('catalogTrackTabs');
    if (!tabsEl) return;

    const tabs = [
      { id: 'all', label: 'Todas', count: products.length },
      ...DATA.tracks.map((t) => ({
        id: t.id,
        label: t.shortTitle,
        count: products.filter((p) => p.trackId === t.id).length
      })),
      { id: 'saved', label: 'Salvos', count: state.savedIds.size }
    ];

    tabsEl.innerHTML = tabs.map((tab) => `
      <button type="button" class="filter-tab${state.activeTrack === tab.id ? ' is-active' : ''}" data-catalog-tab="${tab.id}" role="tab" aria-selected="${state.activeTrack === tab.id}">
        ${escapeHtml(tab.label)}<span class="filter-tab__n">${tab.count}</span>
      </button>
    `).join('');
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (state.activeTrack === 'saved') {
        if (!state.savedIds.has(p.id)) return false;
      } else if (state.activeTrack !== 'all' && p.trackId !== state.activeTrack) {
        return false;
      }
      if (!q) return true;
      const hay = [
        p.title,
        p.brand,
        p.subtitle,
        p.partCode,
        ...(p.specs || []),
        trackById[p.trackId]?.title || ''
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    if (state.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.priceNum || 999999) - (b.priceNum || 999999));
    } else if (state.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.priceNum || 0) - (a.priceNum || 0));
    } else if (state.sortBy === 'brand') {
      list = [...list].sort((a, b) => a.brand.localeCompare(b.brand, 'pt-BR'));
    }
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById('catalogGrid');
    const empty = document.getElementById('catalogEmpty');
    const counter = document.getElementById('catalogCounter');
    if (!grid) return;

    const list = getFilteredProducts();
    if (counter) {
      const scope = state.activeTrack === 'saved'
        ? 'salvos na sua lista'
        : state.activeTrack === 'all'
          ? 'com ficha técnica e referência de preço (dez/2026)'
          : `em ${trackById[state.activeTrack]?.title || ''}`;
      counter.textContent = `Exibindo ${list.length} de ${products.length} instrumentos reais ${scope}.`;
    }

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.innerHTML = list.map((item) => {
      const saved = state.savedIds.has(item.id);
      const customAff = hasCustomAffiliate(item.id);
      const mlHref = getAffiliateUrl(item);
      const svg = window.getBancadaIllustration ? window.getBancadaIllustration(item.id) : '';
      const track = trackById[item.trackId];

      return `
        <article class="specimen-card" data-product-id="${item.id}">
          <div class="specimen-card__plate" data-open-product="${item.id}" title="Abrir ficha técnica completa">
            ${svg}
            <span class="specimen-card__code">${escapeHtml(item.partCode)}</span>
            <span class="specimen-card__brand-tag">${escapeHtml(item.brand)}</span>
          </div>

          <div class="specimen-card__body">
            <div class="specimen-card__meta">
              <span>${escapeHtml(track ? track.shortTitle : '')}</span>
              <span class="specimen-card__rating">${escapeHtml(item.rating || 'Curadoria')}</span>
            </div>
            <h3 class="specimen-card__title" data-open-product="${item.id}">${escapeHtml(item.title)}</h3>
            <p class="specimen-card__desc">${escapeHtml(item.subtitle)}</p>
            <div class="specimen-card__specs">
              ${(item.specs || []).map((s) => `<span class="spec-chip">${escapeHtml(s)}</span>`).join('')}
            </div>
          </div>

          <div class="specimen-card__foot">
            <div class="specimen-card__price-wrap">
              <span class="specimen-card__price">${escapeHtml(item.priceRef)}</span>
              ${customAff ? '<span class="specimen-card__aff">● Link meli.la ativo</span>' : ''}
            </div>
            <div class="specimen-card__actions">
              <button type="button" class="btn-save${saved ? ' is-saved' : ''}" data-toggle-save="${item.id}" aria-label="${saved ? 'Remover dos salvos' : 'Salvar equipamento'}" title="${saved ? 'Salvo' : 'Salvar'}">
                ${saved ? '★' : '☆'}
              </button>
              <button type="button" class="btn-detail" data-open-product="${item.id}">Ficha</button>
              <a href="${escapeHtml(mlHref)}" target="_blank" rel="noopener noreferrer sponsored" class="btn-ml">
                Ver no ML ↗
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function updateSavedCount() {
    const badge = document.getElementById('savedCountBadge');
    if (badge) badge.textContent = String(state.savedIds.size);
    renderCatalogTabs();
  }

  /* =====================================================================
     SEÇÃO 03: CADERNO DE CAMPO (DICAS & NOTÍCIAS)
     ===================================================================== */
  function renderJournal() {
    const leadEl = document.getElementById('leadStory');
    const gridEl = document.getElementById('journalGrid');
    if (!leadEl || !gridEl) return;

    const list = articles.filter((a) => state.journalFilter === 'all' || a.type === state.journalFilter);
    if (list.length === 0) {
      leadEl.innerHTML = '';
      gridEl.innerHTML = '';
      return;
    }

    const [lead, ...rest] = list;
    const leadLabel = lead.type === 'tip' ? 'GUIA DE CAMPO' : (lead.source || 'RADAR DO SETOR');
    leadEl.innerHTML = `
      <div class="lead-story__media" data-open-article="${lead.id}">
        <img src="${escapeHtml(resolveAsset(lead.thumbnail))}" alt="${escapeHtml(lead.title)}" loading="lazy" />
      </div>
      <div class="lead-story__content">
        <div class="story-meta">
          <span class="story-tag">${escapeHtml(leadLabel)}</span>
          <span>·</span>
          <span>${escapeHtml(lead.date)}</span>
          <span>·</span>
          <span>${escapeHtml(lead.readTime)} de leitura</span>
        </div>
        <h3 class="lead-story__title" data-open-article="${lead.id}">${escapeHtml(lead.title)}</h3>
        <p class="lead-story__excerpt">${escapeHtml(lead.subtitle)}</p>
        <blockquote class="lead-story__hook">“${escapeHtml(lead.linkedinHook)}”</blockquote>
        <div class="lead-story__foot">
          <button type="button" class="btn btn--primary" data-open-article="${lead.id}">Ler matéria completa</button>
          <span class="story-meta" style="margin:0;color:var(--ink-light-muted)">${(lead.relatedIds || []).length} ferramentas ligadas</span>
        </div>
      </div>
    `;

    gridEl.innerHTML = rest.map((art, idx) => {
      const isTip = art.type === 'tip';
      const label = isTip ? 'DICA PRÁTICA' : (art.source || 'NOTÍCIA');
      const num = String(idx + 2).padStart(2, '0');
      return `
        <article class="journal-card" data-open-article="${art.id}">
          <div class="journal-card__top">
            <span class="${isTip ? 'story-tag--paper' : 'story-tag--news'}" style="font-weight:700">${escapeHtml(label)}</span>
            <span>#${num} · ${escapeHtml(art.date)}</span>
          </div>
          <h3 class="journal-card__title">${escapeHtml(art.title)}</h3>
          <p class="journal-card__sub">${escapeHtml(art.subtitle)}</p>
          <div class="journal-card__foot">
            <span>${escapeHtml(art.readTime)} · ${(art.relatedIds || []).length} produtos</span>
            <span class="journal-card__read">Ler →</span>
          </div>
        </article>
      `;
    }).join('');
  }

  /* =====================================================================
     MODAIS: FICHA TÉCNICA & LEITOR DE ARTIGOS
     ===================================================================== */
  function openProductModal(itemId) {
    const item = byId[itemId];
    const modal = document.getElementById('productModal');
    const body = document.getElementById('productModalBody');
    if (!item || !modal || !body) return;

    const track = trackById[item.trackId];
    const mlHref = getAffiliateUrl(item);
    const saved = state.savedIds.has(item.id);
    const svg = window.getBancadaIllustration ? window.getBancadaIllustration(item.id) : '';
    const relatedArticles = articles.filter((a) => (a.relatedIds || []).includes(item.id));

    body.innerHTML = `
      <div class="pm-head">
        <div class="pm-plate">${svg}</div>
        <div>
          <span class="eyebrow" style="margin-bottom:4px">${escapeHtml(item.brand)} · ${escapeHtml(item.partCode)}</span>
          <h2 class="pm-title" id="productModalTitle">${escapeHtml(item.title)}</h2>
          <p class="pm-desc">${escapeHtml(item.subtitle)}</p>
          <div class="specimen-card__specs" style="border-top:none;padding-top:0;margin-bottom:0">
            ${(item.specs || []).map((s) => `<span class="spec-chip">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      </div>

      <div class="pm-hook">
        <strong>Critério de bancada (gancho para LinkedIn)</strong>
        ${escapeHtml(item.linkedinHook)}
      </div>

      ${relatedArticles.length ? `
        <div class="am-related" style="margin-top:16px;padding-top:14px">
          <h3>Guias que citam esta ferramenta</h3>
          <div class="am-related-list">
            ${relatedArticles.map((art) => `
              <button type="button" class="am-related-card" style="text-align:left;cursor:pointer" data-switch-article="${art.id}">
                <span class="am-related-card__brand">${art.type === 'tip' ? 'DICA PRÁTICA' : 'NOTÍCIA'} · ${escapeHtml(art.readTime)}</span>
                <span class="am-related-card__title">${escapeHtml(art.title)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="pm-actions">
        <div>
          <div class="specimen-card__price" style="font-size:1.08rem">${escapeHtml(item.priceRef)}</div>
          <div style="font-size:0.76rem;color:var(--ink-500)">
            ${escapeHtml(track ? track.title : '')} · ${hasCustomAffiliate(item.id) ? 'Usando seu link meli.la' : 'Link direto do catálogo ML'}
          </div>
        </div>
        <div class="specimen-card__actions">
          <button type="button" class="btn-detail" data-open-studio-for="${item.id}">Post LinkedIn</button>
          <button type="button" class="btn-save${saved ? ' is-saved' : ''}" data-toggle-save="${item.id}" aria-label="Salvar equipamento">${saved ? '★' : '☆'}</button>
          <a href="${escapeHtml(mlHref)}" target="_blank" rel="noopener noreferrer sponsored" class="btn btn--primary">
            Ver no Mercado Livre ↗
          </a>
        </div>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openArticleModal(articleId) {
    const art = byId[articleId];
    const modal = document.getElementById('articleModal');
    const body = document.getElementById('articleModalBody');
    if (!art || !modal || !body) return;

    const label = art.type === 'tip' ? 'DICA DE BANCADA' : (art.source || 'RADAR DO SETOR');
    const relatedProducts = (art.relatedIds || []).map((id) => byId[id]).filter(Boolean);

    body.innerHTML = `
      <span class="eyebrow">${escapeHtml(label)} · ${escapeHtml(art.date)} · ${escapeHtml(art.readTime)}</span>
      <h2 class="am-title" id="articleModalTitle">${escapeHtml(art.title)}</h2>
      <p class="am-sub">${escapeHtml(art.subtitle)}</p>
      <img class="am-cover" src="${escapeHtml(resolveAsset(art.thumbnail))}" alt="${escapeHtml(art.title)}" />
      <div class="am-prose">
        ${(art.body || []).map((p) => `<p>${formatInlineBold(p)}</p>`).join('')}
      </div>

      ${relatedProducts.length ? `
        <div class="am-related">
          <h3>Ferramentas reais citadas nesta leitura (Mercado Livre)</h3>
          <div class="am-related-list">
            ${relatedProducts.map((p) => `
              <div class="am-related-card">
                <span class="am-related-card__brand">${escapeHtml(p.brand)} · ${escapeHtml(p.partCode)}</span>
                <span class="am-related-card__title">${escapeHtml(p.title)}</span>
                <div class="am-related-card__foot">
                  <span class="specimen-card__price" style="font-size:0.78rem">${escapeHtml(p.priceRef.replace(/\s*\(ref\..*?\)/i, ''))}</span>
                  <a href="${escapeHtml(getAffiliateUrl(p))}" target="_blank" rel="noopener noreferrer sponsored" class="btn-ml" style="height:28px;font-size:0.73rem">Ver no ML ↗</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="pm-actions" style="margin-top:24px">
        <span style="font-size:0.8rem;color:var(--ink-500)">Quer transformar este conteúdo em publicação técnica?</span>
        <button type="button" class="btn btn--outline" data-open-studio-for="${art.id}">Abrir roteiro no Estúdio LinkedIn</button>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    ['productModal', 'articleModal', 'curatorDrawer'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    document.body.style.overflow = '';
  }

  /* =====================================================================
     DRAWER DO CURADOR (MELI.LA & ESTÚDIO LINKEDIN)
     ===================================================================== */
  function updateAffiliateCounters() {
    const active = countActiveAffiliates();
    const text = `${active} / ${products.length}`;
    const bandEl = document.getElementById('bandAffiliateCount');
    const drawerEl = document.getElementById('drawerLinksCount');
    if (bandEl) bandEl.textContent = text;
    if (drawerEl) drawerEl.textContent = `(${active}/${products.length})`;
  }

  function renderAffiliateList() {
    const listEl = document.getElementById('affiliateList');
    if (!listEl) return;
    const q = state.curatorSearch.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (!q) return true;
      return `${p.brand} ${p.title} ${p.partCode}`.toLowerCase().includes(q);
    });

    listEl.innerHTML = filtered.map((p) => {
      const current = state.affiliateLinks[p.id] || '';
      const active = hasCustomAffiliate(p.id);
      return `
        <div class="aff-row${active ? ' is-active' : ''}" data-aff-id="${p.id}">
          <div class="aff-row__head">
            <span class="aff-row__name">${escapeHtml(p.brand)} — ${escapeHtml(p.title)}</span>
            <a href="${escapeHtml(p.mlUrl)}" target="_blank" rel="noopener noreferrer" class="aff-row__open">Abrir ML ↗</a>
          </div>
          <div class="aff-row__controls">
            <input type="url" value="${escapeHtml(current)}" placeholder="https://meli.la/..." aria-label="Link afiliado para ${escapeHtml(p.title)}" />
            <button type="button" class="aff-row__save" data-save-aff="${p.id}">Salvar</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function populateStudioSelect() {
    const sel = document.getElementById('studioItemSelect');
    if (!sel) return;
    const prodOpts = products.map((p) => `<option value="${p.id}">[ML] ${escapeHtml(p.brand)} — ${escapeHtml(p.title)}</option>`).join('');
    const artOpts = articles.map((a) => `<option value="${a.id}">[${a.type === 'tip' ? 'Dica' : 'Notícia'}] ${escapeHtml(a.title)}</option>`).join('');
    sel.innerHTML = `<optgroup label="Ferramentas Mercado Livre">${prodOpts}</optgroup><optgroup label="Dicas & Notícias">${artOpts}</optgroup>`;
    generateLinkedinDraft();
  }

  function generateLinkedinDraft() {
    const sel = document.getElementById('studioItemSelect');
    const angleSel = document.getElementById('studioAngleSelect');
    const ta = document.getElementById('studioTextarea');
    if (!sel || !angleSel || !ta) return;

    const item = byId[sel.value] || products[0];
    const angle = angleSel.value;
    let draft = '';

    if (item.type === 'product') {
      const specs = (item.specs || []).join(' · ');
      if (angle === 'field') {
        draft = `${item.linkedinHook}\n\nNa prática de manutenção, o equipamento certo economiza horas de retrabalho e evita diagnóstico errado.\n\nNo caso do ${item.title} (${item.brand}):\n• ${item.subtitle}\n• Destaques: ${specs}\n• Faixa de referência: ${item.priceRef}\n\nDeixei a ficha técnica completa e a referência atual no Mercado Livre organizadas na BANCADA (link no 1º comentário).\n\nQual ferramenta já salvou seu turno em uma parada inesperada?\n\n#ManutencaoIndustrial #Engenharia #AutomacaoIndustrial`;
      } else if (angle === 'checklist') {
        draft = `Checklist rápido antes de comprar ${item.brand} para bancada industrial:\n\n1. Confira a aplicação real: ${item.subtitle}\n2. Verifique as especificações mínimas: ${specs}\n3. Compare o custo da ferramenta (${item.priceRef}) com uma única hora de linha parada.\n\n${item.linkedinHook}\n\nO catálogo completo com fichas técnicas está no 1º comentário.\n\n#Confiabilidade #Manutencao #Industria`;
      } else {
        draft = `Sem rodeios: ${item.linkedinHook}\n\nEquipamento que costumo recomendar para quem busca confiabilidade sem jogar dinheiro fora:\n→ ${item.title}\n→ ${specs}\n→ Referência atual: ${item.priceRef}\n\nLink verificado no Mercado Livre + guia técnico no 1º comentário.\n\n#ManutencaoIndustrial #Ferramentas #ChaoDeFabrica`;
      }
    } else {
      const firstPara = (item.body && item.body[0] ? item.body[0].replace(/\*\*/g, '') : item.subtitle);
      draft = `${item.linkedinHook}\n\n${item.title}\n\n${firstPara}\n\nOrganizei o passo a passo completo e os instrumentos citados no Caderno de Campo da BANCADA (link no 1º comentário para não derrubar o alcance por aqui).\n\nComo sua equipe lida com isso no dia a dia da planta?\n\n#ManutencaoIndustrial #EngenhariaDeManutencao #Industria`;
    }

    ta.value = draft;
  }

  function openCuratorDrawer(tab = 'links', preselectItemId = null) {
    closeAllModals();
    const drawer = document.getElementById('curatorDrawer');
    if (!drawer) return;
    drawer.hidden = false;
    document.body.style.overflow = 'hidden';
    switchCuratorTab(tab);
    if (preselectItemId) {
      const sel = document.getElementById('studioItemSelect');
      if (sel && byId[preselectItemId]) {
        sel.value = preselectItemId;
        generateLinkedinDraft();
      }
    }
  }

  function switchCuratorTab(tab) {
    state.curatorTab = tab;
    document.querySelectorAll('[data-ctab]').forEach((btn) => {
      const active = btn.dataset.ctab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('curatorPaneLinks').hidden = tab !== 'links';
    document.getElementById('curatorPaneLinkedin').hidden = tab !== 'linkedin';
    document.getElementById('curatorPaneRules').hidden = tab !== 'rules';
  }

  /* =====================================================================
     EVENTOS GLOBAIS
     ===================================================================== */
  function bindEvents() {
    // Clique nas 5 colunas de área
    document.getElementById('tracksIndex').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-track]');
      if (!btn) return;
      state.activeTrack = btn.dataset.selectTrack;
      renderTracksIndex();
      renderCatalogTabs();
      renderCatalog();
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Abas de filtro do catálogo
    document.getElementById('catalogTrackTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-catalog-tab]');
      if (!btn) return;
      state.activeTrack = btn.dataset.catalogTab;
      renderTracksIndex();
      renderCatalogTabs();
      renderCatalog();
    });

    // Busca e ordenação do catálogo
    document.getElementById('catalogSearch').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('catalogSort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    document.getElementById('resetCatalogFiltersBtn').addEventListener('click', () => {
      state.activeTrack = 'all';
      state.searchQuery = '';
      document.getElementById('catalogSearch').value = '';
      renderTracksIndex();
      renderCatalogTabs();
      renderCatalog();
    });

    // Botão Salvos no cabeçalho
    document.getElementById('openSavedBtn').addEventListener('click', () => {
      if (state.savedIds.size === 0) {
        showToast('Clique na estrela (☆) em qualquer ferramenta para salvar sua lista.');
        return;
      }
      state.activeTrack = 'saved';
      renderTracksIndex();
      renderCatalogTabs();
      renderCatalog();
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Filtros do Caderno de Campo
    document.getElementById('journalFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jfilter]');
      if (!btn) return;
      state.journalFilter = btn.dataset.jfilter;
      document.querySelectorAll('[data-jfilter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderJournal();
    });

    // Delegação global para abrir ficha técnica, artigo, salvar e abrir estúdio
    document.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-toggle-save]');
      if (saveBtn) {
        const id = saveBtn.dataset.toggleSave;
        if (state.savedIds.has(id)) {
          state.savedIds.delete(id);
          showToast('Removido dos salvos.');
        } else {
          state.savedIds.add(id);
          showToast('Ferramenta salva na sua lista.');
        }
        persistSaved();
        updateSavedCount();
        renderCatalog();
        const pm = document.getElementById('productModal');
        if (pm && !pm.hidden) openProductModal(id);
        return;
      }

      const openProd = e.target.closest('[data-open-product]');
      if (openProd && !e.target.closest('a')) {
        openProductModal(openProd.dataset.openProduct);
        return;
      }

      const openArt = e.target.closest('[data-open-article]');
      if (openArt && !e.target.closest('a')) {
        openArticleModal(openArt.dataset.openArticle);
        return;
      }

      const switchArt = e.target.closest('[data-switch-article]');
      if (switchArt) {
        closeAllModals();
        openArticleModal(switchArt.dataset.switchArticle);
        return;
      }

      const openStudio = e.target.closest('[data-open-studio-for]');
      if (openStudio) {
        openCuratorDrawer('linkedin', openStudio.dataset.openStudioFor);
        return;
      }

      const closeModalBtn = e.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        closeAllModals();
        return;
      }

      if (e.target.classList.contains('modal-backdrop') || e.target.classList.contains('drawer-backdrop')) {
        closeAllModals();
      }
    });

    // Aberturas do Painel do Curador
    document.getElementById('openCuratorBtn').addEventListener('click', () => openCuratorDrawer('links'));
    document.getElementById('openMeliManagerBtn').addEventListener('click', () => openCuratorDrawer('links'));
    document.getElementById('openLinkedinStudioBtn').addEventListener('click', () => openCuratorDrawer('linkedin'));
    document.getElementById('footerCuratorBtn').addEventListener('click', () => openCuratorDrawer('links'));
    document.getElementById('closeCuratorBtn').addEventListener('click', closeAllModals);

    document.querySelectorAll('[data-ctab]').forEach((btn) => {
      btn.addEventListener('click', () => switchCuratorTab(btn.dataset.ctab));
    });

    document.getElementById('curatorSearch').addEventListener('input', (e) => {
      state.curatorSearch = e.target.value;
      renderAffiliateList();
    });

    document.getElementById('affiliateList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-save-aff]');
      if (!btn) return;
      const id = btn.dataset.saveAff;
      const row = btn.closest('.aff-row');
      const input = row ? row.querySelector('input') : null;
      if (!input) return;
      const val = input.value.trim();
      if (val && !/^https?:\/\//i.test(val)) {
        showToast('Cole um link completo começando com https:// (ex.: https://meli.la/...).');
        return;
      }
      if (val) {
        state.affiliateLinks[id] = val;
        showToast('Link meli.la salvo e aplicado em todo o site.');
      } else {
        delete state.affiliateLinks[id];
        showToast('Link personalizado removido (voltou ao anúncio original).');
      }
      saveAffiliateLinks();
      updateAffiliateCounters();
      renderAffiliateList();
      renderCatalog();
      renderConveyor(state.activeSceneId);
    });

    document.getElementById('exportLinksBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.affiliateLinks, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bancada-links-meli.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON dos links baixado.');
    });

    document.getElementById('resetLinksBtn').addEventListener('click', () => {
      if (countActiveAffiliates() === 0) {
        showToast('Nenhum link personalizado salvo para limpar.');
        return;
      }
      state.affiliateLinks = {};
      saveAffiliateLinks();
      updateAffiliateCounters();
      renderAffiliateList();
      renderCatalog();
      renderConveyor(state.activeSceneId);
      showToast('Todos os links voltaram aos anúncios originais do Mercado Livre.');
    });

    // Estúdio LinkedIn
    document.getElementById('studioItemSelect').addEventListener('change', generateLinkedinDraft);
    document.getElementById('studioAngleSelect').addEventListener('change', generateLinkedinDraft);

    document.getElementById('copyPostBtn').addEventListener('click', () => {
      const text = document.getElementById('studioTextarea').value;
      copyText(text, 'Texto do post copiado! Cole no LinkedIn.');
    });

    document.getElementById('copyCommentBtn').addEventListener('click', () => {
      const id = document.getElementById('studioItemSelect').value;
      const item = byId[id];
      const pageUrl = window.location.href.split('#')[0];
      let comment = `Curadoria técnica completa (BANCADA): ${pageUrl}`;
      if (item && item.type === 'product') {
        comment = `Link verificado do ${item.brand} no Mercado Livre: ${getAffiliateUrl(item)}\nFicha completa e outros instrumentos: ${pageUrl}`;
      }
      copyText(comment, '1º comentário com link copiado!');
    });

    // Atalhos de teclado (Esc fecha modais/modo cena; Shift+M abre curador)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
        const stage = document.getElementById('stageSection');
        if (stage && stage.classList.contains('is-clean-view')) {
          stage.classList.remove('is-clean-view');
          document.getElementById('restoreStageBtn').hidden = true;
        }
      } else if (e.shiftKey && (e.key === 'M' || e.key === 'm') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
        openCuratorDrawer('links');
      }
    });
  }

  /* =====================================================================
     INICIALIZAÇÃO
     ===================================================================== */
  function boot() {
    initMasthead();
    initScenes();
    renderConveyor(state.activeSceneId);
    initConveyorControls();
    renderTracksIndex();
    updateSavedCount();
    renderCatalog();
    renderJournal();
    updateAffiliateCounters();
    renderAffiliateList();
    populateStudioSelect();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
