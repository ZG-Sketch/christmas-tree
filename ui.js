/* ===========================================================
 *  高级 UI 互动层：
 *  - 自动注入鎏金 SVG 图标
 *  - 惊喜卡片 3D 视差微倾 + 反光扫光
 *  - 主题切换浮层 / 星河散开开关 / 切歌 / 摇一摇水晶雪球
 *  - 许愿上树弹窗 / 12 枚好运签收集图鉴 / 专属贺卡定制 & 明信片导出
 * =========================================================== */
(() => {
  'use strict';

  // 1) 自动注入所有 [data-icon] 鎏金 SVG 图标
  if (window.Icons) {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = window.Icons.get(el.getAttribute('data-icon'));
    });
  }

  // ---------------- Toast 通知 ----------------
  const toastEl = document.getElementById('toast');
  let toastTimer = 0;
  function showToast(msg, duration = 2600) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  // ---------------- 开场 3D 高定信封鼠标视差微倾 ----------------
  const introEl = document.getElementById('intro');
  const envEl = document.getElementById('envelope');
  if (introEl && envEl) {
    introEl.addEventListener('pointermove', (e) => {
      if (introEl.classList.contains('opening') || introEl.classList.contains('hide')) return;
      const r = envEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-0.5, Math.min(1.5, (e.clientX - r.left) / r.width));
      const py = Math.max(-0.5, Math.min(1.5, (e.clientY - r.top) / r.height));
      const ry = (px - 0.5) * 11;
      const rx = (0.5 - py) * 9;
      envEl.classList.add('tilting');
      envEl.style.setProperty('--ex', `${(px * 100).toFixed(1)}%`);
      envEl.style.setProperty('--ey', `${(py * 100).toFixed(1)}%`);
      envEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }, { passive: true });
    introEl.addEventListener('pointerleave', () => {
      envEl.classList.remove('tilting');
      envEl.style.transform = '';
    });
  }

  // ---------------- 惊喜卡片 3D 视差倾斜 ----------------
  const giftCard = document.getElementById('giftCard');
  if (giftCard) {
    giftCard.addEventListener('pointermove', (e) => {
      const r = giftCard.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * 14;
      const rx = (0.5 - py) * 12;
      giftCard.classList.add('tilting');
      giftCard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      giftCard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      giftCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.01)`;
    });
    giftCard.addEventListener('pointerleave', () => {
      giftCard.classList.remove('tilting');
      giftCard.style.transform = '';
    });
  }

  // ---------------- 通用弹窗管理器 ----------------
  const wishModal = document.getElementById('wishModal');
  const galleryModal = document.getElementById('galleryModal');
  const customModal = document.getElementById('customModal');
  const postcardModal = document.getElementById('postcardModal');
  const postcardImg = document.getElementById('postcardImg');
  const postcardClose = document.getElementById('postcardClose');
  const postcardDone = document.getElementById('postcardDone');
  const postcardDownload = document.getElementById('postcardDownload');
  const themePopover = document.getElementById('themePopover');
  const allModals = [wishModal, galleryModal, customModal, postcardModal];
  let lastPostcardDataUrl = '';
  let lastPostcardName = 'Merry-Christmas.png';

  function openPanel(modal) {
    closeThemePopover();
    allModals.forEach((m) => {
      if (m && m !== modal) {
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
      }
    });
    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      window.ChristmasFX && window.ChristmasFX.setExternalModalOpen(true);
    }
  }

  function closeAllPanels() {
    allModals.forEach((m) => {
      if (m) {
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
      }
    });
    window.ChristmasFX && window.ChristmasFX.setExternalModalOpen(false);
  }

  allModals.forEach((m) => {
    if (!m) return;
    m.addEventListener('click', (e) => { if (e.target === m) closeAllPanels(); });
  });

  // ---------------- 主题切换浮层 ----------------
  const themeBtn = document.getElementById('themeBtn');
  function closeThemePopover() {
    if (!themePopover) return;
    themePopover.classList.remove('open');
    themePopover.setAttribute('aria-hidden', 'true');
    themeBtn?.classList.remove('active');
  }

  function syncThemeUI(name) {
    document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-pick') === name);
    });
  }

  themeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = themePopover.classList.toggle('open');
    themePopover.setAttribute('aria-hidden', open ? 'false' : 'true');
    themeBtn.classList.toggle('active', open);
  });

  document.querySelectorAll('[data-theme-pick]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const name = btn.getAttribute('data-theme-pick');
      if (window.ChristmasApp) {
        window.ChristmasApp.setTheme(name);
        syncThemeUI(name);
        showToast(`氛围已切换 · ${window.ChristmasApp.THEMES[name].label}`);
      }
      closeThemePopover();
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dock-wrap')) closeThemePopover();
  });

  if (window.ChristmasApp) syncThemeUI(window.ChristmasApp.getTheme());

  // ---------------- 星河散开 / 重聚 ----------------
  const morphBtn = document.getElementById('morphBtn');
  morphBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!window.ChristmasApp) return;
    const scattered = window.ChristmasApp.toggleScatter();
    morphBtn.classList.toggle('active', scattered);
  });
  window.addEventListener('tree:scatter', (e) => {
    const sc = !!(e.detail && e.detail.scattered);
    morphBtn?.classList.toggle('active', sc);
    showToast(sc ? '星河已散开 · 双击画面随时重聚' : '星光旋转重聚成树');
  });

  // ---------------- 水晶雪球风暴 + 手机摇一摇 ----------------
  const stormBtn = document.getElementById('stormBtn');
  function triggerStormUI() {
    if (!window.ChristmasApp) return;
    stormBtn?.classList.remove('whirl');
    void stormBtn?.offsetWidth;
    stormBtn?.classList.add('whirl');
    window.ChristmasApp.triggerSnowstorm();
    showToast('水晶雪球摇响 · 星雪漫天');
  }
  stormBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerStormUI();
  });

  // 移动端摇一摇监听（优雅降级）
  let lastShakeAt = 0;
  function bindDeviceMotion() {
    window.addEventListener('devicemotion', (e) => {
      if (!window.ChristmasApp || !window.ChristmasApp.isStarted()) return;
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const mag = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      const now = performance.now();
      if (mag > 24 && now - lastShakeAt > 3600) {
        lastShakeAt = now;
        triggerStormUI();
      }
    }, { passive: true });
  }
  window.addEventListener('tree:begin', () => {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((st) => { if (st === 'granted') bindDeviceMotion(); }).catch(() => {});
    } else if (typeof DeviceMotionEvent !== 'undefined') {
      bindDeviceMotion();
    }
  });

  // ---------------- 音乐开关 & 切歌 ----------------
  const musicBtn = document.getElementById('musicBtn');
  const trackBtn = document.getElementById('trackBtn');

  musicBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (MusicBox.playing) {
      MusicBox.stop();
      musicBtn.classList.remove('playing');
      musicBtn.classList.add('muted');
      showToast('八音盒已静音');
    } else {
      MusicBox.start();
      musicBtn.classList.add('playing');
      musicBtn.classList.remove('muted');
      const tr = MusicBox.getTrack();
      showToast(`八音盒播放 · ${tr.subtitle}`);
    }
  });

  trackBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const tr = MusicBox.nextTrack();
    if (MusicBox.playing) {
      musicBtn?.classList.add('playing');
      musicBtn?.classList.remove('muted');
    }
    showToast(`已切换曲目 · ${tr.subtitle} (${tr.name})`);
  });

  // ---------------- 许愿弹窗 ----------------
  const wishBtn = document.getElementById('wishBtn');
  const wishCancel = document.getElementById('wishCancel');
  const wishForm = document.getElementById('wishForm');
  const wishInput = document.getElementById('wishInput');
  const wishAuthor = document.getElementById('wishAuthor');
  const wishCount = document.getElementById('wishCount');
  let wishMode = 'tree';

  wishBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openPanel(wishModal);
    setTimeout(() => wishInput?.focus(), 160);
  });
  wishCancel?.addEventListener('click', closeAllPanels);

  wishInput?.addEventListener('input', () => {
    if (wishCount) wishCount.textContent = String(wishInput.value.length);
  });

  document.querySelectorAll('[data-wish-mode]').forEach((pill) => {
    pill.addEventListener('click', () => {
      wishMode = pill.getAttribute('data-wish-mode');
      document.querySelectorAll('[data-wish-mode]').forEach((p) => p.classList.toggle('active', p === pill));
    });
  });

  wishForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = (wishInput.value || '').trim();
    if (!text) return;
    const author = (wishAuthor.value || '').trim();
    closeAllPanels();
    if (window.ChristmasFX) {
      window.ChristmasFX.launchWish(text, author, wishMode);
    }
    wishInput.value = '';
    if (wishCount) wishCount.textContent = '0';
    showToast(wishMode === 'tree' ? '星愿已化作流星飞向圣诞树 · 点击星芒可随时回看' : '你的星愿灯已缓缓升向极光夜空');
  });

  // ---------------- 12 枚冬日好运签收集图鉴 ----------------
  const galleryBtn = document.getElementById('galleryBtn');
  const galleryClose = document.getElementById('galleryClose');
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryProgress = document.getElementById('galleryProgress');

  function renderGallery() {
    if (!galleryGrid || !window.ChristmasFX) return;
    const wishes = window.ChristmasFX.WISHES;
    const got = new Set(window.ChristmasFX.getCollected());
    galleryProgress.textContent = got.size === wishes.length
      ? `恭喜！已集齐全部 ${wishes.length} / ${wishes.length} 枚冬日好运签`
      : `已收集 ${got.size} / ${wishes.length} 枚 · 轻触天空落下的礼盒即可解锁`;

    galleryGrid.innerHTML = wishes.map((w) => {
      const unlocked = got.has(w.id);
      const ic = window.Icons ? window.Icons.get(unlocked ? w.icon : 'lock') : '';
      return `<button type="button" class="gal-item${unlocked ? ' unlocked' : ''}" data-wish-id="${w.id}" ${unlocked ? '' : 'disabled'}>
        <span class="gal-ic">${ic}</span>
        <span class="gal-name">${unlocked ? w.title : '未解锁'}</span>
      </button>`;
    }).join('');

    galleryGrid.querySelectorAll('.gal-item.unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-wish-id'), 10);
        const w = wishes.find((item) => item.id === id);
        if (w) {
          closeAllPanels();
          window.ChristmasFX.openWishPreview(w);
        }
      });
    });
  }

  galleryBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderGallery();
    openPanel(galleryModal);
  });
  galleryClose?.addEventListener('click', closeAllPanels);
  window.addEventListener('fx:collection', renderGallery);

  // ---------------- 专属贺卡定制 & 明信片导出 ----------------
  const customBtn = document.getElementById('customBtn');
  const customClose = document.getElementById('customClose');
  const custTo = document.getElementById('custTo');
  const custEn = document.getElementById('custEn');
  const custCn = document.getElementById('custCn');
  const custSign = document.getElementById('custSign');
  const custCopyLink = document.getElementById('custCopyLink');
  const custExportImg = document.getElementById('custExportImg');
  const custReset = document.getElementById('custReset');

  function syncCustomizerInputs() {
    if (!window.ChristmasApp) return;
    const g = window.ChristmasApp.getGreeting();
    custTo.value = g.to;
    custEn.value = g.en;
    custCn.value = g.cnLines.join('\n');
    custSign.value = g.sign;
    syncThemeUI(window.ChristmasApp.getTheme());
  }

  function pushLiveGreeting() {
    if (!window.ChristmasApp) return;
    const lines = custCn.value.split('\n').map((s) => s.trim()).filter(Boolean);
    window.ChristmasApp.applyGreeting({
      to: custTo.value,
      en: custEn.value,
      cnLines: lines,
      sign: custSign.value,
    }, true);
  }

  [custTo, custEn, custCn, custSign].forEach((inp) => {
    inp?.addEventListener('input', pushLiveGreeting);
  });

  customBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    syncCustomizerInputs();
    openPanel(customModal);
  });
  customClose?.addEventListener('click', closeAllPanels);

  custReset?.addEventListener('click', () => {
    if (!window.ChristmasApp) return;
    window.ChristmasApp.applyGreeting(window.ChristmasApp.DEFAULT_GREETING, true);
    window.ChristmasApp.setTheme('aurora');
    syncCustomizerInputs();
    showToast('已恢复默认圣诞祝福');
  });

  // 复制专属定制链接
  custCopyLink?.addEventListener('click', async () => {
    if (!window.ChristmasApp) return;
    const g = window.ChristmasApp.getGreeting();
    const def = window.ChristmasApp.DEFAULT_GREETING;
    const params = new URLSearchParams();
    if (g.to) params.set('to', g.to);
    if (g.en && g.en !== def.en) params.set('en', g.en);
    const joined = g.cnLines.join('|');
    if (joined && joined !== def.cnLines.join('|')) params.set('msg', joined);
    if (g.sign !== def.sign) params.set('sign', g.sign);
    const theme = window.ChristmasApp.getTheme();
    if (theme && theme !== 'aurora') params.set('theme', theme);

    const base = location.href.split('?')[0].split('#')[0];
    const url = params.toString() ? `${base}?${params.toString()}` : base;

    try {
      await navigator.clipboard.writeText(url);
      showToast('专属圣诞链接已复制，快发给 Ta 吧');
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('专属圣诞链接已复制，快发给 Ta 吧'); }
      catch (e2) { showToast('复制失败，请手动复制地址栏链接'); }
      document.body.removeChild(ta);
    }
  });

  // 合成并保存高清圣诞明信片 PNG（WebGL + FX + 精致排版文案 + 鎏金画框）
  custExportImg?.addEventListener('click', () => {
    if (!window.ChristmasApp) return;
    const sceneCanvas = document.getElementById('scene');
    const fxCanvas = document.getElementById('fx');

    // 先同步绘制一帧 WebGL 确保缓冲区不为空
    window.ChristmasApp.captureWebGLFrame();

    const isPortrait = innerWidth < innerHeight * 0.9;
    const outW = isPortrait ? 1080 : 1920;
    const outH = isPortrait ? 1920 : 1080;

    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const octx = out.getContext('2d');

    // 按 cover 裁剪方式绘制 WebGL 与特效画布
    const drawCover = (src) => {
      if (!src || !src.width || !src.height) return;
      const sr = src.width / src.height;
      const dr = outW / outH;
      let sw = src.width, sh = src.height, sx = 0, sy = 0;
      if (sr > dr) {
        sw = src.height * dr;
        sx = (src.width - sw) * 0.5;
      } else {
        sh = src.width / dr;
        sy = (src.height - sh) * 0.5;
      }
      octx.drawImage(src, sx, sy, sw, sh, 0, 0, outW, outH);
    };

    drawCover(sceneCanvas);
    drawCover(fxCanvas);

    // 绘制极细鎏金明信片内框 + 四角装饰线
    const pad = Math.round(Math.min(outW, outH) * 0.032);
    const corner = Math.round(pad * 0.55);
    octx.save();
    octx.strokeStyle = 'rgba(255, 228, 168, 0.32)';
    octx.lineWidth = 1.5;
    octx.strokeRect(pad, pad, outW - pad * 2, outH - pad * 2);
    octx.strokeStyle = 'rgba(255, 232, 178, 0.65)';
    octx.lineWidth = 2.2;
    const drawCorner = (x, y, dx, dy) => {
      octx.beginPath();
      octx.moveTo(x + dx * corner, y);
      octx.lineTo(x, y);
      octx.lineTo(x, y + dy * corner);
      octx.stroke();
    };
    drawCorner(pad, pad, 1, 1);
    drawCorner(outW - pad, pad, -1, 1);
    drawCorner(pad, outH - pad, 1, -1);
    drawCorner(outW - pad, outH - pad, -1, -1);
    octx.restore();

    // 按精确字号与行高动态计算垂直居中排版，彻底杜绝 Dear 名字与花体标题重叠
    const g = window.ChristmasApp.getGreeting();
    const cx = isPortrait ? outW * 0.5 : outW * 0.72;

    const scriptFont = '"Edwardian Script ITC", "Snell Roundhand", "Monotype Corsiva", "Lucida Calligraphy", "Segoe Script", "Brush Script MT", cursive';
    const cnFont = '"Source Han Serif SC", "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif';
    const enSerifFont = 'Georgia, "Times New Roman", serif';
    const toSize = isPortrait ? 34 : 30;
    let titleSize = isPortrait ? 108 : 120;
    const maxTitleW = isPortrait ? outW * 0.82 : outW * 0.43;

    octx.save();
    octx.font = `400 ${titleSize}px ${scriptFont}`;
    const measured = octx.measureText(g.en).width;
    if (measured > maxTitleW) {
      titleSize = Math.floor(titleSize * (maxTitleW / measured));
    }

    const cnSize = isPortrait ? 30 : 27;
    const lineGap = isPortrait ? 66 : 60;
    const signSize = isPortrait ? 18 : 16;

    // 各段落精确安全间距（给花体上伸笔画 C/h/M 留足空间）
    const gapToTitle = Math.round(toSize * 0.6 + titleSize * 0.68 + 26);
    const gapTitleDiv = Math.round(titleSize * 0.56 + 40);
    const gapDivCn = isPortrait ? 68 : 64;
    const gapCnSign = isPortrait ? 68 : 64;

    const cnCount = g.cnLines.length;
    const totalH = (g.to ? gapToTitle : 0)
      + gapTitleDiv
      + (cnCount > 0 ? gapDivCn + (cnCount - 1) * lineGap : 0)
      + (g.sign ? gapCnSign : 0);

    const anchorCenterY = isPortrait ? outH * 0.76 : outH * 0.50;
    let cy = anchorCenterY - totalH * 0.5;

    // 柔和文字区深色柔光托底，提升诗句清晰度
    const veil = octx.createRadialGradient(cx, anchorCenterY, 40, cx, anchorCenterY, isPortrait ? outW * 0.52 : outW * 0.3);
    veil.addColorStop(0, 'rgba(4, 10, 24, 0.32)');
    veil.addColorStop(1, 'rgba(4, 10, 24, 0)');
    octx.fillStyle = veil;
    octx.fillRect(0, 0, outW, outH);

    octx.textAlign = 'center';
    octx.textBaseline = 'middle';

    if (g.to) {
      octx.font = `italic ${toSize}px ${enSerifFont}, ${cnFont}`;
      octx.fillStyle = 'rgba(255, 228, 168, 0.92)';
      octx.shadowColor = 'rgba(255, 200, 110, 0.38)';
      octx.shadowBlur = 14;
      octx.fillText(`Dear ${g.to}`, cx, cy);
      cy += gapToTitle;
    }

    // 英文手写体主标题
    octx.font = `400 ${titleSize}px ${scriptFont}`;
    const tg = octx.createLinearGradient(cx - maxTitleW * 0.45, cy, cx + maxTitleW * 0.45, cy);
    tg.addColorStop(0, '#fff9e6');
    tg.addColorStop(0.35, '#ffe09c');
    tg.addColorStop(0.55, '#ffffff');
    tg.addColorStop(0.8, '#f0ba58');
    tg.addColorStop(1, '#fff0c4');
    octx.fillStyle = tg;
    octx.shadowColor = 'rgba(255, 204, 115, 0.45)';
    octx.shadowBlur = 22;
    octx.fillText(g.en, cx, cy);

    // 细金分隔线 + 中央四芒星
    cy += gapTitleDiv;
    const divW = isPortrait ? 180 : 200;
    const starGap = 22;
    const dgL = octx.createLinearGradient(cx - divW, cy, cx - starGap, cy);
    dgL.addColorStop(0, 'rgba(255, 226, 160, 0)');
    dgL.addColorStop(1, 'rgba(255, 226, 160, 0.72)');
    const dgR = octx.createLinearGradient(cx + starGap, cy, cx + divW, cy);
    dgR.addColorStop(0, 'rgba(255, 226, 160, 0.72)');
    dgR.addColorStop(1, 'rgba(255, 226, 160, 0)');
    octx.shadowBlur = 0;
    octx.lineWidth = 1.2;
    octx.strokeStyle = dgL;
    octx.beginPath(); octx.moveTo(cx - divW, cy); octx.lineTo(cx - starGap, cy); octx.stroke();
    octx.strokeStyle = dgR;
    octx.beginPath(); octx.moveTo(cx + starGap, cy); octx.lineTo(cx + divW, cy); octx.stroke();

    // 中央鎏金星芒
    const sr = 7.5;
    octx.fillStyle = '#ffe5a3';
    octx.shadowColor = 'rgba(255, 212, 120, 0.7)';
    octx.shadowBlur = 10;
    octx.beginPath();
    octx.moveTo(cx, cy - sr);
    octx.quadraticCurveTo(cx, cy, cx + sr, cy);
    octx.quadraticCurveTo(cx, cy, cx, cy + sr);
    octx.quadraticCurveTo(cx, cy, cx - sr, cy);
    octx.quadraticCurveTo(cx, cy, cx, cy - sr);
    octx.closePath();
    octx.fill();

    // 极简细宋体中文短句（去蓝霓虹，电影字幕质感）
    if (cnCount > 0) {
      cy += gapDivCn;
      octx.font = `300 ${cnSize}px ${cnFont}`;
      if ('letterSpacing' in octx) octx.letterSpacing = '7px';
      octx.fillStyle = 'rgba(244, 247, 253, 0.93)';
      octx.shadowColor = 'rgba(2, 6, 18, 0.65)';
      octx.shadowBlur = 12;
      g.cnLines.forEach((line, idx) => {
        octx.fillText(line, cx, cy + idx * lineGap);
      });
      cy += (cnCount - 1) * lineGap;
    }

    // 英文细字高奢落款
    if (g.sign) {
      cy += gapCnSign;
      const isAscii = /^[\x20-\x7E·—\-\s]+$/.test(g.sign);
      octx.font = `400 ${isAscii ? signSize : signSize + 4}px ${isAscii ? enSerifFont : cnFont}`;
      if ('letterSpacing' in octx) octx.letterSpacing = isAscii ? '7px' : '5px';
      octx.fillStyle = 'rgba(255, 226, 168, 0.76)';
      octx.shadowColor = 'rgba(2, 6, 18, 0.5)';
      octx.shadowBlur = 8;
      octx.fillText(g.sign, cx, cy);
    }
    if ('letterSpacing' in octx) octx.letterSpacing = '0px';
    octx.restore();

    const fileName = `Merry-Christmas${g.to ? '-' + g.to : ''}.png`;
    lastPostcardName = fileName;
    const isMobileOrInApp = /MicroMessenger|QQ\/|Weibo|AlipayClient|iPhone|iPad|Android/i.test(navigator.userAgent);

    const triggerDirectDownload = (dataUrl) => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    const dataUrl = out.toDataURL('image/png');
    lastPostcardDataUrl = dataUrl;

    if (isMobileOrInApp && postcardModal && postcardImg) {
      // 微信 / 手机端展示高清预览图，支持直接长按保存到相册
      postcardImg.src = dataUrl;
      openPanel(postcardModal);
      showToast('明信片已生成 · 长按图片即可保存到相册');
    } else {
      out.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          triggerDirectDownload(url);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        } else {
          triggerDirectDownload(dataUrl);
        }
        showToast('高清圣诞明信片已保存');
      }, 'image/png');
    }
  });

  postcardClose?.addEventListener('click', closeAllPanels);
  postcardDone?.addEventListener('click', closeAllPanels);
  postcardDownload?.addEventListener('click', () => {
    if (!lastPostcardDataUrl) return;
    const a = document.createElement('a');
    a.href = lastPostcardDataUrl;
    a.download = lastPostcardName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('已尝试下载原图；若微信拦截请直接长按上方图片保存');
  });

  // ESC 关闭所有面板与浮层
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllPanels();
      closeThemePopover();
    }
  });

  window.ChristmasUI = { showToast, openPanel, closeAllPanels };
})();
