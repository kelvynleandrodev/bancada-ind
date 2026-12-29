/**
 * BANCADA IND — Motor de Cenas Industriais Animadas (HTML5 Canvas)
 *
 * Renderiza 4 parques industriais em revezamento com crossfade suave,
 * ancorando máquinas animadas diretamente na geometria real das fotos:
 *   01. Pátio Industrial (Visão Lateral Direita) — Ponte Rolante levando bobina de A → B
 *   02. Galpão Fabril — Esteira Transportadora com scanner óptico a laser
 *   03. Célula de Solda Robotizada — 2 braços articulados com arcos e faíscas físicas
 *   04. Logística 4.0 — AGVs autônomos e transelevador superior
 */

(function () {
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Calcula o retângulo "object-fit: cover" exato da imagem no canvas
  function computeCoverRect(cw, ch, iw, ih) {
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    return { x: dx, y: dy, w: dw, h: dh, scale };
  }

  class IndustrialSceneEngine {
    constructor(canvas, scenes, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.scenes = scenes;
      this.onSceneChange = options.onSceneChange || (() => {});
      this.onStatusChange = options.onStatusChange || (() => {});
      this.onProgress = options.onProgress || (() => {});

      this.images = {};
      this.loadedCount = 0;

      this.currentIndex = 0;
      this.prevIndex = -1;
      this.transitionProgress = 1; // 1 = estável
      this.sceneElapsed = 0;
      this.totalTime = 0;
      this.lastFrame = 0;
      this.isPlaying = true;
      this.autoRotate = true;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Estado dinâmico persistente
      this.sparks = [];
      this.smoke = [];
      this.lastStatusText = '';
      this.cranePhase = 0; // 0..1 ciclo completo A -> B -> A

      this.initImages();
      this.handleResize();
      window.addEventListener('resize', () => this.handleResize());

      this.lastFrame = performance.now();
      requestAnimationFrame((now) => this.loop(now));
    }

    initImages() {
      const assetsMap = window.EMBEDDED_ASSETS || null;
      this.scenes.forEach((s) => {
        const img = new Image();
        img.onload = () => {
          this.loadedCount++;
        };
        img.src = (assetsMap && assetsMap[s.bg]) ? assetsMap[s.bg] : s.bg;
        this.images[s.id] = img;
      });
    }

    handleResize() {
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      this.cw = Math.max(1, rect.width);
      this.ch = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.cw * this.dpr);
      this.canvas.height = Math.round(this.ch * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    goToScene(index, manual = true) {
      const target = (index + this.scenes.length) % this.scenes.length;
      if (target === this.currentIndex && this.transitionProgress >= 1) return;
      this.prevIndex = this.currentIndex;
      this.currentIndex = target;
      this.transitionProgress = 0;
      this.sceneElapsed = 0;
      if (target === 0) {
        this.cranePhase = 0.04; // começa pronto para içar em A
      }
      this.onSceneChange(this.currentIndex, this.scenes[this.currentIndex], manual);
    }

    nextScene() {
      this.goToScene(this.currentIndex + 1, false);
    }

    togglePlay() {
      this.isPlaying = !this.isPlaying;
      return this.isPlaying;
    }

    toggleAutoRotate() {
      this.autoRotate = !this.autoRotate;
      return this.autoRotate;
    }

    setStatus(text) {
      if (text !== this.lastStatusText) {
        this.lastStatusText = text;
        this.onStatusChange(text);
      }
    }

    loop(now) {
      const rawDt = (now - this.lastFrame) / 1000;
      this.lastFrame = now;
      const dt = Math.min(rawDt, 0.05);

      if (this.isPlaying && !this.reducedMotion) {
        this.totalTime += dt;
        this.sceneElapsed += dt * 1000;
        // Ciclo da ponte rolante (~15.5s) para mostrar viagem completa A -> B dentro da rotação
        this.cranePhase = (this.cranePhase + dt / 15.5) % 1;

        const dur = this.scenes[this.currentIndex].durationMs || 14000;
        if (this.transitionProgress < 1) {
          this.transitionProgress = Math.min(1, this.transitionProgress + dt * 0.95);
        }

        if (this.autoRotate && this.sceneElapsed >= dur) {
          this.nextScene();
        }
        this.onProgress(clamp(this.sceneElapsed / dur, 0, 1));
      }

      this.render(dt);
      requestAnimationFrame((n) => this.loop(n));
    }

    render(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.cw, this.ch);
      ctx.fillStyle = '#0b0d10';
      ctx.fillRect(0, 0, this.cw, this.ch);

      const easeT = easeInOutCubic(this.transitionProgress);

      if (this.prevIndex >= 0 && this.transitionProgress < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - easeT;
        this.drawScene(this.scenes[this.prevIndex], dt, false);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = this.transitionProgress < 1 ? easeT : 1;
      this.drawScene(this.scenes[this.currentIndex], dt, true);
      ctx.restore();

      // Vinheta atmosférica leve (o gradiente principal de leitura fica no CSS do hero)
      const vg = ctx.createLinearGradient(0, 0, 0, this.ch);
      vg.addColorStop(0.0, 'rgba(11, 13, 16, 0.28)');
      vg.addColorStop(0.45, 'rgba(11, 13, 16, 0.02)');
      vg.addColorStop(0.82, 'rgba(11, 13, 16, 0.16)');
      vg.addColorStop(1.0, 'rgba(11, 13, 16, 0.72)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.cw, this.ch);
    }

    drawScene(scene, dt, isPrimary) {
      const ctx = this.ctx;
      const img = this.images[scene.id];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const r = computeCoverRect(this.cw, this.ch, img.naturalWidth, img.naturalHeight);
      // Leve respiração cinemática (Ken Burns ultra sutil)
      const drift = this.reducedMotion ? 0 : Math.sin(this.totalTime * 0.16) * 0.008;
      const zoom = 1.012 + (this.reducedMotion ? 0 : (Math.sin(this.totalTime * 0.11) + 1) * 0.008);
      const zx = r.x - r.w * ((zoom - 1) * 0.5 + drift);
      const zy = r.y - r.h * (zoom - 1) * 0.5;
      const zw = r.w * zoom;
      const zh = r.h * zoom;

      const box = { x: zx, y: zy, w: zw, h: zh };
      ctx.drawImage(img, zx, zy, zw, zh);

      // Helper para mapear coordenadas normalizadas (0..1) exatamente sobre a imagem
      const px = (nx) => box.x + nx * box.w;
      const py = (ny) => box.y + ny * box.h;

      if (scene.id === 'crane') {
        this.drawCraneYardScene(ctx, box, px, py, isPrimary);
      } else if (scene.id === 'conveyor') {
        this.drawConveyorScene(ctx, box, px, py, isPrimary);
      } else if (scene.id === 'robotics') {
        this.drawRoboticsScene(ctx, box, px, py, dt, isPrimary);
      } else if (scene.id === 'agv') {
        this.drawAgvScene(ctx, box, px, py, isPrimary);
      }
    }

    /* =====================================================================
     * CENA 01: PÁTIO INDUSTRIAL (VISÃO LATERAL DIREITA) — PONTE ROLANTE A → B
     * ===================================================================== */
    drawCraneYardScene(ctx, box, px, py, isPrimary) {
      // Equações exatas da viga-caminho frontal e traseira medidas em grid_bg_crane_lateral.jpg
      const railFrontY = (nx) => 0.483 - 0.439 * nx;
      const railBackY = (nx) => 0.451 - 0.095 * nx;

      // Posições Ponto A (pilha de bobinas à esquerda) e Ponto B (prancha / doca à direita)
      const nA = 0.40;
      const nB = 0.75;
      const restYA = 0.545;
      const restYB = 0.605;
      const travelClearY = 0.455;

      // Máquina de estados suave (ciclo 0..1)
      const p = this.cranePhase;
      let trolleyN = nA;
      let loadN = nA;
      let hoistY = restYA;
      let carrying = false;
      let swayAngle = 0;
      let statusLabel = 'A → B · Içando bobina no Ponto A';

      if (p < 0.08) {
        // Pausa/travamento do gancho em A
        trolleyN = nA;
        loadN = nA;
        hoistY = restYA;
        carrying = true;
        statusLabel = 'A · Engatando bobina de aço (Ponto A)';
      } else if (p < 0.22) {
        // Içando verticalmente no Ponto A
        const t = easeInOutCubic((p - 0.08) / 0.14);
        trolleyN = nA;
        loadN = nA;
        hoistY = lerp(restYA, 0.478, t);
        carrying = true;
        swayAngle = Math.sin(t * Math.PI * 2) * 0.015;
        statusLabel = 'A · Içando carga (4,2 t)';
      } else if (p < 0.56) {
        // Translação principal Ponto A -> Ponto B (da esquerda para a direita!)
        const t = easeInOutCubic((p - 0.22) / 0.34);
        trolleyN = lerp(nA, nB, t);
        loadN = trolleyN;
        hoistY = lerp(0.478, travelClearY, t);
        carrying = true;
        // Efeito pendular amortecido fisicamente durante aceleração e frenagem
        const velDeriv = Math.sin(t * Math.PI);
        swayAngle = -0.095 * Math.sin(t * Math.PI * 2) * velDeriv + Math.sin(this.totalTime * 2.6) * 0.015;
        statusLabel = 'A → B · Ponte rolante em deslocamento';
      } else if (p < 0.70) {
        // Descendo suavemente sobre a prancha/doca no Ponto B
        const t = easeInOutCubic((p - 0.56) / 0.14);
        trolleyN = nB;
        loadN = nB;
        hoistY = lerp(travelClearY, restYB, t);
        carrying = true;
        swayAngle = Math.sin(t * Math.PI * 3) * (1 - t) * 0.03;
        statusLabel = 'B · Posicionando bobina na doca';
      } else if (p < 0.78) {
        // Liberação da bobina no Ponto B e recuo inicial
        const t = easeInOutCubic((p - 0.70) / 0.08);
        trolleyN = nB;
        loadN = nB;
        hoistY = lerp(restYB, 0.49, t);
        carrying = false;
        statusLabel = 'B · Descarga concluída — liberando gancho';
      } else {
        // Retorno do carro vazio B -> A
        const t = easeInOutCubic((p - 0.78) / 0.22);
        trolleyN = lerp(nB, nA, t);
        loadN = nB; // bobina permanece na doca enquanto gancho retorna
        hoistY = lerp(0.49, restYA - 0.035, Math.sin(t * Math.PI) * 0.35 + (1 - Math.sin(t * Math.PI)) * 0);
        if (t > 0.75) {
          hoistY = lerp(0.49, restYA, (t - 0.75) / 0.25);
        } else {
          hoistY = 0.49;
        }
        carrying = false;
        swayAngle = 0.06 * Math.sin(t * Math.PI * 2);
        statusLabel = 'B → A · Retornando ao ponto de origem';
      }

      if (isPrimary) this.setStatus(statusLabel);

      // Marcadores discretos e elegantes no chão para Ponto A e Ponto B
      this.drawYardWaypoint(ctx, px(nA), py(0.602), 'A', 'ORIGEM', box.w * 0.011, p < 0.26);
      this.drawYardWaypoint(ctx, px(nB), py(0.66), 'B', 'DOCA', box.w * 0.012, p >= 0.54 && p < 0.80);

      // Linha tracejada sutil do percurso aéreo A -> B
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 196, 107, 0.16)';
      ctx.lineWidth = Math.max(1, box.w * 0.0012);
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(px(nA), py(0.478));
      ctx.lineTo(px(nB), py(travelClearY));
      ctx.stroke();
      ctx.restore();

      // Coordenadas da viga-ponte em perspectiva ligando o trilho frontal ao traseiro
      const fX = px(trolleyN);
      const fY = py(railFrontY(trolleyN));
      const bN = trolleyN - 0.015;
      const bX = px(bN);
      const bY = py(railBackY(bN));
      const perspScale = lerp(0.54, 1.04, (trolleyN - 0.12) / 0.75);

      // Sombra suave da carga no piso molhado do pátio
      const groundFloorY = lerp(0.605, 0.655, (trolleyN - nA) / (nB - nA));
      const distFromFloor = Math.max(0.01, groundFloorY - hoistY);
      ctx.save();
      const shGrad = ctx.createRadialGradient(
        px(trolleyN), py(groundFloorY), 2,
        px(trolleyN), py(groundFloorY), box.w * 0.048 * perspScale
      );
      shGrad.addColorStop(0, `rgba(0,0,0,${clamp(0.48 - distFromFloor * 1.4, 0.12, 0.45)})`);
      shGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(
        px(trolleyN), py(groundFloorY),
        box.w * 0.052 * perspScale, box.h * 0.019 * perspScale,
        0, 0, Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      // Viga-Ponte Dupla (Box Girder Amarelo Industrial / Cinza Escuro) em perspectiva ligando os 2 trilhos
      ctx.save();
      const girderH = Math.max(10, box.h * 0.032 * perspScale);
      const railSpanDx = bX - fX;
      const railSpanDy = bY - fY;

      // Treliça metálica e sombra inferior entre a viga frontal e traseira
      ctx.fillStyle = '#181a19';
      ctx.beginPath();
      ctx.moveTo(fX - 10 * perspScale, fY - 1 * perspScale);
      ctx.lineTo(bX - 6 * perspScale, bY - 1 * perspScale);
      ctx.lineTo(bX + 10 * perspScale, bY + girderH * 0.85);
      ctx.lineTo(fX + 12 * perspScale, fY + girderH * 1.15);
      ctx.closePath();
      ctx.fill();

      // Face principal amarelo-segurança industrial com destaque claro
      const gGrad = ctx.createLinearGradient(fX, fY, bX, bY);
      gGrad.addColorStop(0, '#dfb136');
      gGrad.addColorStop(0.5, '#ba9128');
      gGrad.addColorStop(1, '#755a19');
      ctx.fillStyle = gGrad;
      ctx.beginPath();
      ctx.moveTo(fX - 11 * perspScale, fY - 2 * perspScale);
      ctx.lineTo(bX - 7 * perspScale, bY - 2 * perspScale);
      ctx.lineTo(bX + 5 * perspScale, bY + girderH * 0.7);
      ctx.lineTo(fX + 7 * perspScale, fY + girderH * 0.9);
      ctx.closePath();
      ctx.fill();

      // Diagonais da viga treliçada para reforçar leitura estrutural
      ctx.strokeStyle = 'rgba(20, 18, 12, 0.7)';
      ctx.lineWidth = Math.max(1, 1.5 * perspScale);
      ctx.stroke();
      for (let k = 1; k < 5; k++) {
        const f0 = k / 5;
        const f1 = (k - 0.5) / 5;
        ctx.beginPath();
        ctx.moveTo(fX + railSpanDx * f0, fY + railSpanDy * f0);
        ctx.lineTo(fX + railSpanDx * f1 + 4 * perspScale, fY + railSpanDy * f1 + girderH * 0.78);
        ctx.stroke();
      }

      // Cabeceira/truck no trilho traseiro também (apoio realista nos dois lados)
      ctx.fillStyle = '#202221';
      ctx.fillRect(bX - 14 * perspScale, bY - 8 * perspScale, 28 * perspScale, 12 * perspScale);
      ctx.fillStyle = '#b98f26';
      ctx.fillRect(bX - 12 * perspScale, bY - 6 * perspScale, 24 * perspScale, 4.5 * perspScale);

      // Cabeceira/truck com rodas no trilho frontal
      const truckW = Math.max(20, 38 * perspScale);
      const truckH = Math.max(10, 18 * perspScale);
      ctx.fillStyle = '#202221';
      ctx.fillRect(fX - truckW * 0.5, fY - truckH * 0.65, truckW, truckH);
      ctx.fillStyle = '#d4a62a';
      ctx.fillRect(fX - truckW * 0.45, fY - truckH * 0.5, truckW * 0.9, truckH * 0.35);
      // Rodas de aço
      ctx.fillStyle = '#0e100f';
      ctx.beginPath();
      ctx.arc(fX - truckW * 0.32, fY + truckH * 0.3, 4.2 * perspScale, 0, Math.PI * 2);
      ctx.arc(fX + truckW * 0.32, fY + truckH * 0.3, 4.2 * perspScale, 0, Math.PI * 2);
      ctx.fill();

      // Giroflex / Beacon âmbar pulsante na cabeceira da ponte rolante
      const pulse = 0.5 + 0.5 * Math.sin(this.totalTime * 7.5);
      const bcnX = fX;
      const bcnY = fY - truckH * 0.78;
      const bcnGrad = ctx.createRadialGradient(bcnX, bcnY, 1, bcnX, bcnY, 22 * perspScale * (0.7 + pulse * 0.6));
      bcnGrad.addColorStop(0, `rgba(255, 196, 61, ${0.95 * (0.55 + pulse * 0.45)})`);
      bcnGrad.addColorStop(0.35, `rgba(245, 158, 11, ${0.38 * pulse})`);
      bcnGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = bcnGrad;
      ctx.beginPath();
      ctx.arc(bcnX, bcnY, 24 * perspScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.arc(bcnX, bcnY, Math.max(2, 3 * perspScale), 0, Math.PI * 2);
      ctx.fill();

      // Posição do carro-talha ao longo da viga
      const hoistAnchorX = lerp(fX, bX, 0.38);
      const hoistAnchorY = lerp(fY, bY, 0.38) + girderH * 0.5;

      // Cone de luz de trabalho voltado para a carga
      const beamGrad = ctx.createLinearGradient(hoistAnchorX, hoistAnchorY, hoistAnchorX, py(groundFloorY));
      beamGrad.addColorStop(0, 'rgba(255, 220, 145, 0.16)');
      beamGrad.addColorStop(0.7, 'rgba(255, 200, 110, 0.05)');
      beamGrad.addColorStop(1, 'rgba(255, 200, 110, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(hoistAnchorX - 9 * perspScale, hoistAnchorY);
      ctx.lineTo(hoistAnchorX + 9 * perspScale, hoistAnchorY);
      ctx.lineTo(hoistAnchorX + 58 * perspScale, py(groundFloorY));
      ctx.lineTo(hoistAnchorX - 58 * perspScale, py(groundFloorY));
      ctx.closePath();
      ctx.fill();

      // Caixa do carro-talha
      const tw = 26 * perspScale;
      const th = 14 * perspScale;
      ctx.fillStyle = '#252927';
      ctx.fillRect(hoistAnchorX - tw * 0.5, hoistAnchorY - th * 0.35, tw, th);
      ctx.fillStyle = '#ff8a32';
      ctx.fillRect(hoistAnchorX - tw * 0.32, hoistAnchorY - th * 0.1, tw * 0.64, 2.2 * perspScale);
      ctx.restore();

      // Cabos de aço, moitão e carga com física de pêndulo
      const ropeLen = Math.max(20, py(hoistY) - hoistAnchorY);
      ctx.save();
      ctx.translate(hoistAnchorX, hoistAnchorY + th * 0.45);
      ctx.rotate(swayAngle);

      const cableSpread = 6.5 * perspScale;
      ctx.strokeStyle = 'rgba(215, 222, 226, 0.85)';
      ctx.lineWidth = Math.max(1, 1.45 * perspScale);
      ctx.beginPath();
      ctx.moveTo(-cableSpread, 0);
      ctx.lineTo(-cableSpread * 0.7, ropeLen);
      ctx.moveTo(cableSpread, 0);
      ctx.lineTo(cableSpread * 0.7, ropeLen);
      ctx.stroke();

      // Moitão amarelo/preto industrial
      const bw = 15 * perspScale;
      const bh = 13 * perspScale;
      ctx.fillStyle = '#d4a62a';
      ctx.fillRect(-bw * 0.5, ropeLen - bh * 0.5, bw, bh);
      ctx.fillStyle = '#181a18';
      ctx.fillRect(-bw * 0.5, ropeLen - bh * 0.1, bw, bh * 0.28);

      // Gancho C
      ctx.strokeStyle = '#c9d1d9';
      ctx.lineWidth = Math.max(2, 3 * perspScale);
      ctx.beginPath();
      ctx.moveTo(0, ropeLen + bh * 0.5);
      ctx.lineTo(0, ropeLen + bh * 0.85);
      ctx.arc(0, ropeLen + bh * 1.15, 5.2 * perspScale, -Math.PI * 0.5, Math.PI * 0.95);
      ctx.stroke();

      // Bobina de aço içada (quando carrying = true)
      if (carrying) {
        this.drawSteelCoil(ctx, 0, ropeLen + bh * 1.85, perspScale * (box.w / 1344));
      }
      ctx.restore();

      // Se a bobina foi depositada em B (p >= 0.70 && p < 0.96), desenha descansando sobre a prancha
      if (!carrying && p >= 0.70) {
        ctx.save();
        ctx.translate(px(nB), py(restYB + 0.025));
        this.drawSteelCoil(ctx, 0, 0, lerp(0.54, 1.04, (nB - 0.12) / 0.75) * (box.w / 1344));
        ctx.restore();
      }
    }

    drawSteelCoil(ctx, cx, cy, s) {
      const rx = 25 * s;
      const ry = 22 * s;
      // Cintas de amarração e sombra interna
      const outer = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, 2 * s, cx, cy, rx * 1.2);
      outer.addColorStop(0, '#5a636d');
      outer.addColorStop(0.55, '#2b3036');
      outer.addColorStop(1, '#131619');
      // Corpo cilíndrico lateral
      ctx.fillStyle = '#1f2328';
      ctx.beginPath();
      ctx.ellipse(cx + 9 * s, cy - 2 * s, rx * 0.88, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      // Face frontal
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rim light âmbar no topo direito (luz do pátio)
      ctx.strokeStyle = 'rgba(245, 190, 90, 0.55)';
      ctx.lineWidth = Math.max(1, 2 * s);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx - 1, ry - 1, 0, -Math.PI * 0.85, Math.PI * 0.15);
      ctx.stroke();
      // Anéis concêntricos de aço laminado
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (const f of [0.78, 0.58]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Furo central
      ctx.fillStyle = '#090b0d';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.32, ry * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cinta amarela de içamento
      ctx.strokeStyle = 'rgba(218, 178, 42, 0.85)';
      ctx.lineWidth = Math.max(1.5, 3 * s);
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.25, cy - ry * 0.96);
      ctx.lineTo(cx - rx * 0.25, cy - ry * 0.25);
      ctx.moveTo(cx + rx * 0.25, cy - ry * 0.96);
      ctx.lineTo(cx + rx * 0.25, cy - ry * 0.25);
      ctx.stroke();
    }

    drawYardWaypoint(ctx, x, y, letter, caption, radius, active) {
      const r = Math.max(10, radius);
      ctx.save();
      const col = active ? '255, 168, 76' : '245, 176, 65';
      // Halo
      const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.8);
      g.addColorStop(0, `rgba(${col}, ${active ? 0.35 : 0.16})`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${col}, ${active ? 0.92 : 0.55})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(${col}, 0.98)`;
      ctx.font = `700 ${Math.round(r * 0.95)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letter, x, y + 0.5);

      ctx.fillStyle = 'rgba(240, 244, 236, 0.72)';
      ctx.font = `600 ${Math.max(8, Math.round(r * 0.58))}px ui-monospace, monospace`;
      ctx.fillText(caption, x, y + r + 11);
      ctx.restore();
    }

    /* =====================================================================
     * CENA 02: GALPÃO FABRIL — ESTEIRA TRANSPORTADORA + SCANNER ÓPTICO
     * ===================================================================== */
    drawConveyorScene(ctx, box, px, py, isPrimary) {
      if (isPrimary) this.setStatus('Linha Fabril · Esteira ativa + inspeção óptica a laser');
      const s = box.w / 1344;
      const t = this.totalTime;

      // Esteira secundária de fundo (parallax lento direita -> esquerda)
      this.drawConveyorBelt(ctx, box, py(0.565), s * 0.55, -t * 42, 0.55, false);

      // Esteira principal em primeiro plano (esquerda -> direita)
      const deckY = py(0.665);
      this.drawConveyorBelt(ctx, box, deckY, s * 1.0, t * 112, 1.0, true);

      // Portal de inspeção óptica / scanner a laser em x = 0.52
      const gateX = px(0.52);
      const gateW = 72 * s;
      const gateH = 148 * s;

      // Pórtico metálico
      ctx.save();
      ctx.fillStyle = '#181c1a';
      ctx.strokeStyle = 'rgba(255, 196, 107, 0.35)';
      ctx.lineWidth = 1.5 * s;
      // Colunas
      ctx.fillRect(gateX - gateW * 0.5, deckY - gateH, 12 * s, gateH + 74 * s);
      ctx.fillRect(gateX + gateW * 0.5 - 12 * s, deckY - gateH, 12 * s, gateH + 74 * s);
      // Travessa superior
      ctx.fillStyle = '#202622';
      ctx.fillRect(gateX - gateW * 0.56, deckY - gateH - 18 * s, gateW * 1.12, 26 * s);
      ctx.strokeRect(gateX - gateW * 0.56, deckY - gateH - 18 * s, gateW * 1.12, 26 * s);

      // LED indicador de leitura
      const scanPulse = 0.55 + 0.45 * Math.sin(t * 6.0);
      ctx.fillStyle = `rgba(255, 196, 107, ${scanPulse})`;
      ctx.fillRect(gateX - 18 * s, deckY - gateH - 9 * s, 36 * s, 5 * s);

      // Cortina de feixe laser verde-lima
      const laserGrad = ctx.createLinearGradient(gateX, deckY - gateH + 8 * s, gateX, deckY);
      laserGrad.addColorStop(0, `rgba(255, 196, 107, ${0.42 * scanPulse})`);
      laserGrad.addColorStop(1, `rgba(255, 196, 107, ${0.06 * scanPulse})`);
      ctx.fillStyle = laserGrad;
      ctx.beginPath();
      ctx.moveTo(gateX - 4 * s, deckY - gateH + 8 * s);
      ctx.lineTo(gateX + 4 * s, deckY - gateH + 8 * s);
      ctx.lineTo(gateX + 26 * s, deckY);
      ctx.lineTo(gateX - 26 * s, deckY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawConveyorBelt(ctx, box, deckY, s, scrollPx, alpha, foreground) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const beltH = 26 * s;
      const legBottom = deckY + (foreground ? 105 * s : 62 * s);

      // Sombra no piso epóxi
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(box.x, legBottom - 6 * s, box.w, 18 * s);

      // Pernas estruturais A-frame
      const legStep = 175 * s;
      ctx.fillStyle = '#141716';
      for (let lx = box.x + 60 * s; lx < box.x + box.w; lx += legStep) {
        ctx.fillRect(lx, deckY + beltH * 0.7, 13 * s, legBottom - (deckY + beltH * 0.7));
        ctx.fillRect(lx - 6 * s, legBottom - 5 * s, 25 * s, 6 * s);
      }

      // Chassi lateral da esteira
      ctx.fillStyle = '#1e2221';
      ctx.fillRect(box.x - 10, deckY, box.w + 20, beltH);
      // Faixa de segurança amarelo-oliva
      ctx.fillStyle = foreground ? '#b59429' : '#63531b';
      ctx.fillRect(box.x - 10, deckY + beltH * 0.62, box.w + 20, 4 * s);

      // Roletes girando dentro do perfil lateral
      const spacing = 42 * s;
      const offset = ((scrollPx % spacing) + spacing) % spacing;
      for (let rx = box.x - spacing + offset; rx < box.x + box.w + spacing; rx += spacing) {
        ctx.fillStyle = '#394044';
        ctx.beginPath();
        ctx.arc(rx, deckY + beltH * 0.34, 6.2 * s, 0, Math.PI * 2);
        ctx.fill();
        // Pino indicador de rotação
        const ang = (scrollPx / (6.2 * s));
        ctx.fillStyle = '#9aa5ac';
        ctx.beginPath();
        ctx.arc(rx + Math.cos(ang) * 3.1 * s, deckY + beltH * 0.34 + Math.sin(ang) * 3.1 * s, 1.4 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Peças industriais avançando sobre a esteira (motores, caixas, redutores)
      const itemGap = 240 * s;
      const span = box.w + itemGap * 2;
      const count = Math.ceil(span / itemGap);
      for (let i = 0; i < count; i++) {
        const rawX = i * itemGap + ((scrollPx % span) + span) % span;
        const ix = (rawX % span) - itemGap + box.x;
        const kind = i % 3;
        this.drawConveyorPayload(ctx, ix, deckY, s, kind);
      }
      ctx.restore();
    }

    drawConveyorPayload(ctx, x, deckY, s, kind) {
      ctx.save();
      if (kind === 0) {
        // Carcaça de motor elétrico industrial azul-aço
        const w = 68 * s, h = 42 * s;
        ctx.fillStyle = '#1b2b34';
        ctx.fillRect(x - w * 0.5, deckY - h, w, h);
        // Aletas de refrigeração
        ctx.fillStyle = '#2d4554';
        for (let f = 0; f < 5; f++) {
          ctx.fillRect(x - w * 0.42 + f * 9 * s, deckY - h + 4 * s, 4 * s, h - 8 * s);
        }
        // Caixa de ligação
        ctx.fillStyle = '#161d21';
        ctx.fillRect(x - 14 * s, deckY - h - 10 * s, 28 * s, 10 * s);
        // Ponta de eixo
        ctx.fillStyle = '#9aa4aa';
        ctx.fillRect(x + w * 0.5, deckY - h * 0.56, 16 * s, 9 * s);
      } else if (kind === 1) {
        // Caixa técnica de equipamentos / CLP com selo verde-lima
        const w = 78 * s, h = 48 * s;
        ctx.fillStyle = '#222625';
        ctx.fillRect(x - w * 0.5, deckY - h, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - w * 0.5, deckY - h, w, h);
        ctx.fillStyle = '#ff8a32';
        ctx.fillRect(x - w * 0.36, deckY - h + 10 * s, 24 * s, 5 * s);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x - w * 0.36, deckY - h + 20 * s, 38 * s, 3 * s);
      } else {
        // Bloco redutor/engrenagem usinada em aço escuro
        const w = 58 * s, h = 56 * s;
        ctx.fillStyle = '#2c2f33';
        ctx.fillRect(x - w * 0.5, deckY - h, w, h);
        ctx.fillStyle = '#d4a62a';
        ctx.fillRect(x - w * 0.5, deckY - 6 * s, w, 6 * s);
        ctx.fillStyle = '#131618';
        ctx.beginPath();
        ctx.arc(x, deckY - h * 0.55, 14 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6c757d';
        ctx.lineWidth = 3 * s;
        ctx.stroke();
      }
      ctx.restore();
    }

    /* =====================================================================
     * CENA 03: CÉLULA INDUSTRIAL — SOLDA ROBOTIZADA + FAÍSCAS
     * ===================================================================== */
    drawRoboticsScene(ctx, box, px, py, dt, isPrimary) {
      if (isPrimary) this.setStatus('Célula Robotizada · Solda MIG/MAG sincronizada (2 eixos)');
      const s = box.w / 1344;
      const t = this.totalTime;

      // Posição dos 2 robôs ancorados ao lado das 2 mesas reais em bg_robotics_bay.jpg
      const r1Base = { x: px(0.45), y: py(0.65) };
      const r1Weld = {
        x: px(0.55 + Math.sin(t * 1.45) * 0.025),
        y: py(0.565 + Math.cos(t * 2.1) * 0.008)
      };
      const r1Welding = Math.sin(t * 2.8) > -0.15;

      const r2Base = { x: px(0.80), y: py(0.67) };
      const r2Weld = {
        x: px(0.66 + Math.cos(t * 1.2) * 0.035),
        y: py(0.585 + Math.sin(t * 1.9) * 0.01)
      };
      const r2Welding = Math.sin(t * 2.8 + 1.8) > -0.15;

      // Clarões e faíscas físicas no piso
      if (isPrimary && this.isPlaying && !this.reducedMotion) {
        if (r1Welding && Math.random() < 0.72) this.spawnSpark(r1Weld.x, r1Weld.y, s * 0.75);
        if (r2Welding && Math.random() < 0.85) this.spawnSpark(r2Weld.x, r2Weld.y, s * 1.0);
      }

      // Desenhar os 2 braços robóticos com cinemática inversa 2-eló
      this.drawRoboticArm(ctx, r1Base, r1Weld, 95 * s, 85 * s, s * 0.78, -1, r1Welding);
      this.drawRoboticArm(ctx, r2Base, r2Weld, 128 * s, 118 * s, s * 1.05, -1, r2Welding);

      // Atualizar e desenhar partículas de faísca com gravidade e quique no piso
      const floorY = py(0.75);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.y > floorY && sp.vy > 0) {
          sp.y = floorY;
          sp.vy *= -0.45;
          sp.vx *= 0.7;
        }
        const a = clamp(sp.life / sp.maxLife, 0, 1);
        ctx.strokeStyle = `rgba(255, ${Math.round(160 + a * 90)}, ${Math.round(60 + a * 140)}, ${a})`;
        ctx.lineWidth = Math.max(1, sp.size * a);
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 0.028, sp.y - sp.vy * 0.028);
        ctx.stroke();
      }
    }

    spawnSpark(x, y, s) {
      if (this.sparks.length > 140) return;
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.4;
      const speed = (100 + Math.random() * 240) * s;
      const life = 0.28 + Math.random() * 0.52;
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40 * s,
        life,
        maxLife: life,
        size: (1.2 + Math.random() * 1.8) * s
      });
    }

    drawRoboticArm(ctx, base, target, L1, L2, s, bendDir, welding) {
      const dx = target.x - base.x;
      const dy = target.y - base.y;
      const dist = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 4);
      const a = Math.atan2(dy, dx);
      const cosB = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
      const B = Math.acos(cosB);
      const elbowX = base.x + Math.cos(a + bendDir * B) * L1;
      const elbowY = base.y + Math.sin(a + bendDir * B) * L1;

      ctx.save();
      // Pedestal
      ctx.fillStyle = '#181b1a';
      ctx.fillRect(base.x - 18 * s, base.y - 8 * s, 36 * s, 26 * s);
      ctx.fillStyle = '#ff8a32';
      ctx.fillRect(base.x - 12 * s, base.y - 2 * s, 24 * s, 3.5 * s);

      // Braço 1
      ctx.strokeStyle = '#252a2b';
      ctx.lineWidth = 17 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - 6 * s);
      ctx.lineTo(elbowX, elbowY);
      ctx.stroke();
      ctx.strokeStyle = '#3a4245';
      ctx.lineWidth = 7 * s;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - 6 * s);
      ctx.lineTo(elbowX, elbowY);
      ctx.stroke();

      // Braço 2 (com destaque amarelo-lima industrial)
      ctx.strokeStyle = '#202424';
      ctx.lineWidth = 12 * s;
      ctx.beginPath();
      ctx.moveTo(elbowX, elbowY);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.strokeStyle = '#e88b35';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(lerp(elbowX, target.x, 0.2), lerp(elbowY, target.y, 0.2));
      ctx.lineTo(lerp(elbowX, target.x, 0.65), lerp(elbowY, target.y, 0.65));
      ctx.stroke();

      // Juntas rotativas
      for (const j of [{ x: base.x, y: base.y - 6 * s, r: 10 * s }, { x: elbowX, y: elbowY, r: 8.5 * s }]) {
        ctx.fillStyle = '#111413';
        ctx.beginPath();
        ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d4a62a';
        ctx.lineWidth = 2 * s;
        ctx.stroke();
      }

      // Arco elétrico de soldagem
      if (welding) {
        const flicker = 0.65 + 0.35 * Math.sin(this.totalTime * 42 + base.x);
        const arcG = ctx.createRadialGradient(target.x, target.y, 1, target.x, target.y, 92 * s * flicker);
        arcG.addColorStop(0, `rgba(255, 255, 255, ${0.98 * flicker})`);
        arcG.addColorStop(0.12, `rgba(170, 225, 255, ${0.75 * flicker})`);
        arcG.addColorStop(0.35, `rgba(255, 175, 70, ${0.26 * flicker})`);
        arcG.addColorStop(1, 'rgba(255, 140, 20, 0)');
        ctx.fillStyle = arcG;
        ctx.beginPath();
        ctx.arc(target.x, target.y, 92 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* =====================================================================
     * CENA 04: LOGÍSTICA 4.0 — AGVs AUTÔNOMOS & TRANSELEVADOR
     * ===================================================================== */
    drawAgvScene(ctx, box, px, py, isPrimary) {
      if (isPrimary) this.setStatus('Logística 4.0 · Frota AGV autônoma guiada por faixa óptica');
      const s = box.w / 1344;
      const t = this.totalTime;

      // Trilho superior metálico para o transelevador AS/RS no fundo do corredor
      const railY = py(0.225);
      const aisleTopY = railY;
      const aisleBotY = py(0.585);
      const craneX = px(0.5 + Math.sin(t * 0.45) * 0.08);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 25, 24, 0.85)';
      ctx.fillRect(px(0.30), railY - 4 * s, px(0.70) - px(0.30), 8 * s);
      // Coluna-mastro vertical do transelevador conectada do trilho superior ao piso do corredor
      ctx.fillStyle = 'rgba(34, 41, 40, 0.88)';
      ctx.fillRect(craneX - 4 * s, aisleTopY, 8 * s, aisleBotY - aisleTopY);
      ctx.fillStyle = 'rgba(255, 196, 107, 0.48)';
      ctx.fillRect(craneX - 1.5 * s, aisleTopY, 3 * s, aisleBotY - aisleTopY);
      // Carro elevador vertical deslizando no mastro
      const liftY = lerp(aisleTopY + 34 * s, aisleBotY - 38 * s, 0.5 + 0.5 * Math.sin(t * 0.65));
      ctx.fillStyle = '#232928';
      ctx.fillRect(craneX - 18 * s, liftY - 12 * s, 36 * s, 24 * s);
      ctx.fillStyle = '#d4a62a';
      ctx.fillRect(craneX - 14 * s, liftY - 9 * s, 28 * s, 4 * s);
      // Carro superior apoiado sobre o trilho
      ctx.fillStyle = '#1b201f';
      ctx.fillRect(craneX - 16 * s, railY - 6 * s, 32 * s, 14 * s);
      ctx.fillStyle = '#ff8a32';
      ctx.fillRect(craneX - 11 * s, railY - 1 * s, 22 * s, 3 * s);
      ctx.restore();

      // AGV 1 (trilha intermediária, direita -> esquerda)
      const agv1P = (1 - ((t * 0.085) % 1));
      this.drawAgvShuttle(ctx, px(lerp(-0.12, 1.12, agv1P)), py(0.718), s * 0.58, -1);

      // AGV 2 (trilha principal em primeiro plano, esquerda -> direita)
      const agv2P = (t * 0.11 + 0.25) % 1;
      this.drawAgvShuttle(ctx, px(lerp(-0.15, 1.15, agv2P)), py(0.865), s * 1.0, 1);
    }

    drawAgvShuttle(ctx, x, y, s, dir) {
      ctx.save();
      // Cone de luz LED direcional no piso
      const beamG = ctx.createLinearGradient(x, y, x + dir * 135 * s, y);
      beamG.addColorStop(0, 'rgba(255, 196, 107, 0.30)');
      beamG.addColorStop(1, 'rgba(255, 196, 107, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(x + dir * 48 * s, y - 6 * s);
      ctx.lineTo(x + dir * 145 * s, y - 22 * s);
      ctx.lineTo(x + dir * 145 * s, y + 20 * s);
      ctx.lineTo(x + dir * 48 * s, y + 10 * s);
      ctx.closePath();
      ctx.fill();

      // Sombra no concreto polido
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath();
      ctx.ellipse(x, y + 8 * s, 68 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chassi AGV baixo
      ctx.fillStyle = '#1b1f1e';
      ctx.fillRect(x - 58 * s, y - 22 * s, 116 * s, 26 * s);
      ctx.fillStyle = '#ff8a32';
      ctx.fillRect(x - 52 * s, y - 10 * s, 104 * s, 3.5 * s);
      // Rodas
      ctx.fillStyle = '#0d0f0e';
      ctx.beginPath();
      ctx.arc(x - 36 * s, y + 4 * s, 7 * s, 0, Math.PI * 2);
      ctx.arc(x + 36 * s, y + 4 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();

      // Palete + caixa industrial transportada
      ctx.fillStyle = '#5c462c';
      ctx.fillRect(x - 46 * s, y - 30 * s, 92 * s, 8 * s);
      ctx.fillStyle = '#262b2d';
      ctx.fillRect(x - 40 * s, y - 74 * s, 80 * s, 44 * s);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 40 * s, y - 74 * s, 80 * s, 44 * s);
      ctx.fillStyle = '#d4a62a';
      ctx.fillRect(x - 30 * s, y - 62 * s, 22 * s, 6 * s);

      // Farol frontal
      ctx.fillStyle = '#ffe5b0';
      ctx.beginPath();
      ctx.arc(x + dir * 56 * s, y - 9 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  window.IndustrialSceneEngine = IndustrialSceneEngine;
})();
