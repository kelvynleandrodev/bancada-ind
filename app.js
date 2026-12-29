/**
 * BANCADA IND — v3 Controller
 * Catálogo Técnico (Fichas + Tabela + Comparador Lado a Lado),
 * Calculadora de Retorno contra Parada, Diário Editorial,
 * Gestor meli.la e Estúdio LinkedIn com prévia real.
 */

(function () {
  const DATA = window.BANCADA_DATA;
  const ASSETS = window.EMBEDDED_ASSETS || {};
  const KEY_AFF = 'bancada_ind_affiliate_links_v1';
  const KEY_SAVED = 'bancada_ind_saved_ids_v1';

  const assetSrc = (p) => (ASSETS[p] ? ASSETS[p] : p);

  const AREA_LABELS = {
    medicao: 'Elétrica & Medição',
    mecanica: 'Mecânica & Torque',
    preditiva: 'Preditiva & IR',
    eletronica: 'Eletrônica & Lab',
    automacao: 'Automação & Rede'
  };

  const state = {
    view: 'grid',
    area: 'all',
    priceRange: 'all',
    search: '',
    artFilter: 'all',
    compareIds: [],
    savedIds: new Set(loadJson(KEY_SAVED, [])),
    affiliateLinks: loadJson(KEY_AFF, {}),
    activeSceneIndex: 0,
    sceneEngine: null
  };

  function loadJson(k, fb) {
    try {
      const r = localStorage.getItem(k);
      return r ? JSON.parse(r) : fb;
    } catch { return fb; }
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

  function brl(n) {
    return Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  }

  function productUrl(item) {
    const c = state.affiliateLinks[item.id];
    return (c && c.trim()) ? c.trim() : item.mlUrl;
  }

  function hasAff(item) {
    return Boolean(state.affiliateLinks[item.id] && state.affiliateLinks[item.id].trim());
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(msg);
    }
  }

  /* ======================================================================
   * HERO: CENAS INDUSTRIAIS EM REVEZAMENTO
   * ====================================================================== */
  function initScenes() {
    const canvas = document.getElementById('scene-canvas');
    const list = document.getElementById('scene-list');

    list.innerHTML = DATA.scenes.map((s, idx) => `
      <button type="button" class="cmd-scene-btn ${idx === 0 ? 'active' : ''}" data-scene-idx="${idx}" id="scene-btn-${s.id}">
        <span class="cmd-scene-idx">CENA ${s.index}</span>
        <span class="cmd-scene-name">${esc(s.shortTitle)}</span>
        <span class="cmd-scene-prog"></span>
      </button>
    `).join('');

    list.querySelectorAll('.cmd-scene-btn').forEach((btn) => {
      btn.addEventListener('click', () => state.sceneEngine.goToScene(Number(btn.dataset.sceneIdx), true));
    });

    state.sceneEngine = new window.IndustrialSceneEngine(canvas, DATA.scenes, {
      onSceneChange: (idx, scene) => {
        state.activeSceneIndex = idx;
        document.querySelectorAll('.cmd-scene-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
        document.getElementById('cmd-counter').textContent = `${scene.index} / 0${DATA.scenes.length}`;
        document.getElementById('ticker-scene').textContent = `CENA ${scene.index} — ${scene.shortTitle.toUpperCase()}`;
      },
      onStatusChange: (txt) => {
        document.getElementById('scene-hud-status').textContent = txt;
      },
      onProgress: (ratio) => {
        document.querySelectorAll('.cmd-scene-prog').forEach((bar, i) => {
          bar.style.width = i === state.activeSceneIndex ? `${Math.round(ratio * 100)}%` : '0%';
        });
      }
    });

    const playBtn = document.getElementById('scene-play-btn');
    playBtn.addEventListener('click', () => {
      const playing = state.sceneEngine.togglePlay();
      playBtn.textContent = playing ? 'Pausar' : 'Retomar';
    });

    document.getElementById('scene-next-btn').addEventListener('click', () => {
      state.sceneEngine.goToScene(state.activeSceneIndex + 1, true);
    });

    document.getElementById('cinema-toggle-btn').addEventListener('click', () => {
      document.body.classList.add('cinema-mode');
      document.getElementById('exit-cinema-btn').hidden = false;
      setTimeout(() => state.sceneEngine.handleResize(), 60);
    });

    document.getElementById('exit-cinema-btn').addEventListener('click', () => {
      document.body.classList.remove('cinema-mode');
      document.getElementById('exit-cinema-btn').hidden = true;
      setTimeout(() => state.sceneEngine.handleResize(), 60);
    });
  }

  /* ======================================================================
   * CATÁLOGO TÉCNICO: FILTROS + FICHAS + TABELA + COMPARADOR
   * ====================================================================== */
  function allProducts() {
    return DATA.items.filter((i) => i.type === 'product');
  }

  function filteredProducts() {
    const q = state.search.trim().toLowerCase();
    return allProducts().filter((p) => {
      if (state.area !== 'all' && p.trackId !== state.area) return false;
      const n = Number(p.priceNum || 0);
      if (state.priceRange === 'entry' && !(n > 0 && n <= 700)) return false;
      if (state.priceRange === 'mid' && !(n > 700 && n <= 2500)) return false;
      if (state.priceRange === 'pro' && !(n > 2500)) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.partCode || ''} ${(p.specs || []).join(' ')} ${p.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderAreaFilters() {
    const prods = allProducts();
    const wrap = document.getElementById('area-filters');
    const rows = [
      { id: 'all', label: 'Todas as áreas', count: prods.length },
      ...DATA.tracks.map((t) => ({
        id: t.id,
        label: AREA_LABELS[t.id] || t.shortTitle,
        count: prods.filter((p) => p.trackId === t.id).length
      }))
    ];

    wrap.innerHTML = rows.map((r) => `
      <button type="button" class="area-btn ${state.area === r.id ? 'active' : ''}" data-area="${r.id}">
        <span>${esc(r.label)}</span>
        <span>${r.count}</span>
      </button>
    `).join('');

    wrap.querySelectorAll('[data-area]').forEach((b) => {
      b.addEventListener('click', () => {
        state.area = b.dataset.area;
        renderAreaFilters();
        renderCatalog();
      });
    });
  }

  function renderCatalog() {
    const list = filteredProducts();
    const total = allProducts().length;
    document.getElementById('result-count').textContent = `Exibindo ${list.length} de ${total} registros`;

    const out = document.getElementById('catalog-output');
    if (!list.length) {
      out.innerHTML = `<div class="empty-box">Nenhum equipamento corresponde aos filtros atuais. Clique em “Limpar filtros”.</div>`;
      return;
    }

    if (state.view === 'table') {
      out.innerHTML = `
        <div class="spec-table-wrap">
          <table class="spec-table">
            <thead>
              <tr>
                <th>CÓD.</th>
                <th>EQUIPAMENTO</th>
                <th>MARCA</th>
                <th>ESPECIFICAÇÕES</th>
                <th>REF. ML</th>
                <th>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p) => {
                const cmp = state.compareIds.includes(p.id);
                return `
                  <tr>
                    <td class="mono" style="font-size:11px;color:var(--ink-muted);white-space:nowrap;">${esc(p.partCode || 'ML')}</td>
                    <td><strong>${esc(p.title)}</strong></td>
                    <td style="white-space:nowrap;color:var(--cobalt);font-weight:600;">${esc(p.brand)}</td>
                    <td class="mono" style="font-size:11px;">${esc((p.specs || []).join(' / '))}</td>
                    <td class="mono" style="font-size:12px;white-space:nowrap;">${esc(p.priceRef)}</td>
                    <td style="white-space:nowrap;">
                      <div style="display:flex;gap:5px;">
                        <button type="button" class="compare-check ${cmp ? 'checked' : ''}" data-cmp="${p.id}">${cmp ? '✓ Cmp' : '+ Cmp'}</button>
                        <a class="btn-solid-ink btn-xs" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">ML ↗</a>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      out.innerHTML = `
        <div class="spec-grid">
          ${list.map((p) => {
            const cmp = state.compareIds.includes(p.id);
            const saved = state.savedIds.has(p.id);
            const custom = hasAff(p);
            return `
              <article class="spec-card">
                <div class="spec-card-top">
                  <span class="spec-code-tag">${esc(p.partCode || 'CATÁLOGO')}</span>
                  <span class="spec-brand-tag">${esc(p.brand)}</span>
                </div>
                <div class="spec-photo">
                  <img src="${assetSrc(p.thumbnail)}" alt="${esc(p.title)}" loading="lazy" />
                </div>
                <div class="spec-body">
                  <h3>${esc(p.title)}</h3>
                  <div class="spec-matrix">
                    ${(p.specs || []).slice(0, 4).map((s) => `<span title="${esc(s)}">${esc(s)}</span>`).join('')}
                  </div>
                  <div class="spec-price-line">
                    <span class="spec-price">${esc(p.priceRef)}</span>
                    ${custom ? `<span class="spec-aff-flag">meli.la</span>` : ''}
                  </div>
                  <div class="spec-actions">
                    <button type="button" class="compare-check ${cmp ? 'checked' : ''}" data-cmp="${p.id}">${cmp ? '✓ Comparar' : '+ Comparar'}</button>
                    <button type="button" class="mini-sq-btn ${saved ? 'saved' : ''}" data-save="${p.id}" title="Salvar">
                      ${saved ? '★' : '☆'}
                    </button>
                    <a class="btn-solid-ink" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">Ver no ML ↗</a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    out.querySelectorAll('[data-cmp]').forEach((b) => b.addEventListener('click', () => toggleCompare(b.dataset.cmp)));
    out.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => toggleSave(b.dataset.save)));
  }

  function toggleCompare(id) {
    const idx = state.compareIds.indexOf(id);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast('Máximo de 3 equipamentos no comparativo');
        return;
      }
      state.compareIds.push(id);
    }
    updateCompareTray();
    renderCatalog();
  }

  function updateCompareTray() {
    const tray = document.getElementById('compare-tray');
    const n = state.compareIds.length;
    tray.hidden = n === 0;
    document.getElementById('compare-tray-count').textContent = `${n} ${n === 1 ? 'selecionado' : 'selecionados'}`;
  }

  function openCompareModal() {
    const items = state.compareIds.map((id) => DATA.items.find((x) => x.id === id)).filter(Boolean);
    const body = document.getElementById('compare-body');
    if (items.length < 2) {
      body.innerHTML = `<div class="empty-box">Selecione pelo menos 2 equipamentos para comparar lado a lado.</div>`;
    } else {
      body.innerHTML = `
        <div class="spec-table-wrap">
          <table class="spec-table">
            <thead>
              <tr>
                <th>CRITÉRIO</th>
                ${items.map((p) => `<th>${esc(p.brand)} — ${esc(p.partCode || '')}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Modelo</strong></td>${items.map((p) => `<td><strong>${esc(p.title)}</strong></td>`).join('')}</tr>
              <tr><td><strong>Disciplina</strong></td>${items.map((p) => `<td>${esc(AREA_LABELS[p.trackId] || p.trackId)}</td>`).join('')}</tr>
              <tr><td><strong>Faixa Ref. ML</strong></td>${items.map((p) => `<td class="mono">${esc(p.priceRef)}</td>`).join('')}</tr>
              <tr><td><strong>Especificações</strong></td>${items.map((p) => `<td class="mono" style="font-size:11.5px;">${esc((p.specs || []).join(' · '))}</td>`).join('')}</tr>
              <tr><td><strong>Resumo</strong></td>${items.map((p) => `<td style="font-size:12.5px;">${esc(p.subtitle)}</td>`).join('')}</tr>
              <tr><td><strong>Ação</strong></td>${items.map((p) => `<td><a class="btn-solid-ink btn-xs" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">Abrir no ML ↗</a></td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
      `;
    }
    openModal('compare-modal');
  }

  /* ======================================================================
   * CALCULADORA: CUSTO DA PARADA VS. INVESTIMENTO NO INSTRUMENTO
   * ====================================================================== */
  function initRoiCalc() {
    const sel = document.getElementById('roi-tool-select');
    const priced = allProducts().filter((p) => Number(p.priceNum) > 0);
    sel.innerHTML = priced.map((p) => `
      <option value="${p.id}" ${p.id === 'ml-unit-uti260b' ? 'selected' : ''}>${esc(p.brand)} — ${esc(p.title)} (${brl(p.priceNum)})</option>
    `).join('');

    const recalc = () => {
      const p = DATA.items.find((x) => x.id === sel.value) || priced[0];
      const costHr = Math.max(1, Number(document.getElementById('roi-cost-hour').value) || 0);
      const mins = Math.max(1, Number(document.getElementById('roi-mins-saved').value) || 0);
      const price = Number(p.priceNum || 1);
      const savings = costHr * (mins / 60);
      const breakMins = Math.ceil((price / costHr) * 60);
      const pct = Math.min(100, Math.round((savings / price) * 100));

      document.getElementById('roi-price').textContent = brl(price);
      document.getElementById('roi-savings').textContent = brl(savings);
      document.getElementById('roi-breakeven').textContent = breakMins < 60
        ? `${breakMins} minutos de parada evitada pagam o equipamento.`
        : `${(breakMins / 60).toFixed(1).replace('.', ',')} h de parada evitada pagam o equipamento (${pct}% no 1º mês).`;
      document.getElementById('roi-bar-fill').style.width = `${Math.max(8, pct)}%`;
    };

    sel.addEventListener('change', recalc);
    document.getElementById('roi-cost-hour').addEventListener('input', recalc);
    document.getElementById('roi-mins-saved').addEventListener('input', recalc);
    recalc();
  }

  /* ======================================================================
   * DIÁRIO DE BANCADA & NOTÍCIAS (ASSIMETRIA JORNALÍSTICA)
   * ====================================================================== */
  function renderJournal() {
    const articles = DATA.items.filter((i) => {
      if (i.type === 'product') return false;
      return state.artFilter === 'all' || i.type === state.artFilter;
    });
    const wrap = document.getElementById('journal-layout');
    if (!articles.length) { wrap.innerHTML = `<div class="empty-box">Nenhum artigo neste filtro.</div>`; return; }

    const lead = articles[0];
    const rest = articles.slice(1);
    wrap.innerHTML = `
      <button type="button" class="journal-lead" data-read="${lead.id}">
        <div class="journal-lead-img"><img src="${assetSrc(lead.thumbnail)}" alt="${esc(lead.title)}" loading="lazy" /></div>
        <div class="journal-lead-body">
          <span class="stamp ${lead.type === 'news' ? 'stamp-news' : ''}">${lead.type === 'news' ? 'Notícia' : 'Guia de Bancada'}</span>
          <h3>${esc(lead.title)}</h3>
          <p>${esc(lead.subtitle)}</p>
          <div class="journal-foot">
            <span>${esc(lead.date)} · ${esc(lead.readTime)}</span>
            <span>Ler matéria completa →</span>
          </div>
        </div>
      </button>

      <div class="journal-index">
        ${rest.map((a, idx) => `
          <button type="button" class="journal-row" data-read="${a.id}">
            <span class="j-num">0${idx + 1}</span>
            <div>
              <span class="stamp ${a.type === 'news' ? 'stamp-news' : ''}">${a.type === 'news' ? 'Notícia' : 'Dica'}</span>
              <h4>${esc(a.title)}</h4>
              <p>${esc(a.subtitle)}</p>
              <div class="journal-foot"><span>${esc(a.date)} · ${esc(a.readTime)}</span><span>Abrir →</span></div>
            </div>
          </button>
        `).join('')}
      </div>
    `;

    wrap.querySelectorAll('[data-read]').forEach((b) => b.addEventListener('click', () => openReader(b.dataset.read)));
  }

  function formatInline(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code style="font-family:var(--mono);color:var(--cobalt)">$1</code>');
  }

  function openReader(id) {
    const a = DATA.items.find((x) => x.id === id);
    if (!a) return;
    document.getElementById('reader-eyebrow').textContent = a.type === 'news' ? 'NOTÍCIA DO SETOR' : 'GUIA TÉCNICO DE BANCADA';
    const related = (a.relatedIds || []).map((rid) => DATA.items.find((x) => x.id === rid)).filter(Boolean);

    document.getElementById('reader-body').innerHTML = `
      <div class="reader-img"><img src="${assetSrc(a.thumbnail)}" alt="${esc(a.title)}" /></div>
      <h2 class="reader-title">${esc(a.title)}</h2>
      <div class="reader-meta">${esc(a.date)} · ${esc(a.readTime)}${a.source ? ' · ' + esc(a.source) : ''}</div>
      <div class="reader-prose">${(a.body || []).map((p) => `<p>${formatInline(p)}</p>`).join('')}</div>
      <button type="button" class="btn-cobalt btn-xs" id="reader-to-li">Usar este conteúdo no Estúdio LinkedIn</button>
      ${related.length ? `
        <div class="reader-related">
          <span class="filter-title">INSTRUMENTOS CITADOS NO MERCADO LIVRE</span>
          ${related.map((p) => `
            <div class="rel-row">
              <div><strong style="font-size:13.5px;display:block;">${esc(p.title)}</strong><span class="mono" style="font-size:11.5px;color:var(--ink-muted);">${esc(p.priceRef)}</span></div>
              <a class="btn-solid-ink btn-xs" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">ML ↗</a>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    document.getElementById('reader-to-li').addEventListener('click', () => {
      closeModal('reader-modal');
      document.getElementById('li-item-select').value = a.id;
      updateLinkedInStudio();
      document.getElementById('estacao').scrollIntoView({ behavior: 'smooth' });
    });
    openModal('reader-modal');
  }

  /* ======================================================================
   * ESTAÇÃO DE OPERAÇÃO: GESTOR meli.la + ESTÚDIO LINKEDIN INLINE
   * ====================================================================== */
  function renderAffiliateManager() {
    const prods = allProducts();
    const configured = prods.filter((p) => hasAff(p)).length;
    document.getElementById('aff-status-count').textContent = `${configured} / ${prods.length} links ativos`;

    const list = document.getElementById('aff-list');
    list.innerHTML = prods.map((p) => `
      <div class="aff-row">
        <div class="aff-row-head">
          <strong>${esc(p.partCode || 'ML')} · ${esc(p.brand)} — ${esc(p.title)}</strong>
          <a href="${esc(p.mlUrl)}" target="_blank" rel="noopener noreferrer">Abrir ML ↗</a>
        </div>
        <div class="aff-input-group">
          <input type="url" class="draft-input dark-input mono" placeholder="https://meli.la/..." value="${esc(state.affiliateLinks[p.id] || '')}" data-aff-in="${p.id}" />
          <button type="button" class="btn-ochre btn-xs" data-aff-save="${p.id}">Salvar</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-aff-save]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.affSave;
        const val = (list.querySelector(`[data-aff-in="${id}"]`).value || '').trim();
        if (val) { state.affiliateLinks[id] = val; showToast('Link meli.la salvo!'); }
        else { delete state.affiliateLinks[id]; showToast('Link original restaurado'); }
        saveJson(KEY_AFF, state.affiliateLinks);
        renderCatalog();
        renderAffiliateManager();
      });
    });
  }

  function initLinkedInStudio() {
    const sel = document.getElementById('li-item-select');
    sel.innerHTML = DATA.items.map((i) => `
      <option value="${i.id}">[${i.type === 'product' ? 'ML' : i.type === 'news' ? 'NOTÍCIA' : 'GUIA'}] ${esc(i.title)}</option>
    `).join('');

    sel.addEventListener('change', updateLinkedInStudio);
    document.getElementById('li-tone-select').addEventListener('change', updateLinkedInStudio);
    document.getElementById('li-post-editor').addEventListener('input', (e) => {
      document.getElementById('li-preview-text').textContent = e.target.value;
    });
    document.getElementById('li-copy-btn').addEventListener('click', () => {
      copyText(document.getElementById('li-post-editor').value, 'Post copiado para o LinkedIn!');
    });
    updateLinkedInStudio();
  }

  function updateLinkedInStudio() {
    const id = document.getElementById('li-item-select').value;
    const tone = document.getElementById('li-tone-select').value;
    const item = DATA.items.find((x) => x.id === id) || DATA.items[0];
    const hook = item.linkedinHook || item.subtitle;
    const specs = item.specs ? item.specs.join(' · ') : '';
    const cta = 'Ficha completa e referência atual no Mercado Livre estão organizadas no índice BANCADA IND (link no 1º comentário).';

    let text = '';
    if (tone === 'comparativo') {
      text = `${hook}\n\nCritérios práticos antes de aprovar compra na manutenção:\n1. Segurança normativa e confiabilidade sob carga\n2. Repetibilidade de leitura / torque\n3. Impacto diante do custo de 1 hora de máquina parada\n\nDestaque analisado:\n— ${item.title}${specs ? `\n— ${specs}` : ''}${item.priceRef ? `\n— Ref. pesquisada: ${item.priceRef}` : ''}\n\n${cta}\n\n#ManutencaoIndustrial #Engenharia #Ferramentas`;
    } else if (tone === 'seguranca') {
      text = `${hook}\n\nImproviso em painel ou equipamento rotativo raramente compensa — o retrabalho e o risco operacional chegam antes da economia.\n\n• ${item.title}\n• ${item.subtitle}\n\n${cta}\n\n#NR10 #SegurancaIndustrial #Confiabilidade`;
    } else {
      text = `${hook}\n\n${item.subtitle}${specs ? `\nSpecs: ${specs}` : ''}${item.priceRef ? `\nFaixa de referência: ${item.priceRef}` : ''}\n\n${cta}\n\n#Industria #ManutencaoIndustrial #AutomacaoIndustrial`;
    }

    document.getElementById('li-post-editor').value = text;
    document.getElementById('li-preview-text').textContent = text;
  }

  /* ======================================================================
   * SALVOS & MODAIS
   * ====================================================================== */
  function toggleSave(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
      showToast('Removido dos salvos');
    } else {
      state.savedIds.add(id);
      showToast('Salvo na sua lista');
    }
    saveJson(KEY_SAVED, Array.from(state.savedIds));
    document.getElementById('saved-count').textContent = String(state.savedIds.size);
    renderCatalog();
  }

  function openSavedModal() {
    const items = DATA.items.filter((i) => state.savedIds.has(i.id));
    const body = document.getElementById('saved-body');
    if (!items.length) {
      body.innerHTML = `<div class="empty-box">Você ainda não salvou nenhum equipamento na sua lista.</div>`;
    } else {
      body.innerHTML = items.map((p) => `
        <div class="rel-row">
          <div>
            <strong style="font-size:13.5px;display:block;">${esc(p.title)}</strong>
            <span class="mono" style="font-size:11.5px;color:var(--ink-muted);">${esc(p.priceRef || p.readTime)}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-outline-dark btn-xs" data-rm-save="${p.id}">Remover</button>
            <a class="btn-solid-ink btn-xs" href="${esc(productUrl(p))}" target="_blank" rel="noopener noreferrer">ML ↗</a>
          </div>
        </div>
      `).join('');
      body.querySelectorAll('[data-rm-save]').forEach((b) => b.addEventListener('click', () => { toggleSave(b.dataset.rmSave); openSavedModal(); }));
    }
    openModal('saved-modal');
  }

  function openModal(id) { document.getElementById(id).hidden = false; }
  function closeModal(id) { document.getElementById(id).hidden = true; }

  function bindEvents() {
    document.getElementById('stat-products').textContent = String(allProducts().length);
    document.getElementById('stat-articles').textContent = String(DATA.items.filter((i) => i.type !== 'product').length).padStart(2, '0');
    document.getElementById('saved-count').textContent = String(state.savedIds.size);

    document.getElementById('catalog-search').addEventListener('input', (e) => { state.search = e.target.value; renderCatalog(); });
    document.getElementById('price-filter').addEventListener('change', (e) => { state.priceRange = e.target.value; renderCatalog(); });
    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.area = 'all'; state.priceRange = 'all'; state.search = '';
      document.getElementById('catalog-search').value = '';
      document.getElementById('price-filter').value = 'all';
      renderAreaFilters();
      renderCatalog();
    });

    document.getElementById('view-grid-btn').addEventListener('click', () => {
      state.view = 'grid';
      document.getElementById('view-grid-btn').classList.add('active');
      document.getElementById('view-table-btn').classList.remove('active');
      renderCatalog();
    });
    document.getElementById('view-table-btn').addEventListener('click', () => {
      state.view = 'table';
      document.getElementById('view-table-btn').classList.add('active');
      document.getElementById('view-grid-btn').classList.remove('active');
      renderCatalog();
    });

    document.querySelectorAll('[data-art-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        state.artFilter = b.dataset.artFilter;
        document.querySelectorAll('[data-art-filter]').forEach((x) => x.classList.toggle('active', x === b));
        renderJournal();
      });
    });

    document.getElementById('compare-clear-btn').addEventListener('click', () => { state.compareIds = []; updateCompareTray(); renderCatalog(); });
    document.getElementById('compare-open-btn').addEventListener('click', openCompareModal);
    document.getElementById('open-saved-btn').addEventListener('click', openSavedModal);

    document.getElementById('export-aff-btn').addEventListener('click', () => copyText(JSON.stringify(state.affiliateLinks, null, 2), 'JSON de links copiado!'));
    document.getElementById('reset-aff-btn').addEventListener('click', () => {
      state.affiliateLinks = {};
      saveJson(KEY_AFF, {});
      renderCatalog();
      renderAffiliateManager();
      showToast('Links locais restaurados');
    });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));
    ['compare-modal', 'reader-modal', 'saved-modal'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('click', (e) => { if (e.target === el) closeModal(id); });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') ['compare-modal', 'reader-modal', 'saved-modal'].forEach(closeModal);
    });
  }

  initScenes();
  renderAreaFilters();
  renderCatalog();
  initRoiCalc();
  renderJournal();
  renderAffiliateManager();
  initLinkedInStudio();
  bindEvents();
})();
