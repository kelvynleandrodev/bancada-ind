/**
 * BANCADA IND — Controlador de Interface, Afiliados ML & Gerador LinkedIn
 */

(function () {
  const DATA = window.BANCADA_DATA;
  const ASSETS = window.EMBEDDED_ASSETS || {};
  const STORAGE_KEY_AFF = 'bancada_ind_affiliate_links_v1';
  const STORAGE_KEY_SAVED = 'bancada_ind_saved_ids_v1';

  const assetSrc = (path) => (ASSETS[path] ? ASSETS[path] : path);

  const state = {
    activeTrackId: DATA.tracks[0].id,
    activeFilter: 'all',
    activeDrawerTab: 'links',
    affiliateLinks: loadJson(STORAGE_KEY_AFF, {}),
    savedIds: new Set(loadJson(STORAGE_KEY_SAVED, [])),
    sceneEngine: null,
    activeSceneIndex: 0
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignora restrição de storage em iframes privados
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getProductUrl(item) {
    const custom = state.affiliateLinks[item.id];
    return (custom && custom.trim()) ? custom.trim() : item.mlUrl;
  }

  function hasCustomAffiliate(item) {
    return Boolean(state.affiliateLinks[item.id] && state.affiliateLinks[item.id].trim());
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  /* ======================================================================
   * INICIALIZAÇÃO DE IMAGENS EMBUTIDAS & ESTATÍSTICAS
   * ====================================================================== */
  function hydrateStaticImages() {
    const heroPoster = document.getElementById('hero-poster-img');
    if (heroPoster) heroPoster.src = assetSrc('assets/poster_medicao.jpg');

    const prodCount = DATA.items.filter((i) => i.type === 'product').length;
    const artCount = DATA.items.filter((i) => i.type !== 'product').length;
    const elP = document.getElementById('stat-products');
    const elA = document.getElementById('stat-articles');
    if (elP) elP.textContent = String(prodCount);
    if (elA) elA.textContent = String(artCount);
    updateSavedBadge();
  }

  function updateSavedBadge() {
    const badge = document.getElementById('saved-count');
    if (!badge) return;
    const n = state.savedIds.size;
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }

  /* ======================================================================
   * MOTOR DE CENAS INDUSTRIAIS (CONTROLE UI)
   * ====================================================================== */
  function initScenes() {
    const canvas = document.getElementById('scene-canvas');
    renderSceneButtons();

    state.sceneEngine = new window.IndustrialSceneEngine(canvas, DATA.scenes, {
      onSceneChange: (idx, scene) => {
        state.activeSceneIndex = idx;
        updateSceneHud(idx, scene);
      },
      onStatusChange: (text) => {
        const el = document.getElementById('scene-hud-status');
        if (el) el.textContent = text;
      },
      onProgress: (ratio) => {
        document.querySelectorAll('.scene-btn-progress').forEach((bar, i) => {
          bar.style.width = i === state.activeSceneIndex ? `${Math.round(ratio * 100)}%` : '0%';
        });
      }
    });

    updateSceneHud(0, DATA.scenes[0]);

    document.getElementById('scene-play-btn').addEventListener('click', () => {
      const playing = state.sceneEngine.togglePlay();
      const icon = document.getElementById('play-icon');
      icon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
        : '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
      showToast(playing ? 'Animação retomada' : 'Animação pausada');
    });

    document.getElementById('scene-next-btn').addEventListener('click', () => {
      state.sceneEngine.goToScene(state.activeSceneIndex + 1, true);
    });

    document.getElementById('cinema-toggle-btn').addEventListener('click', () => {
      document.body.classList.add('cinema-mode');
      document.getElementById('exit-cinema-btn').hidden = false;
    });

    document.getElementById('exit-cinema-btn').addEventListener('click', () => {
      document.body.classList.remove('cinema-mode');
      document.getElementById('exit-cinema-btn').hidden = true;
    });
  }

  function renderSceneButtons() {
    const list = document.getElementById('scene-list');
    list.innerHTML = DATA.scenes.map((s, idx) => `
      <button type="button" class="scene-btn ${idx === 0 ? 'active' : ''}" data-scene-idx="${idx}" id="scene-btn-${s.id}">
        <span class="scene-btn-left">
          <span class="scene-btn-idx">${s.index}</span>
          <span>${escapeHtml(s.shortTitle)}</span>
        </span>
        <span style="font-size:11px;opacity:0.65;z-index:1;">↗</span>
        <span class="scene-btn-progress"></span>
      </button>
    `).join('');

    list.querySelectorAll('.scene-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sceneIdx);
        state.sceneEngine.goToScene(idx, true);
      });
    });
  }

  function updateSceneHud(idx, scene) {
    const idxEl = document.getElementById('scene-hud-index');
    if (idxEl) idxEl.textContent = `CENA ${scene.index} / 0${DATA.scenes.length}`;
    document.querySelectorAll('.scene-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
    });
  }

  /* ======================================================================
   * TRILHAS (PÔSTERES VERTICAIS) + PAINEL EXPANDIDO
   * ====================================================================== */
  function renderTracks() {
    const grid = document.getElementById('tracks-grid');
    grid.innerHTML = DATA.tracks.map((tr) => {
      const items = DATA.items.filter((i) => i.trackId === tr.id);
      const prodCount = items.filter((i) => i.type === 'product').length;
      const artCount = items.length - prodCount;
      const active = tr.id === state.activeTrackId;
      return `
        <button type="button" class="track-card ${active ? 'active' : ''}" data-track-id="${tr.id}" id="track-card-${tr.id}">
          <img src="${assetSrc(tr.poster)}" alt="${escapeHtml(tr.title)}" loading="lazy" />
          <div class="track-overlay">
            <span class="track-code">${escapeHtml(tr.code)}</span>
            <div>
              <h3 class="track-title">${escapeHtml(tr.title)}</h3>
              <span class="track-count">${prodCount} produtos • ${artCount} ${artCount === 1 ? 'artigo' : 'artigos'}</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.track-card').forEach((card) => {
      card.addEventListener('click', () => {
        state.activeTrackId = card.dataset.trackId;
        renderTracks();
        renderModulePanel();
        positionPointer();
      });
    });

    requestAnimationFrame(positionPointer);
  }

  function positionPointer() {
    const pointer = document.getElementById('panel-pointer');
    const wrapper = document.querySelector('.panel-wrapper');
    const activeCard = document.querySelector(`.track-card[data-track-id="${state.activeTrackId}"]`);
    if (!pointer || !wrapper || !activeCard) return;
    const wRect = wrapper.getBoundingClientRect();
    const cRect = activeCard.getBoundingClientRect();
    const center = cRect.left + cRect.width * 0.5 - wRect.left - 9;
    const clamped = Math.max(16, Math.min(wRect.width - 34, center));
    pointer.style.marginLeft = `${clamped}px`;
  }

  function renderModulePanel() {
    const track = DATA.tracks.find((t) => t.id === state.activeTrackId) || DATA.tracks[0];
    document.getElementById('panel-eyebrow').textContent = `${track.code} • CURADORIA & CONTEÚDO`;
    document.getElementById('panel-title').textContent = track.title;
    document.getElementById('panel-desc').textContent = track.description;

    document.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.filter === state.activeFilter);
    });

    const rowsEl = document.getElementById('module-rows');
    const filtered = DATA.items.filter((item) => {
      const matchTrack = item.trackId === track.id;
      const matchType = state.activeFilter === 'all' || item.type === state.activeFilter;
      return matchTrack && matchType;
    });

    if (!filtered.length) {
      rowsEl.innerHTML = `<div class="empty-state">Nenhum item deste tipo nesta trilha. Troque o filtro para “Todos” ou explore outras trilhas.</div>`;
      return;
    }

    rowsEl.innerHTML = filtered.map((item) => renderRowHtml(item)).join('');
    bindRowEvents(rowsEl);
  }

  function renderRowHtml(item) {
    const isSaved = state.savedIds.has(item.id);
    if (item.type === 'product') {
      const targetUrl = getProductUrl(item);
      const custom = hasCustomAffiliate(item);
      return `
        <article class="content-row" data-item-id="${item.id}">
          <div class="row-thumb">
            <img src="${assetSrc(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" />
            <span class="row-thumb-badge">PRODUTO ML</span>
          </div>
          <div class="row-body">
            <div class="row-meta-top">
              <span class="row-brand">${escapeHtml(item.brand)}</span>
              <span>•</span>
              <span>${escapeHtml(item.rating)}</span>
              ${custom ? `<span class="row-affiliate-ready">• Link meli.la ativo</span>` : ''}
            </div>
            <h3 class="row-title">${escapeHtml(item.title)}</h3>
            <p class="row-subtitle">${escapeHtml(item.subtitle)}</p>
            <div class="spec-list">
              ${(item.specs || []).map((sp) => `<span class="spec-tag">${escapeHtml(sp)}</span>`).join('')}
            </div>
          </div>
          <div class="row-actions">
            <span class="row-price">${escapeHtml(item.priceRef)}</span>
            <div class="row-btn-group">
              <button type="button" class="row-icon-btn ${isSaved ? 'saved' : ''}" data-save-id="${item.id}" title="Salvar na bancada" aria-label="Salvar item">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
              </button>
              <button type="button" class="row-icon-btn" data-li-id="${item.id}" title="Gerar post pro LinkedIn" aria-label="Gerar post para LinkedIn">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </button>
              <a class="btn-lime btn-lime-sm" href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener noreferrer">
                Ver no ML ↗
              </a>
            </div>
          </div>
        </article>
      `;
    }

    const isNews = item.type === 'news';
    return `
      <article class="content-row" data-item-id="${item.id}">
        <div class="row-thumb">
          <img src="${assetSrc(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          <span class="row-thumb-badge ${isNews ? 'type-news' : 'type-tip'}">${isNews ? 'NOTÍCIA' : 'DICA'}</span>
        </div>
        <div class="row-body">
          <div class="row-meta-top">
            <span class="row-brand" style="color:${isNews ? 'var(--amber)' : 'var(--text-primary)'}">${isNews ? escapeHtml(item.source || 'Setor') : 'Guia Prático'}</span>
            <span>•</span>
            <span>${escapeHtml(item.date)} • ${escapeHtml(item.readTime)}</span>
          </div>
          <h3 class="row-title">${escapeHtml(item.title)}</h3>
          <p class="row-subtitle">${escapeHtml(item.subtitle)}</p>
        </div>
        <div class="row-actions">
          <div class="row-btn-group">
            <button type="button" class="row-icon-btn ${isSaved ? 'saved' : ''}" data-save-id="${item.id}" title="Salvar artigo" aria-label="Salvar artigo">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            </button>
            <button type="button" class="row-icon-btn" data-li-id="${item.id}" title="Gerar post pro LinkedIn" aria-label="Gerar post para LinkedIn">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
            </button>
            <button type="button" class="btn-lime btn-lime-sm" data-read-id="${item.id}">
              ${isNews ? 'Ler Notícia' : 'Ler Guia'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindRowEvents(container) {
    container.querySelectorAll('[data-save-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSave(btn.dataset.saveId);
      });
    });
    container.querySelectorAll('[data-li-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openHubDrawer('linkedin', btn.dataset.liId);
      });
    });
    container.querySelectorAll('[data-read-id]').forEach((btn) => {
      btn.addEventListener('click', () => openReader(btn.dataset.readId));
    });
  }

  function toggleSave(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast('Removido dos salvos');
    } else {
      state.savedIds.add(id);
      showToast('Salvo na sua bancada');
    }
    saveJson(STORAGE_KEY_SAVED, Array.from(state.savedIds));
    updateSavedBadge();
    renderModulePanel();
    if (!document.getElementById('hub-drawer').hidden && state.activeDrawerTab === 'saved') {
      renderDrawerBody();
    }
  }

  /* ======================================================================
   * SEÇÃO EDITORIAL (DICAS & NOTÍCIAS)
   * ====================================================================== */
  function renderEditorialGrid() {
    const grid = document.getElementById('editorial-grid');
    const articles = DATA.items.filter((i) => i.type === 'tip' || i.type === 'news');
    grid.innerHTML = articles.map((a) => {
      const isNews = a.type === 'news';
      return `
        <button type="button" class="editorial-card" data-read-id="${a.id}" id="editorial-${a.id}">
          <div class="editorial-thumb">
            <img src="${assetSrc(a.thumbnail)}" alt="${escapeHtml(a.title)}" loading="lazy" />
          </div>
          <div class="editorial-content">
            <span class="editorial-meta ${isNews ? 'news' : ''}">${isNews ? 'Notícia • Setor Industrial' : 'Dica Técnica • Bancada'}</span>
            <h3>${escapeHtml(a.title)}</h3>
            <p>${escapeHtml(a.subtitle)}</p>
            <div class="editorial-foot">
              <span>${escapeHtml(a.date)} · ${escapeHtml(a.readTime)}</span>
              <span>Ler agora →</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-read-id]').forEach((card) => {
      card.addEventListener('click', () => openReader(card.dataset.readId));
    });
  }

  /* ======================================================================
   * MODAL DE LEITURA DE ARTIGOS / GUIAS
   * ====================================================================== */
  function formatMarkdownInline(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code style="color:var(--lime);font-family:var(--font-mono)">$1</code>');
  }

  function openReader(id) {
    const item = DATA.items.find((i) => i.id === id);
    if (!item) return;
    const isNews = item.type === 'news';
    document.getElementById('reader-eyebrow').textContent = isNews ? 'NOTÍCIA DO SETOR' : 'DICA TÉCNICA DE BANCADA';
    const related = (item.relatedIds || [])
      .map((rid) => DATA.items.find((x) => x.id === rid))
      .filter(Boolean);

    document.getElementById('reader-content').innerHTML = `
      <div class="reader-hero"><img src="${assetSrc(item.thumbnail)}" alt="${escapeHtml(item.title)}" /></div>
      <h2 class="reader-title">${escapeHtml(item.title)}</h2>
      <div class="reader-meta">${escapeHtml(item.date)} · ${escapeHtml(item.readTime)}${item.source ? ' · Fonte: ' + escapeHtml(item.source) : ''}</div>
      <div class="reader-body">
        ${(item.body || []).map((p) => `<p>${formatMarkdownInline(p)}</p>`).join('')}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
        <button type="button" class="btn-ghost" id="reader-li-btn">Gerar post LinkedIn deste conteúdo</button>
      </div>
      ${related.length ? `
        <div class="reader-related">
          <h4>Ferramentas citadas (Mercado Livre)</h4>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${related.map((p) => `
              <div class="search-hit" style="cursor:default;">
                <div>
                  <strong style="font-size:13.5px;display:block;">${escapeHtml(p.title)}</strong>
                  <span style="font-size:12px;color:var(--text-muted);">${escapeHtml(p.priceRef || '')}</span>
                </div>
                <a class="btn-lime btn-lime-sm" href="${escapeHtml(getProductUrl(p))}" target="_blank" rel="noopener noreferrer">Ver no ML ↗</a>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    document.getElementById('reader-li-btn').addEventListener('click', () => {
      closeModal('reader-modal');
      openHubDrawer('linkedin', item.id);
    });
    openModal('reader-modal');
  }

  /* ======================================================================
   * BUSCA GLOBAL
   * ====================================================================== */
  function openSearch() {
    openModal('search-modal');
    const input = document.getElementById('global-search-input');
    input.value = '';
    renderSearchResults('');
    setTimeout(() => input.focus(), 60);
  }

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    const hits = DATA.items.filter((i) => {
      if (!query) return true;
      const hay = `${i.title} ${i.subtitle} ${i.brand || ''} ${(i.specs || []).join(' ')}`.toLowerCase();
      return hay.includes(query);
    }).slice(0, 12);

    const box = document.getElementById('search-results');
    if (!hits.length) {
      box.innerHTML = `<div class="empty-state">Nenhum resultado encontrado para “${escapeHtml(q)}”.</div>`;
      return;
    }

    box.innerHTML = hits.map((item) => {
      const label = item.type === 'product' ? 'Produto ML' : (item.type === 'news' ? 'Notícia' : 'Dica');
      return `
        <button type="button" class="search-hit" data-hit-id="${item.id}">
          <div>
            <span style="font-size:10.5px;color:${item.type === 'news' ? 'var(--amber)' : 'var(--lime)'};font-weight:700;text-transform:uppercase;">${label}</span>
            <strong style="display:block;font-size:13.5px;margin-top:2px;">${escapeHtml(item.title)}</strong>
          </div>
          <span style="font-size:12px;color:var(--text-muted);white-space:nowrap;">${item.type === 'product' ? escapeHtml(item.priceRef) : 'Abrir →'}</span>
        </button>
      `;
    }).join('');

    box.querySelectorAll('.search-hit').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = DATA.items.find((x) => x.id === btn.dataset.hitId);
        closeModal('search-modal');
        if (!item) return;
        if (item.type === 'product') {
          state.activeTrackId = item.trackId;
          state.activeFilter = 'product';
          renderTracks();
          renderModulePanel();
          document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
        } else {
          openReader(item.id);
        }
      });
    });
  }

  /* ======================================================================
   * DRAWER: PAINEL DE AFILIADO ML (meli.la) & GERADOR LINKEDIN
   * ====================================================================== */
  let selectedLiItemId = DATA.items[0].id;

  function openHubDrawer(tab = 'links', itemId = null) {
    state.activeDrawerTab = tab;
    if (itemId) selectedLiItemId = itemId;
    document.getElementById('hub-drawer').hidden = false;
    document.querySelectorAll('.drawer-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.drawerTab === tab);
    });
    renderDrawerBody();
  }

  function renderDrawerBody() {
    const body = document.getElementById('drawer-body');
    if (state.activeDrawerTab === 'links') {
      const products = DATA.items.filter((i) => i.type === 'product');
      const configuredCount = products.filter((p) => hasCustomAffiliate(p)).length;
      body.innerHTML = `
        <div class="helper-box">
          <strong>Fluxo real do Mercado Livre Afiliados:</strong><br/>
          Clique em “Abrir ML” no item abaixo, gere seu link encurtado <code>meli.la</code> na barra de afiliado e cole aqui. Todos os botões “Ver no ML ↗” do site passam a usar seu link automaticamente (<strong>${configuredCount}/${products.length}</strong> configurados).
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-ghost btn-lime-sm" id="export-aff-btn" style="flex:1;">Exportar JSON</button>
          <button type="button" class="btn-ghost btn-lime-sm" id="reset-aff-btn" style="flex:1;">Limpar links</button>
        </div>
        ${products.map((p) => `
          <div class="aff-card">
            <div class="aff-card-top">
              <strong>${escapeHtml(p.brand)} — ${escapeHtml(p.title)}</strong>
              <a href="${escapeHtml(p.mlUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--lime);font-size:11px;text-decoration:none;white-space:nowrap;flex-shrink:0;">Abrir ML ↗</a>
            </div>
            <div class="aff-input-row">
              <input class="aff-input" type="url" placeholder="Cole seu link https://meli.la/..." value="${escapeHtml(state.affiliateLinks[p.id] || '')}" data-aff-input="${p.id}" />
              <button type="button" class="btn-lime btn-lime-sm" data-aff-save="${p.id}">Salvar</button>
            </div>
          </div>
        `).join('')}
      `;

      body.querySelectorAll('[data-aff-save]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.affSave;
          const inp = body.querySelector(`[data-aff-input="${id}"]`);
          const val = (inp.value || '').trim();
          if (val) {
            state.affiliateLinks[id] = val;
            showToast('Link meli.la salvo e aplicado no site!');
          } else {
            delete state.affiliateLinks[id];
            showToast('Restaurado link original do catálogo');
          }
          saveJson(STORAGE_KEY_AFF, state.affiliateLinks);
          renderModulePanel();
          renderDrawerBody();
        });
      });

      document.getElementById('export-aff-btn').addEventListener('click', () => {
        copyText(JSON.stringify(state.affiliateLinks, null, 2), 'JSON de links copiado!');
      });
      document.getElementById('reset-aff-btn').addEventListener('click', () => {
        state.affiliateLinks = {};
        saveJson(STORAGE_KEY_AFF, {});
        renderModulePanel();
        renderDrawerBody();
        showToast('Links locais restaurados');
      });
      return;
    }

    if (state.activeDrawerTab === 'linkedin') {
      const currentItem = DATA.items.find((i) => i.id === selectedLiItemId) || DATA.items[0];
      body.innerHTML = `
        <div class="helper-box">
          <strong>Estratégia LinkedIn B2B:</strong> evite jogar link direto de venda no post principal. Publique valor técnico no feed e mande o leitor para o seu portal (<strong>BANCADA IND</strong>) — ou coloque o link no primeiro comentário.
        </div>
        <label class="li-label">
          Escolher produto, dica ou notícia
          <select id="li-item-select" class="li-select">
            ${DATA.items.map((i) => `<option value="${i.id}" ${i.id === currentItem.id ? 'selected' : ''}>[${i.type === 'product' ? 'ML' : i.type === 'news' ? 'NOTÍCIA' : 'DICA'}] ${escapeHtml(i.title)}</option>`).join('')}
          </select>
        </label>
        <label class="li-label">
          Abordagem do post
          <select id="li-tone-select" class="li-select">
            <option value="autoridade">Autoridade Técnica (Problema → Solução)</option>
            <option value="comparativo">Curadoria de Bancada (Por que escolhi)</option>
            <option value="seguranca">Alerta de Segurança &amp; Confiabilidade</option>
          </select>
        </label>
        <label class="li-label">
          Texto pronto para copiar
          <textarea id="li-post-output" class="li-textarea"></textarea>
        </label>
        <button type="button" class="btn-lime" id="li-copy-btn">Copiar post para LinkedIn</button>
      `;

      const updatePost = () => {
        const it = DATA.items.find((x) => x.id === document.getElementById('li-item-select').value);
        const tone = document.getElementById('li-tone-select').value;
        document.getElementById('li-post-output').value = generateLinkedInPost(it, tone);
      };

      document.getElementById('li-item-select').addEventListener('change', (e) => {
        selectedLiItemId = e.target.value;
        updatePost();
      });
      document.getElementById('li-tone-select').addEventListener('change', updatePost);
      document.getElementById('li-copy-btn').addEventListener('click', () => {
        copyText(document.getElementById('li-post-output').value, 'Post copiado! Cole no LinkedIn.');
      });
      updatePost();
      return;
    }

    // Saved tab
    const saved = DATA.items.filter((i) => state.savedIds.has(i.id));
    if (!saved.length) {
      body.innerHTML = `<div class="empty-state">Você ainda não salvou nenhum produto ou guia. Clique no ícone de marcador nos cards.</div>`;
      return;
    }
    body.innerHTML = saved.map((s) => `
      <div class="aff-card">
        <div class="aff-card-top">
          <strong>${escapeHtml(s.title)}</strong>
          <span>${s.type === 'product' ? escapeHtml(s.priceRef) : escapeHtml(s.readTime)}</span>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn-ghost btn-lime-sm" data-rm-saved="${s.id}">Remover</button>
          ${s.type === 'product'
            ? `<a class="btn-lime btn-lime-sm" href="${escapeHtml(getProductUrl(s))}" target="_blank" rel="noopener noreferrer">Ver no ML ↗</a>`
            : `<button type="button" class="btn-lime btn-lime-sm" data-open-saved="${s.id}">Ler</button>`}
        </div>
      </div>
    `).join('');

    body.querySelectorAll('[data-rm-saved]').forEach((b) => {
      b.addEventListener('click', () => toggleSave(b.dataset.rmSaved));
    });
    body.querySelectorAll('[data-open-saved]').forEach((b) => {
      b.addEventListener('click', () => {
        closeModal('hub-drawer');
        openReader(b.dataset.openSaved);
      });
    });
  }

  function generateLinkedInPost(item, tone) {
    const hook = item.linkedinHook || item.subtitle;
    const specs = item.specs ? item.specs.join(' · ') : '';
    const linkHint = item.type === 'product'
      ? `Deixei a ficha técnica completa e a referência atual no Mercado Livre lá no meu portal BANCADA IND (link no primeiro comentário para não limitar o alcance).`
      : `Organizei o passo a passo completo e os instrumentos recomendados no portal BANCADA IND (link no primeiro comentário).`;

    if (tone === 'comparativo') {
      return `${hook}\n\nQuando monto uma lista de referência para manutenção industrial, olho 3 pontos práticos:\n1) Segurança normativa e durabilidade no chão de fábrica\n2) Repetibilidade da medição / aperto sob carga real\n3) Custo-benefício frente ao tempo de máquina parada\n\nDestaque desta semana:\n→ ${item.title}${specs ? `\n→ Destaques: ${specs}` : ''}${item.priceRef ? `\n→ Faixa de referência: ${item.priceRef}` : ''}\n\n${linkHint}\n\nQual equipamento você não abre mão na sua maleta hoje?\n\n#ManutencaoIndustrial #Engenharia #Industria #Instrumentacao #Ferramentas`;
    }

    if (tone === 'seguranca') {
      return `⚠️ ${hook}\n\nNa manutenção industrial, improviso com ferramenta inadequada quase sempre cobra a conta de duas formas: retrabalho ou parada crítica.\n\nNo caso de ${item.title}:\n• ${item.subtitle}${specs ? `\n• Especificações-chave: ${specs}` : ''}\n\n${linkHint}\n\nVocê já presenciou alguma falha evitável por falta do instrumento correto?\n\n#SegurancaNoTrabalho #NR10 #ManutencaoPreditiva #EngenhariaDeManutencao`;
    }

    return `${hook}\n\n${item.subtitle}\n\n${item.type === 'product'
      ? `Resumo técnico:\n— Modelo: ${item.title}${specs ? `\n— Specs: ${specs}` : ''}\n— Faixa pesquisada: ${item.priceRef}`
      : `O que você encontra no material:\n— Diagnóstico direto de campo\n— Checklist acionável para o próximo turno\n— Ferramentas recomendadas para cada etapa`}\n\n${linkHint}\n\nSalve este post para consultar na próxima parada programada.\n\n#Industria40 #ManutencaoIndustrial #AutomacaoIndustrial #EngenhariaEletrica`;
  }

  /* ======================================================================
   * MODAIS GENÉRICOS & NAVEGAÇÃO
   * ====================================================================== */
  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  function bindGlobalEvents() {
    window.addEventListener('resize', positionPointer);

    // Nav pills
    document.querySelectorAll('.nav-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.nav-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        const target = pill.dataset.nav;
        if (target === 'inicio') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'product') {
          state.activeFilter = 'product';
          renderModulePanel();
          document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
        } else if (target === 'tip' || target === 'news') {
          state.activeFilter = target;
          renderModulePanel();
          document.getElementById('editorial').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activeFilter = tab.dataset.filter;
        renderModulePanel();
      });
    });

    // Hero buttons
    document.getElementById('hero-cta-catalog').addEventListener('click', () => {
      state.activeFilter = 'product';
      renderModulePanel();
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('hero-cta-affiliate').addEventListener('click', () => openHubDrawer('links'));

    // Topbar icons + FAB
    document.getElementById('open-search-btn').addEventListener('click', openSearch);
    document.getElementById('open-saved-btn').addEventListener('click', () => openHubDrawer('saved'));
    document.getElementById('open-login-btn').addEventListener('click', () => openModal('login-modal'));
    document.getElementById('fab-hub-btn').addEventListener('click', () => openHubDrawer('links'));

    document.getElementById('global-search-input').addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    // Drawer tabs
    document.querySelectorAll('.drawer-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.activeDrawerTab = tab.dataset.drawerTab;
        document.querySelectorAll('.drawer-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderDrawerBody();
      });
    });

    // Fechamento de modais
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    ['search-modal', 'reader-modal', 'hub-drawer', 'login-modal'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('click', (e) => {
        if (e.target === el) closeModal(id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['search-modal', 'reader-modal', 'hub-drawer', 'login-modal'].forEach(closeModal);
      }
    });

    // Login demo
    document.getElementById('demo-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const status = document.getElementById('login-status');
      status.textContent = `Acesso de prévia ativo para ${email}. Seus favoritos e links meli.la ficam salvos neste navegador.`;
      status.hidden = false;
      showToast('Conectado no modo prévia!');
    });
  }

  /* ======================================================================
   * BOOT
   * ====================================================================== */
  hydrateStaticImages();
  initScenes();
  renderTracks();
  renderModulePanel();
  renderEditorialGrid();
  bindGlobalEvents();
})();
