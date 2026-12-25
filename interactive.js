/* ===========================================================
 *  圣诞夜互动层（Canvas 2D）：
 *  - 圣诞老人驾双驯鹿雪橇飞过极光夜空，随机投下降落伞礼盒
 *  - 偶发流星 + 轻点高空划出许愿流星 + 轻点低空绽放星火
 *  - 鼠标/触控精致星尘拖尾 + 开场全屏星光扩散涟漪 + 雪球风暴
 *  - 挂在 3D 旋转圣诞树上的专属许愿星 + 缓缓升空的星愿天灯
 *  - 12 枚冬日好运签收集（localStorage 持久化 + 图鉴联动）
 * =========================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('fx');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const santaBtn = document.getElementById('santaBtn');
  const giftBadge = document.getElementById('giftBadge');
  const giftModal = document.getElementById('giftModal');
  const giftTag = document.getElementById('giftTag');
  const giftIcon = document.getElementById('giftIcon');
  const giftTitle = document.getElementById('giftTitle');
  const giftMsg = document.getElementById('giftMsg');
  const giftLucky = document.getElementById('giftLucky');
  const giftClose = document.getElementById('giftClose');
  const wishTooltip = document.getElementById('wishTooltip');
  const wishTipText = document.getElementById('wishTipText');
  const wishTipAuthor = document.getElementById('wishTipAuthor');

  // ---------------- 12 枚冬日短签（克制诗意风，统一鎏金 SVG 图标） ----------------
  const WISHES = [
    { id: 0,  tag: 'NO.01 · 星光', icon: 'starLetter', title: '冬夜来信', msg: '松针落满星光的时候，恰巧有一封不急不缓的问候替我抵达。', lucky: 'WINTER NOTE · 静候佳音' },
    { id: 1,  tag: 'NO.02 · 暖灯', icon: 'candle',     title: '长夜微明', msg: '风雪把街道吹得很安静，愿你推开门时，总有一盏暖灯正亮着。', lucky: 'WINTER NOTE · 归途有暖' },
    { id: 2,  tag: 'NO.03 · 初雪', icon: 'snowflake',  title: '雪落无声', msg: '这一年的奔波与喧闹，就交给今夜一场干净的大雪轻轻盖住吧。', lucky: 'WINTER NOTE · 轻装入冬' },
    { id: 3,  tag: 'NO.04 · 驯鹿', icon: 'reindeer',   title: '林间雪迹', msg: '麋鹿踏过结冰的湖面，把来年的好消息悄悄留在了你的门廊。', lucky: 'WINTER NOTE · 惊喜在途' },
    { id: 4,  tag: 'NO.05 · 礼盒', icon: 'ribbonGift', title: '未拆之约', msg: '不必追问答案，那些没说出口的小心愿，正在静悄悄地靠近。', lucky: 'WINTER NOTE · 如期而至' },
    { id: 5,  tag: 'NO.06 · 热饮', icon: 'cocoa',      title: '肉桂微甜', msg: '今晚适合一杯冒热气的可可，什么都不用想，只管安稳睡个好觉。', lucky: 'WINTER NOTE · 松弛自在' },
    { id: 6,  tag: 'NO.07 · 铃音', icon: 'jingleBell', title: '风过铜铃', msg: '听见远处清脆的铃声了吗？那是十二月替你拨亮的好运气。', lucky: 'WINTER NOTE · 顺遂清欢' },
    { id: 7,  tag: 'NO.08 · 偏爱', icon: 'stocking',   title: '冬日藏珍', msg: '把最喜欢的日子折起来放进口袋，余下的冬天只装得下喜欢的事。', lucky: 'WINTER NOTE · 自在欢喜' },
    { id: 8,  tag: 'NO.09 · 雪松', icon: 'pineTree',   title: '长青如故', msg: '四季各自更迭，唯有雪地里的青松，在最冷的夜里依然站得笔直。', lucky: 'WINTER NOTE · 从容坚定' },
    { id: 9,  tag: 'NO.10 · 极光', icon: 'sparkles',   title: '北纬星河', msg: '慢慢走也很好，转过街角的时候，抬头就会撞见整片极光。', lucky: 'WINTER NOTE · 偶遇浪漫' },
    { id: 10, tag: 'NO.11 · 天灯', icon: 'lantern',    title: '浮光掠影', msg: '寒冷只是冬天的背景色，真正让人记住的，是并肩散步时的温度。', lucky: 'WINTER NOTE · 余冬安暖' },
    { id: 11, tag: 'NO.12 · 新月', icon: 'crescent',   title: '岁末序章', msg: '旧年的篇章翻过最后一页，明天清晨的霜花，会是崭新的开始。', lucky: 'WINTER NOTE · 来日方长' },
  ];

  // 高定低饱和奢华礼匣色板（午夜黑金 / 象牙香槟 / 勃艮第酒红金 / 深雪松祖母绿金）
  const BOX_PALETTES = [
    { body: '#141c2f', dark: '#080c18', lid: '#1c2640', ribbon: '#f3d58c', edge: 'rgba(248, 224, 166, 0.55)', glow: 'rgba(246, 208, 128, 0.42)' },
    { body: '#dfd3bc', dark: '#b3a182', lid: '#ede4d2', ribbon: '#b88332', edge: 'rgba(255, 248, 230, 0.65)', glow: 'rgba(255, 226, 168, 0.45)' },
    { body: '#5c1826', dark: '#350a14', lid: '#701f30', ribbon: '#f5da98', edge: 'rgba(250, 224, 168, 0.52)', glow: 'rgba(235, 164, 140, 0.40)' },
    { body: '#123e34', dark: '#07221c', lid: '#194e42', ribbon: '#f3d58c', edge: 'rgba(244, 224, 174, 0.50)', glow: 'rgba(135, 220, 188, 0.36)' },
  ];

  const COLLECT_KEY = 'xmas_collected_v1';
  const WISHES_KEY = 'xmas_tree_wishes_v1';

  // 已收集的好运签 ID 集合
  const collected = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(COLLECT_KEY) || '[]');
    if (Array.isArray(saved)) saved.forEach((id) => { if (id >= 0 && id < WISHES.length) collected.add(id); });
  } catch (e) {}

  function saveCollected() {
    try { localStorage.setItem(COLLECT_KEY, JSON.stringify([...collected])); } catch (e) {}
  }

  function updateBadge() {
    if (collected.size > 0) {
      giftBadge.textContent = String(collected.size);
      giftBadge.classList.add('show');
    } else {
      giftBadge.classList.remove('show');
    }
    window.dispatchEvent(new CustomEvent('fx:collection', { detail: { collected: [...collected] } }));
  }

  // 洗牌队列：优先抽取尚未解锁的签，提升收集体验
  let wishDeck = [];
  function nextWish() {
    if (!wishDeck.length) {
      const locked = WISHES.filter((w) => !collected.has(w.id));
      const pool = locked.length ? locked.slice() : WISHES.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      wishDeck = pool;
    }
    return wishDeck.pop();
  }

  // ---------------- 树上许愿星（持久化） ----------------
  const treeWishes = [];
  try {
    const sw = JSON.parse(localStorage.getItem(WISHES_KEY) || '[]');
    if (Array.isArray(sw)) {
      sw.slice(-16).forEach((w) => {
        if (w && w.text) treeWishes.push(w);
      });
    }
  } catch (e) {}

  function saveTreeWishes() {
    try { localStorage.setItem(WISHES_KEY, JSON.stringify(treeWishes.slice(-16))); } catch (e) {}
  }

  // ---------------- 画布尺寸 ----------------
  let W = 0, H = 0;
  function resize() {
    W = innerWidth;
    H = innerHeight;
    canvas.width = W;
    canvas.height = H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  // ---------------- 状态变量 ----------------
  let started = false;
  let santa = null;
  let nextSantaAt = Infinity;
  let nextMeteorAt = Infinity;
  let hasOpenedAny = collected.size > 0;
  let modalOpen = false;
  let externalModalOpen = false;
  let activeWishTip = null;
  let activeWishTipTimer = 0;

  const gifts = [];
  const sparks = [];
  const ripples = [];
  const shootingStars = [];
  const wishComets = [];
  const lanterns = [];

  const rand = (a, b) => a + Math.random() * (b - a);
  const anyModalOpen = () => modalOpen || externalModalOpen;

  // 预烘焙柔光贴图，避免每帧循环中反复 createRadialGradient 产生 GC 与绘制开销
  const goldGlowSprite = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const gctx = c.getContext('2d');
    const g = gctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
    g.addColorStop(0.42, 'rgba(255, 210, 120, 0.42)');
    g.addColorStop(1, 'rgba(255, 210, 120, 0)');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 64, 64);
    return c;
  })();

  // ---------------- 粒子与光波工具 ----------------
  function spawnBurst(x, y, count = 42, big = true) {
    const cols = ['#ffe596', '#ffffff', '#8fd3ff', '#ff8aa0', '#7dffcc', '#d4a3ff'];
    for (let i = 0; i < count; i++) {
      if (sparks.length > 200) break;
      const ang = (Math.PI * 2 * i) / count + rand(-0.2, 0.2);
      const spd = big ? rand(55, 240) : rand(30, 110);
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (big ? rand(25, 95) : rand(10, 35)),
        g: big ? 175 : 70,
        drag: 0.965,
        size: big ? rand(2.2, 5.2) : rand(1.6, 3.4),
        life: 0,
        maxLife: big ? rand(0.75, 1.45) : rand(0.5, 0.9),
        color: cols[(Math.random() * cols.length) | 0],
        star: Math.random() < (big ? 0.45 : 0.3),
      });
    }
    ripples.push({ x, y, r: 6, maxR: big ? 98 : 48, life: 0, maxLife: big ? 0.68 : 0.48, color: big ? '#ffe29a' : '#b8dcff' });
  }

  function spawnIntroWave(x, y) {
    const maxR = Math.hypot(W, H) * 0.55;
    ripples.push({ x, y, r: 10, maxR: maxR * 0.52, life: 0, maxLife: 1.05, color: '#ffe5a3', lw: 2.4 });
    ripples.push({ x, y, r: 4, maxR: maxR * 0.34, life: -0.1, maxLife: 0.95, color: '#9cd4ff', lw: 1.5 });
    spawnBurst(x, y, 30, true);
  }

  function spawnTrail(x, y, dir) {
    if (sparks.length > 200) return;
    const col = Math.random() < 0.72 ? '#ffe394' : (Math.random() < 0.5 ? '#b3e0ff' : '#ffffff');
    sparks.push({
      x: x + rand(-4, 4),
      y: y + rand(-4, 4),
      vx: -dir * rand(15, 50) + rand(-10, 10),
      vy: rand(-12, 22),
      g: 18,
      drag: 0.97,
      size: rand(1.4, 3.6),
      life: 0,
      maxLife: rand(0.65, 1.35),
      color: col,
      star: Math.random() < 0.25,
    });
  }

  // 鼠标/触控轻盈星尘拖尾（节流控量，保证 60fps 丝滑）
  let lastCursorX = -999, lastCursorY = -999, lastCursorT = 0;
  function spawnCursorDust(x, y) {
    if (!started || anyModalOpen() || sparks.length > 150) return;
    const now = performance.now();
    if (now - lastCursorT < 42) return;
    const dist = Math.hypot(x - lastCursorX, y - lastCursorY);
    if (dist < 18) return;
    lastCursorX = x;
    lastCursorY = y;
    lastCursorT = now;

    sparks.push({
      x: x + rand(-2, 2),
      y: y + rand(-2, 2),
      vx: rand(-10, 10),
      vy: rand(-14, 8),
      g: 20,
      drag: 0.93,
      size: rand(1.1, 2.2),
      life: 0,
      maxLife: rand(0.28, 0.52),
      color: Math.random() < 0.65 ? '#ffe7aa' : '#cbe6ff',
      star: false,
    });
  }

  // ---------------- 流星系统 ----------------
  function spawnShootingStar(sx, sy, manual = false) {
    const dir = sx !== undefined ? (sx < W * 0.5 ? 1 : -1) : (Math.random() < 0.6 ? 1 : -1);
    const x = sx !== undefined ? sx : (dir > 0 ? rand(W * 0.08, W * 0.55) : rand(W * 0.45, W * 0.92));
    const y = sy !== undefined ? sy : rand(H * 0.06, H * 0.28);
    const angle = dir > 0 ? rand(0.24, 0.52) : (Math.PI - rand(0.24, 0.52));
    const speed = manual ? rand(560, 740) : rand(460, 680);
    shootingStars.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: manual ? rand(130, 185) : rand(105, 165),
      life: 0,
      maxLife: manual ? rand(0.75, 1.05) : rand(0.65, 0.95),
      color: Math.random() < 0.55 ? '#fff3cc' : '#cce8ff',
    });
    if (manual) {
      ripples.push({ x, y, r: 4, maxR: 42, life: 0, maxLife: 0.45, color: '#ffe5a3' });
      try { MusicBox.playShootingStar(); } catch (e) {}
    }
  }

  // ---------------- 许愿上树 / 放飞星愿天灯 ----------------
  function launchWish(text, author, mode = 'tree') {
    const cleanText = (text || '').trim();
    if (!cleanText) return;
    const cleanAuthor = (author || '').trim() || '冬夜许愿人';

    try { MusicBox.playWishLaunch(); } catch (e) {}

    if (mode === 'lantern') {
      lanterns.push({
        x: W * rand(0.32, 0.68),
        y: H + 30,
        vy: rand(34, 48),
        phase: rand(0, Math.PI * 2),
        scale: rand(0.92, 1.08),
        text: cleanText,
        author: cleanAuthor,
        life: 0,
      });
      spawnBurst(W * 0.5, H - 60, 26, false);
      return;
    }

    // 树上许愿星：先从底部划出一道金色彗星飞向树冠
    const h = rand(0.18, 0.80);
    const angle = rand(0, Math.PI * 2);
    const target = window.ChristmasApp ? window.ChristmasApp.projectTreePoint(h, angle, 1.05) : { x: W * 0.35, y: H * 0.42 };
    const startX = W * 0.5;
    const startY = H - 50;
    const ctrlX = (startX + target.x) * 0.5 + rand(-140, 140);
    const ctrlY = Math.min(startY, target.y) - rand(80, 160);

    wishComets.push({
      startX, startY, ctrlX, ctrlY,
      h, angle,
      t: 0, dur: 1.08,
      wish: {
        id: Date.now() + Math.random(),
        text: cleanText,
        author: cleanAuthor,
        h,
        angle,
        phase: rand(0, Math.PI * 2),
      },
    });
  }

  function showWishTooltip(wish, sx, sy) {
    activeWishTip = wish;
    activeWishTipTimer = 6.0;
    wishTipText.textContent = `“${wish.text}”`;
    wishTipAuthor.textContent = `—— ${wish.author}`;
    wishTooltip.style.left = `${Math.max(130, Math.min(W - 130, sx))}px`;
    wishTooltip.style.top = `${Math.max(96, sy)}px`;
    wishTooltip.classList.add('open');
    wishTooltip.setAttribute('aria-hidden', 'false');
  }

  function hideWishTooltip() {
    activeWishTip = null;
    wishTooltip.classList.remove('open');
    wishTooltip.setAttribute('aria-hidden', 'true');
  }

  // ---------------- 圣诞老人雪橇 ----------------
  function spawnSanta(forceDrop = false) {
    if (santa) {
      dropGiftFromSanta();
      spawnBurst(santa.x, santa.y, 18, false);
      try { MusicBox.playSleighBells(); } catch (e) {}
      return;
    }
    const dir = Math.random() < 0.55 ? 1 : -1;
    const isPortrait = W < H * 0.9;
    const baseY = H * (isPortrait ? rand(0.11, 0.19) : rand(0.12, 0.22));
    const speed = Math.max(105, W * (isPortrait ? 0.2 : 0.11));
    const startX = dir > 0 ? -150 : W + 150;
    const endX = dir > 0 ? W + 160 : -160;

    const willDrop = forceDrop || Math.random() < 0.85;
    const dropXs = [];
    if (willDrop) {
      const count = (!forceDrop && Math.random() < 0.35 && gifts.length <= 2) ? 2 : 1;
      for (let i = 0; i < count; i++) {
        // 横屏落在圣诞树周围（避开右侧诗句区域），竖屏均衡分布
        const frac = isPortrait
          ? (count === 1 ? rand(0.22, 0.78) : (i === 0 ? rand(0.20, 0.44) : rand(0.56, 0.80)))
          : (count === 1 ? rand(0.15, 0.47) : (i === 0 ? rand(0.14, 0.30) : rand(0.35, 0.48)));
        dropXs.push(W * frac);
      }
      dropXs.sort((a, b) => (dir > 0 ? a - b : b - a));
    }

    santa = {
      x: startX, y: baseY, baseY, endX, dir, speed, phase: 0,
      arcAmp: H * rand(0.035, 0.06),
      scale: isPortrait ? 0.76 : Math.min(1.05, Math.max(0.82, W / 1450)),
      dropXs, trailTimer: 0,
    };

    try { MusicBox.playSleighBells(); } catch (e) {}
  }

  function dropGiftFromSanta() {
    if (!santa) return;
    if (gifts.length >= 4) gifts.shift();

    const isPortrait = W < H * 0.9;
    const pal = BOX_PALETTES[(Math.random() * BOX_PALETTES.length) | 0];
    const landY = isPortrait ? H * rand(0.49, 0.58) : H * rand(0.73, 0.86);
    gifts.push({
      x: santa.x - santa.dir * 26 * santa.scale,
      y: santa.y + 14 * santa.scale,
      vx: santa.dir * rand(18, 42),
      vy: rand(35, 55),
      landY,
      state: 'falling',
      swayPhase: rand(0, Math.PI * 2),
      swayAmp: rand(0.18, 0.28),
      bounce: 0,
      age: 0,
      maxIdle: 36,
      size: isPortrait ? 26 : 30,
      pal,
      scalePop: 0.2,
    });
    spawnBurst(santa.x - santa.dir * 24 * santa.scale, santa.y + 12 * santa.scale, 14, false);
  }

  // ---------------- 绘制香槟金线稿星辰雪橇（高奢暗夜剪影 + 纤细鎏金勾边） ----------------
  function drawSanta(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    const tilt = Math.cos(s.phase * 0.7) * 0.04;
    ctx.rotate(tilt * s.dir);
    ctx.scale(s.dir * s.scale, s.scale);

    // 复用预烘焙柔光贴图作极淡星晕托底（零渐变分配）
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.drawImage(goldGlowSprite, -110, -42, 240, 84);
    ctx.restore();

    const legSwing = Math.sin(s.phase * 7.2);
    const legSwing2 = Math.sin(s.phase * 7.2 + 1.45);

    // 1) 纤细流动的香槟金缰绳
    ctx.strokeStyle = 'rgba(246, 220, 155, 0.68)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-16, 2);
    ctx.quadraticCurveTo(18, 10, 50, -1);
    ctx.quadraticCurveTo(72, 4, 94, -5);
    ctx.stroke();

    // 2) 鎏金线稿驯鹿剪影（修长优雅体态 + 繁复纤细金角）
    const drawReindeer = (ox, oy, swing, isRudolph) => {
      ctx.save();
      ctx.translate(ox, oy + swing * 2.0);

      // 深午夜剪影 + 香槟金细描边
      ctx.fillStyle = 'rgba(9, 15, 32, 0.92)';
      ctx.strokeStyle = '#f5d992';
      ctx.lineWidth = 1.15;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // 修长躯干
      ctx.beginPath();
      ctx.ellipse(0, 0, 13.5, 4.6, -0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 昂扬颈部与精致鹿首
      ctx.beginPath();
      ctx.moveTo(8, -1.8);
      ctx.quadraticCurveTo(13, -6, 15.5, -10.5);
      ctx.lineTo(22.5, -9.2);
      ctx.lineTo(21.5, -6.2);
      ctx.quadraticCurveTo(16, -4.5, 13, 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 轻盈尾羽
      ctx.beginPath();
      ctx.moveTo(-13, -1);
      ctx.quadraticCurveTo(-17, -4, -15.5, 0.5);
      ctx.stroke();

      // 优雅跃动四肢
      ctx.strokeStyle = '#f3d486';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(8, 2.8); ctx.lineTo(14.5 + swing * 4.2, 11.5 - swing * 2.2);
      ctx.moveTo(6, 2.8); ctx.lineTo(9.5 - swing * 3.0, 12.5 + swing * 2.0);
      ctx.moveTo(-8, 2.8); ctx.lineTo(-15.5 - swing * 4.2, 11.5 + swing * 2.2);
      ctx.moveTo(-6, 2.8); ctx.lineTo(-10.5 + swing * 3.0, 12.5 - swing * 2.0);
      ctx.stroke();

      // 纤细高定枝状金角
      ctx.strokeStyle = '#fff0c8';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(15.5, -10.5); ctx.quadraticCurveTo(14, -15.5, 12, -19.5);
      ctx.moveTo(14.5, -14.2); ctx.lineTo(18.5, -17.5);
      ctx.moveTo(13.5, -16.8); ctx.lineTo(9.5, -19.2);
      ctx.moveTo(16.2, -11.8); ctx.lineTo(19, -14.5);
      ctx.stroke();

      // 领头鹿克制的暖宝石星芒（替换卡通红圆球）
      if (isRudolph) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255, 132, 138, 0.45)';
        ctx.beginPath(); ctx.arc(23, -8.2, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe2d8';
        drawStarShape(23, -8.2, 3.6);
        ctx.restore();
      }
      ctx.restore();
    };

    drawReindeer(44, 1, legSwing2, false);
    drawReindeer(86, -4, legSwing, true);

    // 3) 鎏金巴洛克线稿雪橇与剪影驾驭者
    ctx.save();
    ctx.translate(-34, 4);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 背后精巧礼匣堆剪影（暗夜底 + 香槟金细边）
    ctx.fillStyle = 'rgba(11, 18, 36, 0.94)';
    ctx.strokeStyle = '#eecf84';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.rect(-21, -12, 11, 12);
    ctx.rect(-13, -15, 8, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15.5, -12); ctx.lineTo(-15.5, 0);
    ctx.moveTo(-21, -6.5); ctx.lineTo(-10, -6.5);
    ctx.stroke();

    // 优雅大衣剪影人物（午夜深蓝 + 香槟金领边与执缰姿态）
    ctx.fillStyle = 'rgba(10, 16, 34, 0.96)';
    ctx.strokeStyle = '#f6dc9b';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.quadraticCurveTo(-9, -11, -1, -13);
    ctx.quadraticCurveTo(6, -11, 6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 头部与尖顶冬帽鎏金剪影
    ctx.beginPath();
    ctx.arc(0, -16.5, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -18.5);
    ctx.quadraticCurveTo(-8, -25.5, -13, -21.5);
    ctx.quadraticCurveTo(-5, -21, 3.8, -19.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2cc';
    ctx.beginPath(); ctx.arc(-13.2, -21.4, 1.5, 0, Math.PI * 2); ctx.fill();

    // 执缰手臂线条
    ctx.strokeStyle = '#f6dc9b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(3, -10);
    ctx.quadraticCurveTo(10, -7, 17, -2);
    ctx.stroke();

    // 巴洛克古典雪橇车体（深午夜漆面 + 双层鎏金雕花边）
    ctx.fillStyle = 'rgba(9, 15, 30, 0.96)';
    ctx.strokeStyle = '#f7df9e';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.quadraticCurveTo(-24, 9, -10, 9);
    ctx.lineTo(14, 9);
    ctx.quadraticCurveTo(23, 8, 23, -3);
    ctx.quadraticCurveTo(15, 2, 6, 1);
    ctx.lineTo(-14, 1);
    ctx.quadraticCurveTo(-20, 0, -26, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 车体鎏金卷草装饰线
    ctx.strokeStyle = 'rgba(255, 234, 176, 0.55)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-17, 5);
    ctx.quadraticCurveTo(-4, 2.5, 11, 5);
    ctx.stroke();

    // 卷曲香槟金滑橇底架
    ctx.strokeStyle = '#fae3a6';
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(-25, 15);
    ctx.lineTo(18, 15);
    ctx.quadraticCurveTo(28, 15, 29, 5.5);
    ctx.quadraticCurveTo(29, 1.5, 24.5, 2.8);
    ctx.moveTo(-14, 9); ctx.lineTo(-14, 15);
    ctx.moveTo(8, 9); ctx.lineTo(8, 15);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // ---------------- 绘制高定烫金礼匣 + 几何星线光伞 ----------------
  function drawGift(g, now) {
    let alpha = 1;
    if (g.state === 'landed' && g.age > g.maxIdle - 4) {
      alpha = Math.max(0, (g.maxIdle - g.age) / 4);
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    const bob = g.state === 'landed' ? Math.sin(now * 2.4 + g.swayPhase) * 2.0 : 0;
    const rot = g.state === 'falling'
      ? Math.sin(g.swayPhase) * (g.swayAmp * 0.82)
      : Math.sin(now * 1.9 + g.swayPhase) * 0.03;

    ctx.translate(g.x, g.y + bob);

    if (g.state === 'landed') {
      const pulse = 0.5 + 0.5 * Math.sin(now * 3.0 + g.swayPhase);
      const rad = g.size * (1.28 + pulse * 0.18);
      ctx.save();
      ctx.globalAlpha = alpha * 0.58;
      ctx.drawImage(goldGlowSprite, -rad, g.size * 0.52 - rad * 0.36, rad * 2, rad * 0.72);
      ctx.restore();

      const ringT = (now * 0.58 + g.swayPhase) % 1;
      ctx.strokeStyle = `rgba(248, 224, 164, ${(1 - ringT) * 0.45})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(0, g.size * 0.52, g.size * (0.52 + ringT * 1.15), g.size * (0.18 + ringT * 0.34), 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.save();
      ctx.globalAlpha = alpha * 0.46;
      ctx.drawImage(goldGlowSprite, -g.size * 1.15, -g.size * 1.15, g.size * 2.3, g.size * 2.3);
      ctx.restore();
    }

    ctx.rotate(rot);
    ctx.scale(g.scalePop, g.scalePop);
    const s = g.size, hs = s * 0.5;

    // 飘落时的几何星线光伞（半透明香槟金丝穹顶 + 顶点四芒星）
    if (g.state === 'falling') {
      ctx.strokeStyle = 'rgba(248, 226, 170, 0.52)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-hs * 0.65, -hs); ctx.lineTo(-s * 0.72, -s * 1.15);
      ctx.moveTo(hs * 0.65, -hs); ctx.lineTo(s * 0.72, -s * 1.15);
      ctx.moveTo(-hs * 0.2, -hs); ctx.lineTo(-s * 0.28, -s * 1.22);
      ctx.moveTo(hs * 0.2, -hs); ctx.lineTo(s * 0.28, -s * 1.22);
      ctx.stroke();

      ctx.fillStyle = 'rgba(246, 220, 162, 0.16)';
      ctx.strokeStyle = 'rgba(250, 232, 182, 0.78)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, -s * 1.14, s * 0.72, Math.PI, 0);
      ctx.quadraticCurveTo(0, -s * 1.32, -s * 0.72, -s * 1.14);
      ctx.fill();
      ctx.stroke();

      // 伞骨弧线与顶部微星
      ctx.strokeStyle = 'rgba(255, 238, 194, 0.36)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.86); ctx.quadraticCurveTo(-s * 0.32, -s * 1.5, -s * 0.28, -s * 1.22);
      ctx.moveTo(0, -s * 1.86); ctx.quadraticCurveTo(s * 0.32, -s * 1.5, s * 0.28, -s * 1.22);
      ctx.stroke();

      ctx.fillStyle = '#fff4d4';
      drawStarShape(0, -s * 1.9, 3.4);
    }

    const r = 3;
    const rr = (x, y, w, h) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    // 哑光高定盒身
    const bg = ctx.createLinearGradient(-hs, -hs, hs, hs);
    bg.addColorStop(0, g.pal.body);
    bg.addColorStop(1, g.pal.dark);
    ctx.fillStyle = bg;
    rr(-hs, -hs + 3, s, s - 3);
    ctx.fill();
    ctx.strokeStyle = g.pal.edge;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // 盒盖
    ctx.fillStyle = g.pal.lid;
    rr(-hs - 1.5, -hs, s + 3, s * 0.28);
    ctx.fill();
    ctx.strokeStyle = g.pal.edge;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // 纤细烫金丝带（收敛宽度显精致）
    ctx.fillStyle = g.pal.ribbon;
    ctx.fillRect(-1.8, -hs, 3.6, s);
    ctx.fillRect(-hs, 0, s, 3.2);

    // 纤细丝带结 + 中心星点
    ctx.strokeStyle = g.pal.ribbon;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(-5.2, -hs - 3.2, 5.2, 2.6, -0.32, 0, Math.PI * 2);
    ctx.ellipse(5.2, -hs - 3.2, 5.2, 2.6, 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff8e2';
    ctx.beginPath(); ctx.arc(0, -hs - 1.8, 1.9, 0, Math.PI * 2); ctx.fill();

    ctx.restore();

    if (g.state === 'landed' && !hasOpenedAny) {
      ctx.save();
      ctx.globalAlpha = alpha * (0.62 + 0.32 * Math.sin(now * 3.0));
      ctx.font = '11.5px "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f6dc9b';
      ctx.fillText('✦ 轻触启封礼匣 ✦', g.x, g.y + bob - g.size * 0.96);
      ctx.restore();
    }
  }

  // ---------------- 绘制星愿天灯 ----------------
  function drawLantern(l, now) {
    const fade = l.y < H * 0.14 ? Math.max(0, l.y / (H * 0.14)) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(l.x, l.y);
    const sway = Math.sin(now * 1.9 + l.phase) * 0.08;
    ctx.rotate(sway);
    ctx.scale(l.scale, l.scale);

    // 外光晕
    const halo = ctx.createRadialGradient(0, -2, 4, 0, -2, 42);
    halo.addColorStop(0, 'rgba(255, 206, 110, 0.55)');
    halo.addColorStop(0.5, 'rgba(255, 160, 75, 0.18)');
    halo.addColorStop(1, 'rgba(255, 160, 75, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -2, 42, 0, Math.PI * 2); ctx.fill();

    // 灯笼主体
    const lg = ctx.createRadialGradient(0, 6, 2, 0, -4, 22);
    lg.addColorStop(0, '#fff9df');
    lg.addColorStop(0.45, '#ffcf72');
    lg.addColorStop(1, '#d46b32');
    ctx.fillStyle = lg;
    ctx.strokeStyle = 'rgba(255, 238, 190, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.quadraticCurveTo(-16, -4, -10, -16);
    ctx.quadraticCurveTo(0, -21, 10, -16);
    ctx.quadraticCurveTo(16, -4, 10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 底部暖光芯
    ctx.fillStyle = '#fffdf0';
    ctx.beginPath(); ctx.ellipse(0, 11, 5.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

    // 灯笼下方微光愿望文字
    ctx.font = '11px "Noto Serif SC", "STKaiti", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 240, 200, 0.88)';
    const label = l.text.length > 14 ? l.text.slice(0, 14) + '…' : l.text;
    ctx.fillText(label, 0, 28);

    ctx.restore();
  }

  // ---------------- 绘制星尘形状 ----------------
  function drawStarShape(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  // ---------------- 打开礼物 / 好运签卡片 ----------------
  function showWishCard(w, delayMs = 0) {
    giftTag.textContent = w.tag;
    giftIcon.innerHTML = window.Icons ? window.Icons.get(w.icon) : '';
    giftTitle.textContent = w.title;
    giftMsg.textContent = w.msg;
    giftLucky.textContent = w.lucky;

    const openNow = () => {
      modalOpen = true;
      giftModal.classList.add('open');
      giftModal.setAttribute('aria-hidden', 'false');
    };
    if (delayMs > 0) setTimeout(openNow, delayMs);
    else openNow();
  }

  function openGift(index) {
    const g = gifts[index];
    if (!g) return;
    gifts.splice(index, 1);

    hasOpenedAny = true;
    const w = nextWish();
    const isNew = !collected.has(w.id);
    collected.add(w.id);
    saveCollected();
    updateBadge();

    spawnBurst(g.x, g.y, 48, true);
    try { MusicBox.playGiftOpen(); } catch (e) {}
    showWishCard(w, 170);

    if (isNew && window.ChristmasUI && window.ChristmasUI.showToast) {
      setTimeout(() => {
        window.ChristmasUI.showToast(`解锁新好运签「${w.title}」（${collected.size}/${WISHES.length}）`);
      }, 450);
    }
  }

  function closeModal() {
    modalOpen = false;
    giftModal.classList.remove('open');
    giftModal.setAttribute('aria-hidden', 'true');
  }

  giftClose.addEventListener('click', (e) => { e.stopPropagation(); closeModal(); });
  giftModal.addEventListener('click', (e) => { if (e.target === giftModal) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && modalOpen) closeModal(); });

  // ---------------- 碰撞检测（礼物 / 圣诞老人 / 树上许愿星 / 天灯） ----------------
  function findHitGift(x, y) {
    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i];
      if (Math.hypot(x - g.x, y - g.y) <= g.size * 1.45) return i;
    }
    return -1;
  }

  function hitSanta(x, y) {
    if (!santa) return false;
    return Math.abs(x - santa.x) <= 95 * santa.scale && Math.abs(y - santa.y) <= 38 * santa.scale;
  }

  function findHitWishStar(x, y) {
    if (!window.ChristmasApp || !started) return null;
    let best = null, bestDist = 24;
    for (let i = 0; i < treeWishes.length; i++) {
      const w = treeWishes[i];
      const p = window.ChristmasApp.projectTreePoint(w.h, w.angle, 1.05);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = { wish: w, x: p.x, y: p.y };
      }
    }
    return best;
  }

  window.__fxHitTest = (x, y) => anyModalOpen() || findHitGift(x, y) >= 0 || hitSanta(x, y) || !!findHitWishStar(x, y);

  // ---------------- 指针互动 ----------------
  let downX = 0, downY = 0, downOnScene = false;
  addEventListener('pointerdown', (e) => {
    if (!started || anyModalOpen()) return;
    if (e.target.closest('.dock-wrap') || e.target.closest('.modal-backdrop') || e.target.closest('#intro')) return;

    downX = e.clientX;
    downY = e.clientY;
    downOnScene = true;

    const gi = findHitGift(e.clientX, e.clientY);
    if (gi >= 0) {
      downOnScene = false;
      hideWishTooltip();
      openGift(gi);
      return;
    }
    if (hitSanta(e.clientX, e.clientY)) {
      downOnScene = false;
      dropGiftFromSanta();
      spawnBurst(santa.x, santa.y, 24, false);
      try { MusicBox.playSleighBells(); } catch (e2) {}
      return;
    }
    const ws = findHitWishStar(e.clientX, e.clientY);
    if (ws) {
      downOnScene = false;
      showWishTooltip(ws.wish, ws.x, ws.y);
      spawnBurst(ws.x, ws.y, 16, false);
      try { MusicBox.playSparkle(); } catch (e2) {}
      return;
    }
    hideWishTooltip();
  });

  addEventListener('pointerup', (e) => {
    if (!downOnScene || !started || anyModalOpen()) return;
    downOnScene = false;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist < 7) {
      const horizonY = window.ChristmasApp ? window.ChristmasApp.getHorizonY() : H * 0.68;
      if (e.clientY < horizonY * 0.62) {
        // 轻点高空划出一道许愿流星
        spawnShootingStar(e.clientX, e.clientY, true);
      } else {
        // 轻点低空或冰面绽放星火
        spawnBurst(e.clientX, e.clientY, 18, false);
        try { MusicBox.playSparkle(); } catch (e2) {}
      }
    }
  });

  addEventListener('pointermove', (e) => {
    if (!started || anyModalOpen()) {
      document.body.classList.remove('fx-hover');
      return;
    }
    // 仅在按下拖拽时撒星尘，避免静止悬停晃动鼠标持续唤醒全屏 2D 画布合成
    if (e.buttons > 0) spawnCursorDust(e.clientX, e.clientY);
    const hover = findHitGift(e.clientX, e.clientY) >= 0 || hitSanta(e.clientX, e.clientY) || !!findHitWishStar(e.clientX, e.clientY);
    document.body.classList.toggle('fx-hover', hover);
  }, { passive: true });

  // 摇铃召唤圣诞老人
  santaBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    santaBtn.classList.remove('ringing');
    void santaBtn.offsetWidth;
    santaBtn.classList.add('ringing');
    spawnSanta(true);
    nextSantaAt = performance.now() / 1000 + rand(16, 24);
  });

  // 监听圣诞树点亮与雪球风暴
  window.addEventListener('tree:begin', (e) => {
    if (started) return;
    started = true;
    updateBadge();
    const d = (e && e.detail) || { x: W * 0.5, y: H * 0.5 };
    spawnIntroWave(d.x, d.y);
    const now = performance.now() / 1000;
    nextSantaAt = now + 6.5;
    nextMeteorAt = now + rand(3.5, 6.5);
  });

  window.addEventListener('tree:snowstorm', () => {
    const anchor = window.ChristmasApp ? window.ChristmasApp.getTreeAnchor() : { midX: W * 0.35, midY: H * 0.5 };
    spawnBurst(anchor.midX, anchor.midY, 44, true);
    spawnShootingStar(undefined, undefined, false);
  });

  // 调试辅助
  window.__santaDemo = (mode) => {
    started = true;
    document.getElementById('dockWrap')?.classList.add('visible');
    if (mode === 'fly') {
      spawnSanta(true);
      santa.x = W * 0.44;
      santa.y = H * 0.16;
      santa.dropXs = [];
      dropGiftFromSanta();
      if (gifts[0]) { gifts[0].x = W * 0.36; gifts[0].y = H * 0.42; }
    } else if (mode === 'open') {
      gifts.push({
        x: W * 0.46, y: H * 0.78, vx: 0, vy: 0, landY: H * 0.78,
        state: 'landed', swayPhase: 0, swayAmp: 0.2, bounce: 0, age: 1,
        maxIdle: 36, size: 30, pal: BOX_PALETTES[0], scalePop: 1,
      });
      openGift(gifts.length - 1);
    }
  };

  window.ChristmasFX = {
    WISHES,
    getCollected: () => [...collected],
    openWishPreview: (wish) => showWishCard(wish, 0),
    launchWish,
    spawnShootingStar,
    spawnSanta,
    setExternalModalOpen: (v) => { externalModalOpen = !!v; if (v) hideWishTooltip(); },
    getTreeWishCount: () => treeWishes.length,
  };

  // ---------------- 由 main.js 单 RAF 统一同步驱动 ----------------
  let hasDrawn = false;

  function tick(now, dt) {
    if (started && !santa && now >= nextSantaAt) {
      spawnSanta(collected.size === 0);
      nextSantaAt = now + rand(15, 24);
    }
    if (started && now >= nextMeteorAt) {
      spawnShootingStar(undefined, undefined, false);
      nextMeteorAt = now + rand(7, 14);
    }

    if (activeWishTip) {
      activeWishTipTimer -= dt;
      if (activeWishTipTimer <= 0) {
        hideWishTooltip();
      } else if (window.ChristmasApp) {
        const p = window.ChristmasApp.projectTreePoint(activeWishTip.h, activeWishTip.angle, 1.05);
        wishTooltip.style.left = `${Math.max(130, Math.min(W - 130, p.x))}px`;
        wishTooltip.style.top = `${Math.max(96, p.y)}px`;
      }
    }

    const active = !!(
      santa || gifts.length || sparks.length || ripples.length ||
      shootingStars.length || wishComets.length || lanterns.length || (started && treeWishes.length)
    );
    if (!active) {
      if (hasDrawn) {
        ctx.clearRect(0, 0, W, H);
        hasDrawn = false;
      }
      return;
    }

    hasDrawn = true;
    ctx.clearRect(0, 0, W, H);

    // 1) 流星
    if (shootingStars.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.life += dt;
        if (m.life >= m.maxLife) { shootingStars.splice(i, 1); continue; }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const t = m.life / m.maxLife;
        const alpha = Math.sin(t * Math.PI);
        const spd = Math.hypot(m.vx, m.vy);
        const tx = m.x - (m.vx / spd) * m.len * (0.4 + 0.6 * alpha);
        const ty = m.y - (m.vy / spd) * m.len * (0.4 + 0.6 * alpha);

        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 252, 238, ${alpha})`);
        grad.addColorStop(0.35, `rgba(255, 230, 165, ${alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(180, 220, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        drawStarShape(m.x, m.y, 5.5 * alpha);
      }
      ctx.restore();
    }

    // 2) 圣诞老人
    if (santa) {
      santa.phase += dt;
      santa.x += santa.dir * santa.speed * dt;
      const prog = (santa.x - (santa.dir > 0 ? -150 : W + 150)) / (santa.endX - (santa.dir > 0 ? -150 : W + 150));
      santa.y = santa.baseY - Math.sin(Math.max(0, Math.min(1, prog)) * Math.PI) * santa.arcAmp
              + Math.sin(santa.phase * 2.4) * 5;

      if (santa.dropXs.length) {
        const targetX = santa.dropXs[0];
        if ((santa.dir > 0 && santa.x >= targetX) || (santa.dir < 0 && santa.x <= targetX)) {
          santa.dropXs.shift();
          dropGiftFromSanta();
        }
      }

      santa.trailTimer += dt;
      while (santa.trailTimer > 0.025) {
        santa.trailTimer -= 0.025;
        spawnTrail(santa.x - santa.dir * 52 * santa.scale, santa.y + 10 * santa.scale, santa.dir);
      }

      drawSanta(santa);

      if ((santa.dir > 0 && santa.x > santa.endX) || (santa.dir < 0 && santa.x < santa.endX)) {
        santa = null;
      }
    }

    // 3) 升空星愿天灯
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.life += dt;
      l.y -= l.vy * dt;
      l.x += Math.sin(now * 1.3 + l.phase) * 18 * dt;
      if (Math.random() < dt * 6 && sparks.length < 360) {
        sparks.push({
          x: l.x + rand(-5, 5), y: l.y + 12,
          vx: rand(-8, 8), vy: rand(6, 20),
          g: 12, drag: 0.96, size: rand(1.1, 2.2),
          life: 0, maxLife: rand(0.4, 0.8), color: '#ffd98a', star: false,
        });
      }
      drawLantern(l, now);
      if (l.y < -45) lanterns.splice(i, 1);
    }

    // 4) 飞向树冠的许愿彗星
    for (let i = wishComets.length - 1; i >= 0; i--) {
      const c = wishComets[i];
      c.t += dt / c.dur;
      const target = window.ChristmasApp ? window.ChristmasApp.projectTreePoint(c.h, c.angle, 1.05) : { x: W * 0.35, y: H * 0.42 };
      const u = Math.min(1, c.t);
      const ease = 1 - Math.pow(1 - u, 3);
      const inv = 1 - ease;
      const x = inv * inv * c.startX + 2 * inv * ease * c.ctrlX + ease * ease * target.x;
      const y = inv * inv * c.startY + 2 * inv * ease * c.ctrlY + ease * ease * target.y;

      for (let k = 0; k < 2; k++) {
        sparks.push({
          x: x + rand(-4, 4), y: y + rand(-4, 4),
          vx: rand(-22, 22), vy: rand(-22, 22),
          g: 25, drag: 0.94, size: rand(1.8, 3.8),
          life: 0, maxLife: rand(0.45, 0.85),
          color: k === 0 ? '#fff2be' : '#ffd070', star: k === 0,
        });
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(goldGlowSprite, x - 22, y - 22, 44, 44);
      ctx.fillStyle = '#ffffff';
      drawStarShape(x, y, 9);
      ctx.restore();

      if (c.t >= 1) {
        treeWishes.push(c.wish);
        if (treeWishes.length > 16) treeWishes.shift();
        saveTreeWishes();
        spawnBurst(target.x, target.y, 34, true);
        showWishTooltip(c.wish, target.x, target.y);
        wishComets.splice(i, 1);
      }
    }

    // 5) 挂在 3D 圣诞树上的许愿星（复用预烘焙光晕贴图，零每帧渐变分配）
    if (started && treeWishes.length && window.ChristmasApp) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < treeWishes.length; i++) {
        const w = treeWishes[i];
        const p = window.ChristmasApp.projectTreePoint(w.h, w.angle, 1.05);
        const front = p.depth >= -0.4;
        const pulse = 0.78 + 0.22 * Math.sin(now * 3.1 + w.phase);
        const alpha = (front ? 0.96 : 0.42) * pulse;
        const r = 10.5 * p.scale * (0.94 + 0.08 * pulse);
        const hr = r * 2.1;

        ctx.globalAlpha = alpha;
        ctx.drawImage(goldGlowSprite, p.x - hr, p.y - hr, hr * 2, hr * 2);

        ctx.fillStyle = '#fff9e6';
        drawStarShape(p.x, p.y, r);
      }
      ctx.restore();
    }

    // 6) 礼物
    for (let i = gifts.length - 1; i >= 0; i--) {
      const g = gifts[i];
      g.scalePop = Math.min(1, g.scalePop + dt * 3.8);

      if (g.state === 'falling') {
        g.swayPhase += dt * 2.5;
        g.vx *= Math.pow(0.25, dt);
        g.vy = Math.min(72, g.vy + 22 * dt);
        g.x += (g.vx + Math.sin(g.swayPhase) * 26) * dt;
        g.x = Math.max(44, Math.min(W - 44, g.x));
        g.y += g.vy * dt;

        if (Math.random() < dt * 9 && sparks.length < 360) {
          sparks.push({
            x: g.x + rand(-8, 8), y: g.y - 6,
            vx: rand(-10, 10), vy: rand(-18, -4),
            g: 10, drag: 0.96, size: rand(1.2, 2.6),
            life: 0, maxLife: rand(0.45, 0.85),
            color: '#ffe8a8', star: false,
          });
        }

        if (g.y >= g.landY) {
          g.y = g.landY;
          g.state = 'landed';
          g.vy = -52; // 优雅克制的轻落缓冲（取代卡通大幅弹跳）
          g.bounce = 1;
          ripples.push({ x: g.x, y: g.y + g.size * 0.5, r: 4, maxR: 48, life: 0, maxLife: 0.6, color: '#f6dc9b' });
        }
      } else {
        g.age += dt;
        if (g.bounce > 0) {
          g.vy += 420 * dt;
          g.y += g.vy * dt;
          if (g.y >= g.landY) {
            g.y = g.landY;
            if (Math.abs(g.vy) > 45) g.vy = -g.vy * 0.35;
            else { g.vy = 0; g.bounce = 0; }
          }
        }
        if (g.age >= g.maxIdle) { gifts.splice(i, 1); continue; }
      }
      drawGift(g, now);
    }

    // 7) 扩散光波
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life += dt;
      if (rp.life < 0) continue;
      if (rp.life >= rp.maxLife) { ripples.splice(i, 1); continue; }
      const t = rp.life / rp.maxLife;
      const e = 1 - (1 - t) * (1 - t);
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.72;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = (rp.lw || 1.6) * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r + (rp.maxR - rp.r) * e, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8) 星尘 / 烟花粒子
    if (sparks.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) { sparks.splice(i, 1); continue; }
        const drag = Math.pow(p.drag, dt * 60);
        p.vx *= drag;
        p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const a = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        if (p.star) drawStarShape(p.x, p.y, p.size * (1.2 + a * 0.6));
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    }
  }

  window.__fxTick = tick;
})();
