/**
 * BANCADA IND — v2 Controller
 * Controla o revezamento dos 4 parques industriais, o mostrador analógico vivo,
 * o trilho de trilhas com brilho por categoria, grade de produtos ML,
 * leitor de guias/notícias, busca, salvos, links meli.la e gerador LinkedIn.
 */

(function () {
  const DATA = window.BANCADA_DATA;
  const ASSETS = window.EMBEDDED_ASSETS || {};
  const STORAGE_KEY_AFF = 'bancada_ind_affiliate_links_v1';
  const STORAGE_KEY_SAVED = 'bancada_ind_saved_ids_v1';

  const assetSrc = (p) => (ASSETS[p] ? ASSETS[p] : p);

  const TRACK_COLORS = {
    medicao: { cor: '#ffc46b', luz: '#b06a14', label: 'Elétrica' },
    mecanica: { cor: '#ff8a4a', luz: '#e0480c', label: 'Mecânica' },
    preditiva: { cor: '#ff6040', luz: '#a6230d', label: 'Preditiva' },
    eletronica: { cor: '#64b5ff', luz: '#13508e', label: 'Eletrônica' },
    automacao: { cor: '#3ddc7c', luz: '#0f6e37', label: 'Automação' }
  };

  const state = {
    prodFilter: 'all',
    artFilter: 'all',
    activeDrawerTab: 'links',
    selectedLiItemId: DATA.items[0].id,
    activeSceneIndex: 0,
    affiliateLinks: loadJson(STORAGE_KEY_AFF, {}),
    savedIds: new Set(loadJson(STORAGE_KEY_SAVED, [])),
    sceneEngine: null
  };

  function loadJson(k, fb) {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch {
      return fb;
    }
  }

  function saveJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function productUrl(item) {
    const custom = state.affiliateLinks[item.id];
    return (custom && custom.trim()) ? custom.trim() : item.mlUrl;
  }

  function hasCustom(item) {
    return Boolean(state.affiliateLinks[item.id] && state.affiliateLinks[item.id].trim());
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
    }
  }

  /* ======================================================================
   * HEADER SCROLL & IMAGENS ESTÁTICAS
   * ====================================================================== */
  function initHeaderScroll() {
    const topo = document.getElementById('topbar');
    const onScroll = () => {
      topo.classList.toggle('rolado', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.querySelectorAll('.aba').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.aba').forEach((a) => a.classList.remove('ativa'));
        link.classList.add('ativa');
      });
    });

    const bannerImg = document.getElementById('banner-yard-img');
    if (bannerImg) bannerImg.src = assetSrc('assets/bg_crane_lateral.jpg');

    const totalProd = DATA.items.filter((i) => i.type === 'product').length;
    const verTodos = document.getElementById('link-ver-todos');
    if (verTodos) verTodos.textContent = `Ver os ${totalProd} produtos`;
    updateSavedCount();
  }

  function updateSavedCount() {
    const el = document.getElementById('saved-count-inline');
    if (el) el.textContent = String(state.savedIds.size);
  }

  /* ======================================================================
   * MOTOR DE CENAS INDUSTRIAIS (FULL-BLEED HERO)
   * ====================================================================== */
  function initScenes() {
    const canvas = document.getElementById('scene-canvas');
    const list = document.getElementById('scene-list');

    list.innerHTML = DATA.scenes.map((s, idx) => `
      <button type="button" class="cena-tab ${idx === 0 ? 'ativa' : ''}" data-scene-idx="${idx}" id="scene-btn-${s.id}">
        <span class="cena-num">${s.index}</span>
        <span>${esc(s.shortTitle)}</span>
        <span class="cena-prog"></span>
      </button>
    `).join('');

    list.querySelectorAll('.cena-tab').forEach((btn) => {
      btn.addEventListener('click', () => state.sceneEngine.goToScene(Number(btn.dataset.sceneIdx), true));
    });

    state.sceneEngine = new window.IndustrialSceneEngine(canvas, DATA.scenes, {
      onSceneChange: (idx, scene) => {
        state.activeSceneIndex = idx;
        document.querySelectorAll('.cena-tab').forEach((b, i) => b.classList.toggle('ativa', i === idx));
        const hud = document.getElementById('scene-hud-status');
        if (hud) hud.textContent = `Cena ${scene.index} / 0${DATA.scenes.length} · ${scene.shortTitle}`;
      },
      onStatusChange: (txt) => {
        const s = DATA.scenes[state.activeSceneIndex];
        const hud = document.getElementById('scene-hud-status');
        if (hud && s) hud.textContent = `Cena ${s.index} / 0${DATA.scenes.length} · ${txt}`;
      },
      onProgress: (ratio) => {
        document.querySelectorAll('.cena-prog').forEach((bar, i) => {
          bar.style.width = i === state.activeSceneIndex ? `${Math.round(ratio * 100)}%` : '0%';
        });
      }
    });

    document.getElementById('scene-play-btn').addEventListener('click', () => {
      const playing = state.sceneEngine.togglePlay();
      document.getElementById('play-icon').innerHTML = playing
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

  /* ======================================================================
   * MOSTRADOR ANALÓGICO VIVO (TRUE RMS) NA FAIXA "CHÃO DE FÁBRICA"
   * ====================================================================== */
  function initAnalogDial() {
    const ticks = document.getElementById('dial-ticks');
    if (ticks) {
      let html = '';
      for (let i = 0; i <= 20; i++) {
        const ang = (-168 + i * 7.8) * (Math.PI / 180);
        const r1 = i % 5 === 0 ? 96 : 104;
        const r2 = 113;
        const x1 = 170 + Math.cos(ang) * r1;
        const y1 = 186 + Math.sin(ang) * r1;
        const x2 = 170 + Math.cos(ang) * r2;
        const y2 = 186 + Math.sin(ang) * r2;
        html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${i % 5 === 0 ? 2.5 : 1.3}" />`;
      }
      ticks.innerHTML = html;
    }

    const needle = document.getElementById('dial-needle');
    const readout = document.getElementById('dial-readout');
    if (!needle || !readout) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const samples = [
      { v: '221 V~', deg: -28 },
      { v: '380 V~', deg: 6 },
      { v: '384 V~', deg: 10 },
      { v: '442 V~', deg: 28 },
      { v: '381 V~', deg: 7 },
      { v: '219 V~', deg: -30 },
      { v: '398 V~', deg: 14 }
    ];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % samples.length;
      needle.style.transform = `rotate(${samples[idx].deg}deg)`;
      readout.textContent = samples[idx].v;
    }, 2200);
  }

  /* ======================================================================
   * TRILHO HORIZONTAL DE TRILHAS (COM BRILHO AMBIENTE POR CATEGORIA)
   * ====================================================================== */
  function renderTracksRail() {
    const rail = document.getElementById('tracks-rail');
    rail.innerHTML = DATA.tracks.map((tr, i) => {
      const palette = TRACK_COLORS[tr.id] || TRACK_COLORS.medicao;
      const items = DATA.items.filter((x) => x.trackId === tr.id);
      const pCount = items.filter((x) => x.type === 'product').length;
      return `
        <button type="button" class="poster" data-pick-track="${tr.id}" style="--cor:${palette.cor};--luz:${palette.luz};" id="track-card-${tr.id}">
          <img src="${assetSrc(tr.poster)}" alt="${esc(tr.title)}" loading="lazy" />
          <div class="poster-conteudo">
            <div class="poster-topo">
              <span class="poster-num">0${i + 1}</span>
              <span class="poster-tag">${pCount} no ML</span>
            </div>
            <div class="poster-base">
              <h3>${esc(tr.title)}</h3>
              <p>${esc(tr.tagline)}</p>
            </div>
          </div>
        </button>
      `;
    }).join('');

    rail.querySelectorAll('[data-pick-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prodFilter = btn.dataset.pickTrack;
        renderProductFilters();
        renderProducts();
        document.getElementById('produtos').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* ======================================================================
   * PRODUTOS DO MERCADO LIVRE (GRADE 4 COLUNAS)
   * ====================================================================== */
  function renderProductFilters() {
    const wrap = document.getElementById('prod-filters');
    const allCount = DATA.items.filter((i) => i.type === 'product').length;
    const chips = [
      { id: 'all', label: `Todos (${allCount})` },
      ...DATA.tracks.map((t) => ({ id: t.id, label: (TRACK_COLORS[t.id] || {}).label || t.shortTitle }))
    ];
    wrap.innerHTML = chips.map((c) => `
      <button type="button" class="filtro ${state.prodFilter === c.id ? 'ativo' : ''}" data-prod-filter="${c.id}">${esc(c.label)}</button>
    `).join('');

    wrap.querySelectorAll('[data-prod-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.prodFilter = btn.dataset.prodFilter;
        renderProductFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const grid = document.getElementById('products-grid');
    const products = DATA.items.filter((i) => {
      if (i.type !== 'product') return false;
      return state.prodFilter === 'all' || i.trackId === state.prodFilter;
    });

    grid.innerHTML = products.map((p) => {
      const saved = state.savedIds.has(p.id);
      const custom = hasCustom(p);
      return `
        <article class="produto" data-item-id="${p.id}">
          <div class="produto-foto">
            <img src="${assetSrc(p.thumbnail)}" alt="${esc(p.title)}" loading="lazy" />
            <span class="produto-marca">${esc(p.brand)}</span>
          </div>
          <div class="produto-body">
            <h3 class="produto-titulo">${esc(p.title)}</h3>
            <p class="produto-specs">${esc((p.specs || []).slice(0, 3).join(' · '))}</p>
            <div class="produto-preco">${esc(p.priceRef)}${custom ? ' · meli.la' : ''}</div>
            <div class="produto-rodape">
              <a class="produto-link" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">Ver preço no ML →</a>
              <div class="produto-icones">
                <button type="button" class="ico-mini ${saved ? 'salvo' : ''}" data-save-id="${p.id}" title="Salvar ferramenta" aria-label="Salvar">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                </button>
                <button type="button" class="ico-mini" data-li-id="${p.id}" title="Gerar post pro LinkedIn" aria-label="Gerar post">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M6.94 8.5H3.56V19h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 12.66c0-3.15-1.68-4.62-3.93-4.62-1.81 0-2.62.99-3.07 1.69V8.5H10.1c.04.92 0 10.5 0 10.5h3.34v-5.86c0-.31.02-.63.12-.85.25-.63.82-1.28 1.78-1.28 1.26 0 1.76.96 1.76 2.37V19h3.34v-6.34z"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-save-id]').forEach((b) => b.addEventListener('click', () => toggleSave(b.dataset.saveId)));
    grid.querySelectorAll('[data-li-id]').forEach((b) => b.addEventListener('click', () => openDrawer('linkedin', b.dataset.liId)));
  }

  /* ======================================================================
   * GUIAS TÉCNICOS & NOTÍCIAS
   * ====================================================================== */
  function renderArticles() {
    const grid = document.getElementById('articles-grid');
    const items = DATA.items.filter((i) => {
      if (i.type === 'product') return false;
      return state.artFilter === 'all' || i.type === state.artFilter;
    });

    grid.innerHTML = items.map((a) => {
      const isNews = a.type === 'news';
      return `
        <button type="button" class="artigo-card" data-read-id="${a.id}">
          <div class="artigo-thumb">
            <img src="${assetSrc(a.thumbnail)}" alt="${esc(a.title)}" loading="lazy" />
          </div>
          <div class="artigo-body">
            <span class="artigo-tipo ${isNews ? 'news' : ''}">${isNews ? 'Notícia · ' + esc(a.source || 'Indústria') : 'Dica de bancada'}</span>
            <h3>${esc(a.title)}</h3>
            <p>${esc(a.subtitle)}</p>
            <div class="artigo-meta">
              <span>${esc(a.date)} · ${esc(a.readTime)}</span>
              <span>Ler →</span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-read-id]').forEach((c) => c.addEventListener('click', () => openReader(c.dataset.readId)));
  }

  function formatInline(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code style="color:var(--brasa2);font-family:var(--mono)">$1</code>');
  }

  function openReader(id) {
    const item = DATA.items.find((x) => x.id === id);
    if (!item) return;
    const isNews = item.type === 'news';
    document.getElementById('reader-eyebrow').textContent = isNews ? 'NOTÍCIA DO SETOR' : 'GUIA DE BANCADA';
    const related = (item.relatedIds || []).map((rid) => DATA.items.find((x) => x.id === rid)).filter(Boolean);

    document.getElementById('reader-content').innerHTML = `
      <div class="reader-hero"><img src="${assetSrc(item.thumbnail)}" alt="${esc(item.title)}" /></div>
      <h2 class="reader-title">${esc(item.title)}</h2>
      <div class="reader-meta">${esc(item.date)} · ${esc(item.readTime)}${item.source ? ' · ' + esc(item.source) : ''}</div>
      <div class="reader-body">${(item.body || []).map((p) => `<p>${formatInline(p)}</p>`).join('')}</div>
      <div style="margin-top:16px;">
        <button type="button" class="bt bt-azul bt-sm" id="reader-li-btn">Gerar post pro LinkedIn</button>
      </div>
      ${related.length ? `
        <div class="reader-related">
          <h4>Ferramentas citadas (Mercado Livre)</h4>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${related.map((p) => `
              <div class="search-hit" style="cursor:default;">
                <div>
                  <strong style="font-size:0.9rem;display:block;">${esc(p.title)}</strong>
                  <span style="font-size:0.78rem;color:var(--cinza);">${esc(p.priceRef)}</span>
                </div>
                <a class="bt bt-brasa bt-sm" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">Ver no ML →</a>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    document.getElementById('reader-li-btn').addEventListener('click', () => {
      closeModal('reader-modal');
      openDrawer('linkedin', item.id);
    });
    openModal('reader-modal');
  }

  /* ======================================================================
   * SALVOS, BUSCA & DRAWER DE AFILIADO / LINKEDIN
   * ====================================================================== */
  function toggleSave(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast('Removido dos salvos');
    } else {
      state.savedIds.add(id);
      showToast('Salvo na sua lista');
    }
    saveJson(STORAGE_KEY_SAVED, Array.from(state.savedIds));
    updateSavedCount();
    renderProducts();
    if (!document.getElementById('hub-drawer').hidden && state.activeDrawerTab === 'saved') renderDrawerBody();
  }

  function openSearch() {
    openModal('search-modal');
    const inp = document.getElementById('global-search-input');
    inp.value = '';
    renderSearch('');
    setTimeout(() => inp.focus(), 60);
  }

  function renderSearch(q) {
    const query = q.trim().toLowerCase();
    const hits = DATA.items.filter((i) => {
      if (!query) return true;
      return `${i.title} ${i.subtitle} ${i.brand || ''} ${(i.specs || []).join(' ')}`.toLowerCase().includes(query);
    }).slice(0, 12);

    const box = document.getElementById('search-results');
    if (!hits.length) {
      box.innerHTML = `<div class="empty-state">Nada encontrado para “${esc(q)}”.</div>`;
      return;
    }

    box.innerHTML = hits.map((item) => `
      <button type="button" class="search-hit" data-hit-id="${item.id}">
        <div>
          <span style="font-size:0.7rem;font-weight:700;text-transform:uppercase;color:${item.type === 'news' ? '#7ac4ff' : 'var(--brasa2)'};">${item.type === 'product' ? 'Produto ML' : item.type === 'news' ? 'Notícia' : 'Dica'}</span>
          <strong style="display:block;font-size:0.9rem;">${esc(item.title)}</strong>
        </div>
        <span style="font-size:0.78rem;color:var(--cinza);white-space:nowrap;">${item.type === 'product' ? esc(item.priceRef) : 'Abrir →'}</span>
      </button>
    `).join('');

    box.querySelectorAll('[data-hit-id]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = DATA.items.find((x) => x.id === b.dataset.hitId);
        closeModal('search-modal');
        if (!item) return;
        if (item.type === 'product') {
          state.prodFilter = item.trackId;
          renderProductFilters();
          renderProducts();
          document.getElementById('produtos').scrollIntoView({ behavior: 'smooth' });
        } else {
          openReader(item.id);
        }
      });
    });
  }

  function openDrawer(tab = 'links', itemId = null) {
    state.activeDrawerTab = tab;
    if (itemId) state.selectedLiItemId = itemId;
    document.getElementById('hub-drawer').hidden = false;
    document.querySelectorAll('.drawer-tab').forEach((t) => t.classList.toggle('ativa', t.dataset.drawerTab === tab));
    renderDrawerBody();
  }

  function renderDrawerBody() {
    const body = document.getElementById('drawer-body');
    if (state.activeDrawerTab === 'links') {
      const products = DATA.items.filter((i) => i.type === 'product');
      const count = products.filter((p) => hasCustom(p)).length;
      body.innerHTML = `
        <div class="helper-box">
          Abra o item no Mercado Livre, gere seu encurtador oficial <code>meli.la</code> no painel de afiliado e cole abaixo. Os botões do site atualizam na hora (<strong>${count}/${products.length}</strong> configurados).
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="bt bt-vidro bt-sm" id="exp-json" style="flex:1;">Copiar JSON</button>
          <button type="button" class="bt bt-vidro bt-sm" id="clr-json" style="flex:1;">Limpar</button>
        </div>
        ${products.map((p) => `
          <div class="aff-card">
            <div class="aff-card-top">
              <strong>${esc(p.brand)} — ${esc(p.title)}</strong>
              <a href="${esc(p.mlUrl)}" target="_blank" rel="noopener noreferrer">Abrir ML ↗</a>
            </div>
            <div class="aff-input-row">
              <input class="aff-input" type="url" placeholder="https://meli.la/..." value="${esc(state.affiliateLinks[p.id] || '')}" data-aff-in="${p.id}" />
              <button type="button" class="bt bt-brasa bt-sm" data-aff-save="${p.id}">Salvar</button>
            </div>
          </div>
        `).join('')}
      `;

      body.querySelectorAll('[data-aff-save]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.affSave;
          const val = (body.querySelector(`[data-aff-in="${id}"]`).value || '').trim();
          if (val) {
            state.affiliateLinks[id] = val;
            showToast('Link meli.la aplicado!');
          } else {
            delete state.affiliateLinks[id];
            showToast('Restaurado link original');
          }
          saveJson(STORAGE_KEY_AFF, state.affiliateLinks);
          renderProducts();
          renderDrawerBody();
        });
      });

      document.getElementById('exp-json').addEventListener('click', () => copyText(JSON.stringify(state.affiliateLinks, null, 2), 'JSON copiado!'));
      document.getElementById('clr-json').addEventListener('click', () => {
        state.affiliateLinks = {};
        saveJson(STORAGE_KEY_AFF, {});
        renderProducts();
        renderDrawerBody();
        showToast('Links limpos');
      });
      return;
    }

    if (state.activeDrawerTab === 'linkedin') {
      const cur = DATA.items.find((i) => i.id === state.selectedLiItemId) || DATA.items[0];
      body.innerHTML = `
        <div class="helper-box">
          Postar link direto de venda no feed derruba o alcance no LinkedIn. Publique o insight técnico abaixo e coloque o link do seu portal no <strong>primeiro comentário</strong>.
        </div>
        <label class="li-label">
          Produto, dica ou notícia
          <select id="li-sel" class="li-select">
            ${DATA.items.map((i) => `<option value="${i.id}" ${i.id === cur.id ? 'selected' : ''}>[${i.type === 'product' ? 'ML' : i.type === 'news' ? 'NOTÍCIA' : 'DICA'}] ${esc(i.title)}</option>`).join('')}
          </select>
        </label>
        <label class="li-label">
          Tom da publicação
          <select id="li-tone" class="li-select">
            <option value="autoridade">Direto de campo (Problema → Solução)</option>
            <option value="comparativo">Critério de escolha (Por que indico)</option>
            <option value="seguranca">Segurança e confiabilidade</option>
          </select>
        </label>
        <label class="li-label">
          Texto pronto
          <textarea id="li-out" class="li-textarea"></textarea>
        </label>
        <button type="button" class="bt bt-azul" id="li-copy">Copiar post</button>
      `;

      const refresh = () => {
        const it = DATA.items.find((x) => x.id === document.getElementById('li-sel').value);
        const tone = document.getElementById('li-tone').value;
        document.getElementById('li-out').value = makePost(it, tone);
      };
      document.getElementById('li-sel').addEventListener('change', (e) => { state.selectedLiItemId = e.target.value; refresh(); });
      document.getElementById('li-tone').addEventListener('change', refresh);
      document.getElementById('li-copy').addEventListener('click', () => copyText(document.getElementById('li-out').value, 'Post copiado!'));
      refresh();
      return;
    }

    const saved = DATA.items.filter((i) => state.savedIds.has(i.id));
    if (!saved.length) {
      body.innerHTML = `<div class="empty-state">Nenhum item salvo ainda.</div>`;
      return;
    }
    body.innerHTML = saved.map((s) => `
      <div class="aff-card">
        <div class="aff-card-top">
          <strong>${esc(s.title)}</strong>
          <span style="font-size:0.75rem;color:var(--brasa2);white-space:nowrap;">${s.type === 'product' ? esc(s.priceRef) : esc(s.readTime)}</span>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="bt bt-vidro bt-sm" data-rm="${s.id}">Remover</button>
          ${s.type === 'product'
            ? `<a class="bt bt-brasa bt-sm" href="${esc(productUrl(s))}" target="_blank" rel="noopener noreferrer">Ver no ML →</a>`
            : `<button type="button" class="bt bt-brasa bt-sm" data-open-art="${s.id}">Ler</button>`}
        </div>
      </div>
    `).join('');

    body.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => toggleSave(b.dataset.rm)));
    body.querySelectorAll('[data-open-art]').forEach((b) => b.addEventListener('click', () => { closeModal('hub-drawer'); openReader(b.dataset.openArt); }));
  }

  function makePost(item, tone) {
    const hook = item.linkedinHook || item.subtitle;
    const specs = item.specs ? item.specs.join(' · ') : '';
    const cta = `Deixei o resumo e a referência atual do Mercado Livre organizados no portal BANCADA IND (link no primeiro comentário).`;
    if (tone === 'comparativo') {
      return `${hook}\n\n3 coisas que eu olho antes de indicar uma ferramenta industrial:\n1. Segurança normativa no ambiente real\n2. Repetibilidade sob carga\n3. Custo diante de uma hora de máquina parada\n\nReferência da semana:\n→ ${item.title}${specs ? `\n→ ${specs}` : ''}${item.priceRef ? `\n→ Faixa pesquisada: ${item.priceRef}` : ''}\n\n${cta}\n\nQual modelo você carrega na sua maleta?\n\n#ManutencaoIndustrial #Engenharia #Ferramentas #Industria`;
    }
    if (tone === 'seguranca') {
      return `${hook}\n\nImproviso em painel ou máquina rotativa cobra caro em retrabalho e risco operacional.\n\n• ${item.title}\n• ${item.subtitle}\n\n${cta}\n\n#NR10 #SegurancaIndustrial #ManutencaoPreditiva`;
    }
    return `${hook}\n\n${item.subtitle}${specs ? `\nEspecificações: ${specs}` : ''}${item.priceRef ? `\nFaixa de referência: ${item.priceRef}` : ''}\n\n${cta}\n\n#Industria #ManutencaoIndustrial #AutomacaoIndustrial`;
  }

  function openModal(id) { document.getElementById(id).hidden = false; }
  function closeModal(id) { document.getElementById(id).hidden = true; }

  function bindEvents() {
    document.getElementById('open-search-btn').addEventListener('click', openSearch);
    document.getElementById('open-linkedin-btn').addEventListener('click', () => openDrawer('linkedin'));
    document.getElementById('banner-li-btn').addEventListener('click', () => openDrawer('linkedin'));
    document.getElementById('band-aff-btn').addEventListener('click', () => openDrawer('links'));
    document.getElementById('bottom-aff-btn').addEventListener('click', () => openDrawer('links'));
    document.getElementById('bottom-saved-btn').addEventListener('click', () => openDrawer('saved'));
    document.getElementById('footer-li-btn').addEventListener('click', () => openDrawer('linkedin'));
    document.getElementById('footer-saved-btn').addEventListener('click', () => openDrawer('saved'));
    document.getElementById('social-li-btn').addEventListener('click', () => openDrawer('linkedin'));
    document.getElementById('social-aff-btn').addEventListener('click', () => openDrawer('links'));

    document.getElementById('global-search-input').addEventListener('input', (e) => renderSearch(e.target.value));

    document.querySelectorAll('[data-art-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        state.artFilter = b.dataset.artFilter;
        document.querySelectorAll('[data-art-filter]').forEach((x) => x.classList.toggle('ativo', x === b));
        renderArticles();
      });
    });

    document.querySelectorAll('.drawer-tab').forEach((t) => {
      t.addEventListener('click', () => {
        state.activeDrawerTab = t.dataset.drawerTab;
        document.querySelectorAll('.drawer-tab').forEach((x) => x.classList.toggle('ativa', x === t));
        renderDrawerBody();
      });
    });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
    ['search-modal', 'reader-modal', 'hub-drawer'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('click', (e) => { if (e.target === el) closeModal(id); });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') ['search-modal', 'reader-modal', 'hub-drawer'].forEach(closeModal);
    });
  }

  initHeaderScroll();
  initScenes();
  initAnalogDial();
  renderTracksRail();
  renderProductFilters();
  renderProducts();
  renderArticles();
  bindEvents();
})();
