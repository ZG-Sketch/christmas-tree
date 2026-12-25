/* ===========================================================
 *  粒子圣诞树 —— 纯 WebGL 零依赖奢华升级版
 *  - 4 套冬夜氛围主题丝滑 GPU 渐变（极光蓝 / 香槟金 / 雪松红金 / 初雪樱粉）
 *  - 音画联动（顶星 / 灯串 / 地面光环 / 极光随八音盒节拍呼吸）
 *  - 星河散开 ↔ 聚拢成树（Chaos / Tree Morph）+ 鼠标拨动涟漪
 *  - 前景虚化大雪花（Bokeh 散景）+ 远山暖灯薄雾 + 摇晃水晶雪球风暴
 * =========================================================== */
(() => {
  'use strict';

  const CFG = {
    bodyCount: 4000,
    ornamentCount: 140,
    ribbonCount: 1800,
    lightCount: 200,
    starCount: 320,
    ringCount: 1350,
    groundDust: 420,
    snowCount: 480,
    bokehCount: 18,     // 极轻前景散景雪花，保满帧
    skyStars: 340,
    risingDust: 180,
    textDelay: 4.2,
  };

  const TREE = { baseY: 0.35, height: 10.6, radius: 4.3, tiers: 7 };
  const STAR_Y = TREE.baseY + TREE.height + 0.65;
  const TAU = Math.PI * 2;

  // ---------------- 4 套奢华冬夜主题色板 ----------------
  const THEMES = {
    aurora: {
      label: '极光冰蓝',
      bodyA: [0.64, 0.84, 1.0],
      bodyB: [0.95, 0.98, 1.0],
      bodyAccent: [1.0, 0.86, 0.56],
      ribbonA: [0.92, 0.97, 1.0],
      ribbonB: [0.62, 0.85, 1.0],
      lightA: [1.0, 0.82, 0.45],
      lightB: [1.0, 0.58, 0.36],
      ring: [0.62, 0.84, 1.0],
      star: [1.0, 0.92, 0.72],
      ornTint: [1.0, 1.0, 1.0],
      ornMix: 0.0,
      skyLow: [0.024, 0.050, 0.105],
      skyHigh: [0.004, 0.008, 0.024],
      aurA: [0.10, 0.92, 0.56],
      aurB: [0.56, 0.28, 0.98],
      groundNear: [0.095, 0.148, 0.225],
      groundFar: [0.012, 0.024, 0.054],
      treeGlow: [0.22, 0.42, 0.78],
    },
    champagne: {
      label: '香槟鎏金',
      bodyA: [0.94, 0.74, 0.38],
      bodyB: [1.0, 0.95, 0.82],
      bodyAccent: [1.0, 0.66, 0.28],
      ribbonA: [1.0, 0.94, 0.80],
      ribbonB: [0.95, 0.74, 0.42],
      lightA: [1.0, 0.92, 0.65],
      lightB: [1.0, 0.68, 0.30],
      ring: [0.95, 0.76, 0.42],
      star: [1.0, 0.95, 0.78],
      ornTint: [1.0, 0.84, 0.48],
      ornMix: 0.65,
      skyLow: [0.075, 0.052, 0.036],
      skyHigh: [0.016, 0.011, 0.012],
      aurA: [0.94, 0.68, 0.28],
      aurB: [0.70, 0.34, 0.24],
      groundNear: [0.16, 0.125, 0.09],
      groundFar: [0.026, 0.018, 0.015],
      treeGlow: [0.68, 0.48, 0.22],
    },
    classic: {
      label: '雪松红金',
      bodyA: [0.16, 0.72, 0.46],
      bodyB: [0.54, 0.94, 0.68],
      bodyAccent: [1.0, 0.84, 0.42],
      ribbonA: [1.0, 0.90, 0.62],
      ribbonB: [1.0, 0.46, 0.42],
      lightA: [1.0, 0.82, 0.38],
      lightB: [1.0, 0.28, 0.30],
      ring: [0.46, 0.88, 0.62],
      star: [1.0, 0.88, 0.52],
      ornTint: [1.0, 0.26, 0.30],
      ornMix: 0.52,
      skyLow: [0.018, 0.068, 0.062],
      skyHigh: [0.004, 0.018, 0.022],
      aurA: [0.14, 0.86, 0.52],
      aurB: [0.85, 0.56, 0.22],
      groundNear: [0.085, 0.155, 0.135],
      groundFar: [0.012, 0.032, 0.028],
      treeGlow: [0.24, 0.54, 0.38],
    },
    sakura: {
      label: '初雪樱粉',
      bodyA: [1.0, 0.68, 0.84],
      bodyB: [1.0, 0.94, 0.98],
      bodyAccent: [1.0, 0.86, 0.68],
      ribbonA: [1.0, 0.93, 0.97],
      ribbonB: [0.82, 0.68, 1.0],
      lightA: [1.0, 0.84, 0.92],
      lightB: [1.0, 0.78, 0.56],
      ring: [0.96, 0.72, 0.90],
      star: [1.0, 0.92, 0.96],
      ornTint: [1.0, 0.64, 0.84],
      ornMix: 0.58,
      skyLow: [0.078, 0.038, 0.098],
      skyHigh: [0.018, 0.008, 0.028],
      aurA: [0.96, 0.46, 0.74],
      aurB: [0.58, 0.36, 0.98],
      groundNear: [0.165, 0.112, 0.185],
      groundFar: [0.028, 0.015, 0.042],
      treeGlow: [0.64, 0.32, 0.58],
    },
  };

  let currentThemeName = 'aurora';
  const curT = JSON.parse(JSON.stringify(THEMES.aurora));
  let tgtT = THEMES.aurora;

  // ---------------- WebGL 初始化 ----------------
  const canvas = document.getElementById('scene');
  const glOpts = {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  };
  const gl = canvas.getContext('webgl', glOpts) || canvas.getContext('experimental-webgl', glOpts);
  if (!gl) {
    document.body.innerHTML = '<p style="color:#fff;text-align:center;margin-top:40vh">你的浏览器不支持 WebGL</p>';
    return;
  }
  const MAX_POINT = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] || 256;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  // ---------------- 预烘焙 4 格粒子图集：柔光点 / 十字星芒 / 顶星八芒 / 前景柔焦散景雪 ----------------
  function createSpriteAtlas() {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S * 4;
    c.height = S;
    const ctx = c.getContext('2d');

    // 格 0：双层柔光星点
    {
      const cx = S * 0.5, cy = S * 0.5;
      const g1 = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 0.48);
      g1.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      g1.addColorStop(0.16, 'rgba(255,255,255,0.88)');
      g1.addColorStop(0.42, 'rgba(255,255,255,0.28)');
      g1.addColorStop(0.75, 'rgba(255,255,255,0.04)');
      g1.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, S, S);
    }

    // 格 1：十字星芒
    {
      const cx = S * 1.5, cy = S * 0.5;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 0.44);
      g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      g.addColorStop(0.18, 'rgba(255,255,255,0.65)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(S, 0, S, S);

      const drawBeam = (angle, len, thick, alpha) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        const bg = ctx.createLinearGradient(-len, 0, len, 0);
        bg.addColorStop(0.0, 'rgba(255,255,255,0)');
        bg.addColorStop(0.42, `rgba(255,255,255,${alpha * 0.45})`);
        bg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
        bg.addColorStop(0.58, `rgba(255,255,255,${alpha * 0.45})`);
        bg.addColorStop(1.0, 'rgba(255,255,255,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(-len, -thick, len * 2, thick * 2);
        ctx.restore();
      };
      drawBeam(0, S * 0.48, 2.2, 0.9);
      drawBeam(Math.PI * 0.5, S * 0.48, 2.2, 0.9);
    }

    // 格 2：精雕北极八芒星（收敛中心白球过曝，突出纤细锐利几何星芒与柔光星环）
    {
      const cx = S * 2.5, cy = S * 0.5;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 0.48);
      g.addColorStop(0.0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.08, 'rgba(255,250,234,0.68)');
      g.addColorStop(0.24, 'rgba(255,236,192,0.20)');
      g.addColorStop(0.62, 'rgba(255,220,160,0.03)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(S * 2, 0, S, S);

      // 极细北极光环
      ctx.strokeStyle = 'rgba(255,244,214,0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, S * 0.20, 0, Math.PI * 2);
      ctx.stroke();

      const drawBeam = (angle, len, thick, alpha) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        const bg = ctx.createLinearGradient(-len, 0, len, 0);
        bg.addColorStop(0.0, 'rgba(255,255,255,0)');
        bg.addColorStop(0.40, `rgba(255,248,230,${alpha * 0.24})`);
        bg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
        bg.addColorStop(0.60, `rgba(255,248,230,${alpha * 0.24})`);
        bg.addColorStop(1.0, 'rgba(255,255,255,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(-len, -thick, len * 2, thick * 2);
        ctx.restore();
      };
      drawBeam(0, S * 0.49, 1.45, 0.96);
      drawBeam(Math.PI * 0.5, S * 0.49, 1.45, 0.96);
      drawBeam(Math.PI * 0.25, S * 0.30, 1.05, 0.55);
      drawBeam(-Math.PI * 0.25, S * 0.30, 1.05, 0.55);
    }

    // 格 3：前景柔焦 Bokeh 散景圆斑（微亮边缘 + 柔和光晕）
    {
      const cx = S * 3.5, cy = S * 0.5;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 0.47);
      g.addColorStop(0.0, 'rgba(255,255,255,0.52)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.44)');
      g.addColorStop(0.76, 'rgba(255,255,255,0.56)');
      g.addColorStop(0.88, 'rgba(255,255,255,0.18)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(S * 3, 0, S, S);
    }

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  // ---------------- 高性能电影级背景着色器（严格分区裁剪 + FP16 mediump 提速） ----------------
  const BG_VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;
  const BG_FS = `
    precision mediump float;
    varying vec2 vUv;
    uniform float uAspect;
    uniform float uTime;
    uniform float uHorizon;
    uniform vec2 uBase;
    uniform float uGlow;
    uniform float uBeat;
    uniform vec3 uSkyLow;
    uniform vec3 uSkyHigh;
    uniform vec3 uAurA;
    uniform vec3 uAurB;
    uniform vec3 uGroundNear;
    uniform vec3 uGroundFar;
    uniform vec3 uTreeGlow;

    float ridge(float x){
      return 1.0 - abs(sin(x));
    }

    float mountainFar(float px, float h, float valley){
      float r = 0.042 * ridge(px * 1.35 + 0.35)
              + 0.023 * ridge(px * 2.95 + 1.65)
              + 0.010 * ridge(px * 6.40 - 0.85)
              + 0.004 * ridge(px * 13.8 + 2.3);
      return h + 0.010 + r * valley;
    }

    float mountainMid(float px, float h, float valley){
      float r = 0.024 * ridge(px * 1.95 + 2.2)
              + 0.013 * ridge(px * 4.65 - 0.55)
              + 0.005 * ridge(px * 10.2 + 1.25);
      return h + 0.004 + r * valley;
    }

    float pineLine(float px, float h){
      float sway = 0.003 * (0.5 + 0.5 * sin(px * 3.2 + 0.8));
      float trees = 0.0026 * ridge(px * 66.0 + sin(px * 13.0) * 1.3)
                  + 0.0016 * ridge(px * 118.0 + 2.1);
      return h + 0.0012 + sway + trees * (0.55 + 0.45 * sin(px * 5.3 + 1.0));
    }

    // 丝绸极光光幕（仅在天空可见像素运行，2 层高精度折叠）
    vec3 silkAurora(vec2 uv, float px, float h){
      float t = uTime * 0.14;
      vec3 acc = vec3(0.0);

      float w1 = h + 0.21
               + 0.068 * sin(px * 1.08 + t)
               + 0.032 * sin(px * 2.45 - t * 1.25)
               + 0.014 * cos(px * 4.70 + t * 0.75);
      float dy1 = uv.y - w1;
      float curtain1 = smoothstep(-0.022, 0.016, dy1) * exp(-max(dy1, 0.0) * 4.9);
      float e1 = dy1 * 50.0;
      float edge1 = exp(-e1 * e1) * 0.50;
      float fold1 = 0.54 + 0.46 * sin(px * 16.5 + t * 1.5 + sin(px * 4.2 - t * 0.8) * 1.5);
      float mask1 = 0.48 + 0.52 * sin(px * 0.78 + 0.55 + t * 0.28);
      vec3 c1 = mix(uAurA, uAurB, smoothstep(0.01, 0.24, dy1));
      c1 = mix(c1, uAurB, smoothstep(0.45, 1.0, uv.x) * 0.55);
      acc += c1 * (curtain1 + edge1) * fold1 * mask1 * (0.54 + uBeat * 0.14);

      float w2 = h + 0.31
               + 0.058 * sin(px * 1.38 - t * 0.75 + 2.0)
               + 0.026 * cos(px * 3.15 + t * 0.95);
      float dy2 = uv.y - w2;
      float curtain2 = smoothstep(-0.024, 0.018, dy2) * exp(-max(dy2, 0.0) * 5.4);
      float fold2 = 0.56 + 0.44 * sin(px * 21.0 - t * 1.15 + 1.4);
      vec3 c2 = mix(mix(uAurA, vec3(0.76, 0.95, 1.0), 0.22), uAurB, smoothstep(0.0, 0.18, dy2));
      acc += c2 * curtain2 * fold2 * (0.32 + uBeat * 0.10);

      return acc;
    }

    // mediump 安全的小木屋暖灯点
    float cabinGlow(vec2 p, vec2 c, float invR){
      vec2 d = (p - c) * invR;
      float t = max(0.0, 1.0 - dot(d, d));
      return t * t;
    }

    // mediump 安全的抗色带微噪抖动
    float ditherNoise(vec2 p){
      vec2 q = fract(p * 0.1031);
      float n = fract(sin(dot(q, vec2(12.9898, 78.233))) * 437.5453);
      return n - 0.5;
    }

    void main(){
      vec2 uv = vUv;
      float asp = uAspect;
      float h = uHorizon;
      float glow = 0.58 + 0.42 * uGlow;
      float px = uv.x * asp;
      vec2 moonPos = asp < 0.9 ? vec2(0.82 * asp, 0.89) : vec2(0.115 * asp, 0.855);
      vec3 moonCol = vec3(0.96, 0.95, 0.91);
      vec3 col;

      if (uv.y >= h) {
        // ---- 天空与远山区（零冰湖计算） ----
        float skyT = smoothstep(h, 1.0, uv.y);
        col = mix(uSkyLow * 1.18, uSkyHigh, pow(max(skyT, 0.0001), 0.72));
        col += mix(uSkyLow, uAurA * 0.22, 0.28) * exp(-(uv.y - h) * 7.5) * 0.52;

        // 仅在山峰上限之上直接画极光与弯月（跳过 100% 山脉函数）
        if (uv.y > h + 0.098) {
          float mwC = (uv.y - 0.28) - (uv.x - 0.45) * 0.42;
          // 边界前平滑归零，杜绝 h + 0.098 处出现水平接缝
          float milky = exp(-mwC * mwC * 24.0) * smoothstep(h + 0.10, h + 0.28, uv.y);
          col += mix(uGroundNear, uAurB * 0.45, 0.35) * milky * 0.20;
          col += silkAurora(uv, px, h) * glow;

          // 弯月仅在局部范围计算，且月晕在半径 0.24 内平滑归零，绝无方框接缝
          vec2 mp = vec2(px, uv.y) - moonPos;
          if (abs(mp.x) < 0.26 && abs(mp.y) < 0.26) {
            float md = length(mp);
            float win = smoothstep(0.25, 0.04, md);
            float disc = 1.0 - smoothstep(0.0165, 0.0185, md);
            float cut = 1.0 - smoothstep(0.0145, 0.0168, length(mp - vec2(0.0068, 0.0038)));
            float crescent = clamp(disc - cut, 0.0, 1.0);
            float halo = (exp(-md * 18.0) * 0.22 + exp(-md * 6.0) * 0.06) * win;
            col += moonCol * (halo + crescent * 0.92);
          }
        } else {
          // 仅占屏幕 ~8% 高度的远山 + 松林 + 暖灯窄带
          float valley = 0.58 + 0.50 * smoothstep(0.12, 0.88, abs(uv.x - 0.48));
          float mFar = mountainFar(px, h, valley);
          if (uv.y > mFar - 0.003) {
            col += silkAurora(uv, px, h) * glow;
          }
          float farMask = 1.0 - smoothstep(mFar - 0.0022, mFar + 0.0022, uv.y);
          if (farMask > 0.001) {
            float slopeRim = smoothstep(mFar - 0.016, mFar, uv.y);
            vec3 farCol = mix(uSkyLow * 1.15, mix(uGroundNear, vec3(0.28, 0.36, 0.50), 0.35), slopeRim * 0.72);
            farCol += uAurA * 0.06 * slopeRim * glow;
            col = mix(col, farCol, farMask * 0.92);
          }
          float mMid = mountainMid(px, h, valley);
          float midMask = 1.0 - smoothstep(mMid - 0.0022, mMid + 0.0022, uv.y);
          if (midMask > 0.001) {
            float rim = smoothstep(mMid - 0.010, mMid, uv.y);
            vec3 midCol = uSkyLow * 0.88 + uGroundNear * (0.28 + 0.42 * rim);
            col = mix(col, midCol, midMask * 0.96);
          }
          float mPine = pineLine(px, h);
          float pineMask = 1.0 - smoothstep(mPine - 0.0015, mPine + 0.0015, uv.y);
          if (pineMask > 0.001) {
            vec3 shoreDark = uGroundFar * 1.15 + uSkyHigh * 0.6;
            // 山脚最底沿平滑融入水岸雾色，杜绝地平线硬切
            vec3 shoreEdge = mix(shoreDark, uGroundNear * 0.72, 1.0 - smoothstep(h, h + 0.008, uv.y));
            col = mix(col, shoreEdge, pineMask);
          }
          if (uv.y < h + 0.018) {
            vec2 pA = vec2(px, uv.y);
            float tw1 = 0.78 + 0.22 * sin(uTime * 2.3 + 1.1);
            float tw2 = 0.78 + 0.22 * sin(uTime * 1.8 + 3.4);
            float vL = 0.0;
            vL += cabinGlow(pA, vec2(0.175 * asp, h + 0.0045), 255.0) * tw1;
            vL += cabinGlow(pA, vec2(0.194 * asp, h + 0.0038), 305.0) * tw2;
            vL += cabinGlow(pA, vec2(0.214 * asp, h + 0.0042), 285.0) * tw1;
            vL += cabinGlow(pA, vec2(0.765 * asp, h + 0.0040), 270.0) * tw2;
            vL += cabinGlow(pA, vec2(0.786 * asp, h + 0.0048), 295.0) * tw1;
            vL += cabinGlow(pA, vec2(0.812 * asp, h + 0.0036), 310.0) * tw2;
            col += vec3(1.0, 0.72, 0.34) * vL * 1.05;
          }
        }
      } else {
        // ---- 静谧镜面冰湖区（零山脉、零二次极光计算，性能提升 5 倍） ----
        float gd = (h - uv.y) / max(h, 0.001);
        float invGd = max(0.0, 1.0 - gd);
        float shoreBlend = smoothstep(0.0, 0.045, gd);
        float fresnel = invGd * sqrt(invGd) * shoreBlend;

        vec3 lakeBase = mix(uGroundNear * 0.90, uGroundFar, sqrt(gd));
        col = mix(uGroundNear * 0.72, lakeBase, shoreBlend);

        // 轻量丝滑极光冰湖倒影（还原主题双色极光流动感）
        float t = uTime * 0.14;
        float rx = px + 0.012 * sin(gd * 18.0 + uTime * 0.55);
        float waveA = 0.5 + 0.5 * sin(rx * 1.85 + t * 1.1 + sin(rx * 0.9 - t));
        float waveB = 0.5 + 0.5 * cos(rx * 2.55 - t * 0.85 + 1.4);
        vec3 refCol = mix(uAurA, uAurB, smoothstep(0.22, 0.90, uv.x));
        col += refCol * (waveA * 0.55 + waveB * 0.45) * fresnel * (0.24 + uBeat * 0.07) * glow;

        // 柔和竖向月光银辉（仅在月亮正下方窄带计算，半径内平滑归零）
        float mDx = px - moonPos.x;
        if (abs(mDx) < 0.32) {
          float mWin = smoothstep(0.32, 0.06, abs(mDx));
          float moonTrack = exp(-mDx * mDx * (24.0 + invGd * 28.0)) * fresnel * mWin;
          col += moonCol * moonTrack * 0.13;
        }
      }

      // 水岸柔雾（高斯宽雾带自然柔和衔接山脚与冰湖）
      float dyH = (uv.y - h) * 34.0;
      if (abs(dyH) < 3.0) {
        float mWinH = smoothstep(3.0, 0.5, abs(dyH));
        col += mix(uGroundNear, uAurA * 0.35, 0.16) * exp(-dyH * dyH) * mWinH * 0.28;
      }

      // 树下冰面柔光晕
      float gBoost = uGlow * (1.0 + uBeat * 0.15);
      vec2 d = uv - uBase; d.x *= asp; d.y *= 3.0;
      col += uTreeGlow * exp(-dot(d, d) * 4.6) * 0.42 * gBoost;
      vec2 d2 = uv - (uBase + vec2(0.0, 0.18)); d2.x *= asp;
      col += uTreeGlow * 0.56 * exp(-dot(d2, d2) * 5.6) * 0.24 * gBoost;

      // 柔和暗角 + 抗色带微噪抖动
      vec2 q = uv - 0.5;
      col *= 1.0 - dot(q, q) * 0.72;
      col += ditherNoise(gl_FragCoord.xy) * (1.5 / 255.0);
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `;

  // ---------------- 粒子着色器：主题着色 + 散开聚拢 + 鼠标涟漪 + 音画联动 + 前景散景雪 ----------------
  // 类型: 0 树身 1 光带 2 挂饰 3 星星 4 地面 5 雪花 6 夜空星 7 上升光尘 8 金色灯串 9 前景散景大雪
  // 形状: 0 柔光点 1 十字星芒 2 顶星大光芒 3 柔焦散景圆斑
  const P_VS = `
    precision highp float;
    attribute vec3 aStart;
    attribute vec3 aTarget;
    attribute vec4 aColor;
    attribute vec4 aInfo;   // size, delay, typeCode, rnd

    uniform mat4 uViewProj;
    uniform vec2 uShift;
    uniform vec3 uCamPos;
    uniform float uTime;
    uniform float uBuild;
    uniform float uRot;
    uniform float uScatter;
    uniform float uSizeScale;
    uniform float uPxScale;
    uniform float uMaxPoint;
    uniform float uReflect;
    uniform float uStarFlash;
    uniform float uStarY;
    uniform float uBeat;
    uniform float uBass;
    uniform float uStorm;
    uniform float uWind;
    uniform float uAspect;
    uniform vec2 uCursorNDC;
    uniform float uCursorPush;

    uniform vec3 uBodyA;
    uniform vec3 uBodyB;
    uniform vec3 uBodyAccent;
    uniform vec3 uRibbonA;
    uniform vec3 uRibbonB;
    uniform vec3 uLightA;
    uniform vec3 uLightB;
    uniform vec3 uRingCol;
    uniform vec3 uStarTint;
    uniform vec3 uOrnTint;
    uniform float uOrnMix;

    varying vec4 vColor;
    varying float vShape;

    vec3 rotY(vec3 p, float a){
      float c = cos(a), s = sin(a);
      return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
    }
    float easeInOut(float x){
      float x2 = x * x;
      return x < 0.5 ? 4.0 * x2 * x : 1.0 - 4.0 * (1.0 - x) * (1.0 - x) * (1.0 - x);
    }

    void main(){
      float size  = aInfo.x;
      float delay = aInfo.y;
      float shape = floor(aInfo.z * 0.1 + 0.001);
      float type  = aInfo.z - shape * 10.0;
      float rnd   = aInfo.w;
      float alpha = aColor.a;
      vec3 rgb    = aColor.rgb;
      vec3 pos;
      bool fixedPixel = false;
      bool interactiveTree = false;

      // 主题动态调色
      if (type < 0.5) {
        rgb = aColor.g > 0.5 ? uBodyAccent : mix(uBodyA, uBodyB, aColor.r);
      } else if (type < 1.5) {
        rgb = mix(uRibbonA, uRibbonB, aColor.r);
      } else if (type < 2.5) {
        rgb = mix(aColor.rgb, uOrnTint, uOrnMix);
      } else if (type < 3.5) {
        rgb = mix(aColor.rgb, uStarTint, 0.42);
      } else if (type < 4.5) {
        rgb = mix(uRingCol, vec3(0.95, 0.97, 1.0), aColor.r);
      } else if (type > 6.5 && type < 7.5) {
        rgb = mix(uBodyAccent, uRibbonB, aColor.r);
      } else if (type > 7.5 && type < 8.5) {
        rgb = mix(uLightA, uLightB, aColor.r);
      }

      if (type < 4.5 || (type > 7.5 && type < 8.5)) {
        bool isRibbon = (type > 0.5 && type < 1.5) || (type > 7.5 && type < 8.5);
        bool isStar = type > 2.5 && type < 3.5;
        interactiveTree = (type < 3.5 || (type > 7.5 && type < 8.5));

        float invDur = isRibbon ? 1.0 : (isStar ? (1.0 / 1.1) : (1.0 / 2.2));
        float p = clamp((uBuild - delay) * invDur, 0.0, 1.0);
        float e = easeInOut(p);

        // 星河散开态（Chaos ↔ Tree Mode）
        float scFactor = type > 3.5 && type < 4.5 ? uScatter * 0.35 : uScatter;
        float eEff = e * (1.0 - scFactor);

        vec3 s = rotY(aStart, uTime * (0.055 + scFactor * 0.14) * (0.4 + rnd));
        s.y += sin(uTime * 0.65 + rnd * 40.0) * (0.32 + scFactor * 0.45);

        float swirlAmt = isRibbon ? (0.45 + scFactor * 2.2) : (isStar ? scFactor * 1.4 : (type > 3.5 ? 1.0 : 3.0 + rnd * 2.6));
        pos = rotY(mix(s, aTarget, eEff), (1.0 - eEff) * swirlAmt);

        if (isStar) {
          vec3 c = vec3(0.0, uStarY, 0.0);
          float beatScale = 1.0 + uBeat * 0.12;
          pos = c + (pos - c) * (1.0 + 0.05 * sin(uTime * 2.0)) * beatScale;
          if (scFactor > 0.01) pos = rotY(pos, scFactor * uRot * 0.6);
        } else {
          pos = rotY(pos, uRot);
        }

        float flash = 1.0 + 1.45 * sin(p * 3.14159);
        if (type < 0.5) {
          alpha *= mix(0.68, 1.0, eEff) * flash;
          alpha *= 0.62 + 0.38 * sin(uTime * (1.3 + rnd * 3.8) + rnd * 60.0);
          alpha *= 1.0 + uBeat * (shape > 0.5 ? 0.45 : 0.14) + uStorm * 0.28;
        } else if (isRibbon) {
          float lead = p > 0.0 ? 1.0 + 2.5 * (1.0 - p) : 0.0;
          alpha *= max(p * lead, scFactor * 0.65);
          float wave = 0.5 + 0.5 * sin(aTarget.y * 1.7 - uTime * 2.6 + (type > 7.5 ? 3.0 : 0.0));
          float w2 = wave * wave * wave;
          alpha *= 0.48 + 1.0 * w2;
          if (type > 7.5) {
            alpha *= (0.62 + 0.38 * sin(uTime * 3.0 + rnd * 50.0)) * (1.0 + uBeat * 0.55);
            size *= 1.0 + uBeat * 0.22;
          }
        } else if (type < 2.5) {
          alpha *= mix(0.24, 1.0, eEff) * flash;
          alpha *= (0.76 + 0.24 * sin(uTime * (1.5 + rnd * 2.0) + rnd * 30.0)) * (1.0 + uBeat * 0.32);
          size *= (0.9 + 0.18 * sin(uTime * 2.0 + rnd * 20.0)) * (1.0 + uBeat * 0.16);
        } else if (isStar) {
          alpha *= p;
          if (shape > 1.5) {
            size *= (1.0 + 0.08 * sin(uTime * 2.3) + uBeat * 0.22) * (1.0 + uStarFlash * 1.5);
            alpha *= (1.0 + uStarFlash + uBeat * 0.38);
          } else {
            alpha *= (0.78 + 0.22 * sin(uTime * 3.0 + rnd * 30.0)) * (1.0 + uBeat * 0.28);
          }
        } else {
          float r = length(aTarget.xz);
          float wave = 0.5 + 0.5 * sin(r * 1.4 - uTime * (1.7 + uBass * 0.25));
          alpha *= e * (0.38 + 0.88 * wave) * (1.0 + uBass * 0.45);
          alpha *= 0.72 + 0.28 * sin(uTime * (2.0 + rnd * 3.0) + rnd * 40.0);
        }
      } else if (type < 5.5) {
        // 标准雪花（受微风与雪球风暴影响）
        pos = aStart;
        float fall = (0.5 + rnd * 0.9) * (1.0 + uStorm * 2.3);
        pos.y = mod(aStart.y - uTime * fall, 26.0) - 3.0;
        pos.x = mod(aStart.x + uWind * (0.6 + rnd * 0.8) + sin(uTime * (0.6 + uStorm * 1.6) + rnd * 20.0) * (0.7 + uStorm * 1.8) + 30.0, 60.0) - 30.0;
        pos.z += cos(uTime * 0.45 + rnd * 15.0) * (0.5 + uStorm * 1.2);
        alpha *= smoothstep(-3.0, -1.0, pos.y) * mix(0.45, 1.0, clamp(uBuild * 0.3, 0.0, 1.0)) * (1.0 + uStorm * 0.45);
      } else if (type < 6.5) {
        // 夜空星
        pos = aStart;
        fixedPixel = true;
        alpha *= 0.52 + 0.48 * sin(uTime * (0.8 + rnd * 2.5) + rnd * 80.0);
      } else if (type < 7.5) {
        // 上升魔法光尘
        float speed = (0.35 + rnd * 0.5) * (1.0 + uStorm * 0.8);
        float yy = mod(aStart.y + uTime * speed, 14.0);
        float rr = aStart.x * (1.0 - yy * 0.0625);
        float ang = aStart.z + uTime * 0.25 * (0.5 + rnd);
        pos = vec3(cos(ang) * rr, yy, sin(ang) * rr);
        alpha *= clamp((uBuild - 3.6) * 0.4, 0.0, 1.0) * sin(yy * 0.2244);
        alpha *= 0.62 + 0.38 * sin(uTime * 4.0 + rnd * 60.0);
      } else {
        // 类型 9：前景虚化 Bokeh 大雪花（营造摄影景深感）
        pos = aStart;
        float fall = (0.75 + rnd * 1.1) * (1.0 + uStorm * 2.5);
        pos.y = mod(aStart.y - uTime * fall, 22.0) - 2.0;
        pos.x = mod(aStart.x + uWind * (1.4 + rnd) + sin(uTime * (0.5 + uStorm) + rnd * 18.0) * (1.1 + uStorm * 2.0) + 18.0, 36.0) - 18.0;
        alpha *= smoothstep(-2.0, 0.5, pos.y) * (0.75 + 0.25 * sin(uTime * 1.2 + rnd * 12.0)) * (1.0 + uStorm * 0.55);
        rgb = mix(vec3(0.95, 0.98, 1.0), uBodyB, 0.35);
      }

      if (uReflect > 0.5) {
        pos.y = -pos.y;
        alpha *= 0.21 * (1.0 - clamp(-pos.y * 0.11, 0.0, 1.0));
      }

      vec4 clip = uViewProj * vec4(pos, 1.0);
      clip.xy += uShift * clip.w;

      // 鼠标划过树身时的微妙星尘拨动涟漪
      if (interactiveTree && uReflect < 0.5 && uCursorPush > 0.005 && clip.w > 0.1) {
        vec2 ndc = clip.xy / clip.w;
        vec2 diff = ndc - uCursorNDC;
        diff.x *= uAspect;
        float d2 = dot(diff, diff);
        float rad2 = 0.036;
        if (d2 < rad2 && d2 > 0.00001) {
          float push = (1.0 - d2 / rad2);
          push = push * push * uCursorPush;
          vec2 dir = normalize(diff);
          dir.x /= uAspect;
          clip.xy += dir * push * 0.065 * clip.w;
          alpha *= 1.0 + push * 0.85;
          size *= 1.0 + push * 0.35;
        }
      }

      gl_Position = clip;

      float ps = fixedPixel ? size * uPxScale : size * uSizeScale / max(distance(pos, uCamPos), 0.5);
      if (ps < 1.5) { alpha *= ps * 0.6667; ps = 1.5; }
      float cap = shape > 2.5 ? min(uMaxPoint, 32.0 * uPxScale) : uMaxPoint;
      gl_PointSize = min(ps, cap);

      vColor = vec4(rgb, clamp(alpha, 0.0, 3.6));
      vShape = shape;
    }
  `;

  const P_FS = `
    precision mediump float;
    uniform sampler2D uSprite;
    varying vec4 vColor;
    varying float vShape;
    void main(){
      float gx = clamp(gl_PointCoord.x, 0.02, 0.98);
      vec2 uv = vec2((gx + vShape) * 0.25, gl_PointCoord.y);
      float a = texture2D(uSprite, uv).a * vColor.a;
      vec3 col = vColor.rgb * a + vec3(clamp(a - 1.0, 0.0, 1.0)) * 0.52;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const bgProg = program(BG_VS, BG_FS);
  const pProg = program(P_VS, P_FS);
  const spriteTex = createSpriteAtlas();

  // ---------------- 生成粒子几何（前段仅放 50% 树身/光带供冰面倒影，省一半倒影开销） ----------------
  const rings = [1.6, 2.6, 3.7, 4.9, 6.2, 7.6, 9.1, 10.7];
  const ringSum = rings.reduce((s, r) => s + r, 0);
  const ringCounts = rings.map((r) => Math.round(CFG.ringCount * r / ringSum));
  const actualRingTotal = ringCounts.reduce((s, n) => s + n, 0);

  const BODY_REF = Math.floor(CFG.bodyCount * 0.5);
  const RIBBON_REF = Math.floor(CFG.ribbonCount * 0.5);
  const REFLECT_COUNT = BODY_REF + CFG.ornamentCount + RIBBON_REF + CFG.lightCount + CFG.starCount + 1;
  const TOTAL_COUNT = CFG.bodyCount + CFG.ornamentCount + CFG.ribbonCount + CFG.lightCount + CFG.starCount + 2
                    + actualRingTotal + CFG.groundDust + CFG.snowCount + CFG.bokehCount + CFG.skyStars + CFG.risingDust;

  const startArr = new Float32Array(TOTAL_COUNT * 3);
  const targetArr = new Float32Array(TOTAL_COUNT * 3);
  const colorArr = new Float32Array(TOTAL_COUNT * 4);
  const infoArr = new Float32Array(TOTAL_COUNT * 4);
  let cursor = 0;

  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function add(sx, sy, sz, tx, ty, tz, col, alpha, size, delay, type, shape = 0) {
    const i3 = cursor * 3, i4 = cursor * 4;
    startArr[i3] = sx; startArr[i3 + 1] = sy; startArr[i3 + 2] = sz;
    targetArr[i3] = tx; targetArr[i3 + 1] = ty; targetArr[i3 + 2] = tz;
    colorArr[i4] = col[0]; colorArr[i4 + 1] = col[1]; colorArr[i4 + 2] = col[2]; colorArr[i4 + 3] = alpha;
    infoArr[i4] = size; infoArr[i4 + 1] = delay; infoArr[i4 + 2] = type + shape * 10; infoArr[i4 + 3] = Math.random();
    cursor++;
  }

  function treeRadius(h) {
    const tierPos = (h * TREE.tiers) % 1;
    return TREE.radius * Math.pow(1 - h, 1.05) * (0.66 + 0.34 * (1 - tierPos));
  }
  function nebulaStart() {
    const r = rand(5.5, 16.5), a = rand(0, TAU);
    return [Math.cos(a) * r, rand(-2.5, 15.5), Math.min(Math.sin(a) * r, 9.5)];
  }

  function pushBody(count) {
    for (let i = 0; i < count; i++) {
      const h = 1 - Math.sqrt(Math.random());
      const y = TREE.baseY + h * TREE.height;
      const R = treeRadius(h);
      const rr = Math.random() < 0.72 ? R * rand(0.86, 1.03) : R * Math.pow(Math.random(), 0.6);
      const a = rand(0, TAU);
      const ns = nebulaStart();
      const isAccent = Math.random() < 0.09 ? 1 : 0;
      const sparkle = Math.random() < 0.045;
      add(ns[0], ns[1], ns[2], Math.cos(a) * rr, y + gauss() * 0.06, Math.sin(a) * rr,
          [Math.random(), isAccent, 1], sparkle ? 1.0 : rand(0.45, 0.82), sparkle ? rand(9, 13) : rand(3.0, 5.6),
          h * 2.2 + Math.random() * 0.7, 0, sparkle ? 1 : 0);
    }
  }
  function pushRibbon(count) {
    for (let i = 0; i < count; i++) {
      const t = 1 - Math.sqrt(Math.random());
      const h = t * 0.96;
      const ang = t * 5.5 * TAU;
      const tail = Math.pow(1 - t, 4);
      const R = TREE.radius * (1 - h) * 1.08 + 0.35 + tail * 3.8 + gauss() * 0.1;
      const tx = Math.cos(ang) * R;
      const ty = TREE.baseY + h * TREE.height + gauss() * 0.09 - tail * 0.25;
      const tz = Math.sin(ang) * R;
      const ns = nebulaStart();
      const sparkle = Math.random() < 0.035;
      add(ns[0] * 0.75, ns[1], ns[2] * 0.75, tx, ty, tz,
          [Math.random() < 0.7 ? 0.15 : 0.9, 0, 1], sparkle ? 1.0 : rand(0.55, 0.95), sparkle ? rand(8, 11) : rand(3.0, 5.2),
          1.1 + t * 3.1 + Math.random() * 0.12, 1, sparkle ? 1 : 0);
    }
  }

  // ===== 前段（参与冰面倒影：半数树身/光带 + 全部挂饰/灯串/顶星本体） =====
  pushBody(BODY_REF);

  // 高奢珠宝色调挂饰（冰钻白 / 香槟金 / 幽蓝宝石 / 冰青 / 暖琥珀 / 淡香槟粉，去除廉价荧光色）
  const ORN_COLORS = [
    [0.95, 0.98, 1.00], [1.00, 0.88, 0.62], [0.52, 0.78, 1.00],
    [0.70, 0.92, 1.00], [1.00, 0.76, 0.44], [0.98, 0.86, 0.92],
  ];
  for (let i = 0; i < CFG.ornamentCount; i++) {
    const h = Math.min(0.92, 1 - Math.sqrt(Math.random()));
    const a = rand(0, TAU);
    const R = treeRadius(h) * rand(0.92, 1.02);
    const ns = nebulaStart();
    add(ns[0], ns[1], ns[2], Math.cos(a) * R, TREE.baseY + h * TREE.height, Math.sin(a) * R,
        pick(ORN_COLORS), 1.0, rand(10, 16), 0.7 + h * 2.4 + Math.random() * 0.5, 2, 1);
  }

  pushRibbon(RIBBON_REF);

  for (let i = 0; i < CFG.lightCount; i++) {
    const t = (i + 0.5) / CFG.lightCount;
    const h = 0.03 + t * 0.88;
    const ang = -t * 7 * TAU + 1.3;
    const R = TREE.radius * (1 - h) * 1.0 + 0.12;
    const tx = Math.cos(ang) * R, ty = TREE.baseY + h * TREE.height, tz = Math.sin(ang) * R;
    const ns = nebulaStart();
    add(ns[0] * 0.8, ns[1], ns[2] * 0.8, tx, ty, tz,
        [Math.random() < 0.74 ? 0.12 : 0.9, 0, 1], 1.0, rand(5.5, 8.0), 1.6 + (1 - h) * 0.25 + h * 2.8, 8, 0);
  }

  // 顶部五角星（内核光斑参与倒影，超大外芒放倒影段之后省 6 万像素填充）
  {
    const verts = [];
    for (let k = 0; k < 10; k++) {
      const a = Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? 0.42 : 1.0;
      verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const starCols = [[1.0, 0.92, 0.65], [1.0, 1.0, 0.92], [1.0, 0.8, 0.45]];
    for (let i = 0; i < CFG.starCount; i++) {
      let x, y, alpha, size;
      const e = (Math.random() * 10) | 0;
      const A = verts[e], B = verts[(e + 1) % 10];
      if (i < CFG.starCount * 0.6) {
        const t = Math.random();
        x = A[0] + (B[0] - A[0]) * t + gauss() * 0.02;
        y = A[1] + (B[1] - A[1]) * t + gauss() * 0.02;
        alpha = 0.95; size = rand(4.0, 6.2);
      } else {
        let u = Math.random(), v = Math.random();
        if (u + v > 1) { u = 1 - u; v = 1 - v; }
        x = A[0] * u + B[0] * v; y = A[1] * u + B[1] * v;
        alpha = 0.62; size = rand(3.0, 4.6);
      }
      add(gauss() * 2.8, STAR_Y + gauss() * 2.2, gauss() * 2.8, x, y + STAR_Y, 0,
          pick(starCols), alpha, size, 4.4 + Math.random() * 0.4, 3, 0);
    }
    add(0, STAR_Y + 1, 0, 0, STAR_Y, 0, [1.0, 0.90, 0.68], 0.56, 40, 4.7, 3, 0);
  }

  // ===== 后段（仅主场景绘制，不参与冰面倒影） =====
  add(0, STAR_Y + 2, 0, 0, STAR_Y, 0, [1.0, 0.95, 0.84], 0.86, 152, 4.8, 3, 2);
  pushBody(CFG.bodyCount - BODY_REF);
  pushRibbon(CFG.ribbonCount - RIBBON_REF);

  // 6) 地面光环 + 闪粉
  rings.forEach((r, idx) => {
    const n = ringCounts[idx];
    const fade = 1 - r / 13;
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const rr = r + gauss() * 0.07;
      add(gauss() * 0.3, 0.02, gauss() * 0.3, Math.cos(a) * rr, 0.02, Math.sin(a) * rr,
          [Math.random() < 0.8 ? 0.1 : 0.85, 0, 1], 0.68 * fade, rand(2.8, 4.5), r * 0.16, 4, 0);
    }
  });
  for (let i = 0; i < CFG.groundDust; i++) {
    const rr = Math.sqrt(Math.random()) * 12, a = rand(0, TAU);
    add(0, 0, 0, Math.cos(a) * rr, 0.01, Math.sin(a) * rr,
        [0.55, 0, 1], rand(0.28, 0.62) * (1 - rr / 14), rand(2.2, 4.0), 0.2 + rr * 0.18, 4,
        Math.random() < 0.06 ? 1 : 0);
  }

  // 7) 标准雪花
  for (let i = 0; i < CFG.snowCount; i++) {
    const x = rand(-30, 30), y = rand(0, 26), z = rand(-24, 12);
    add(x, y, z, x, y, z, [0.92, 0.96, 1.0], rand(0.38, 0.88), rand(3.2, 7.2), 0, 5, 0);
  }

  // 8) 前景柔焦大雪花（轻量散景，控填充率保满帧）
  for (let i = 0; i < CFG.bokehCount; i++) {
    const x = rand(-18, 18), y = rand(0, 22), z = rand(6.5, 13.0);
    add(x, y, z, x, y, z, [1, 1, 1], rand(0.11, 0.24), rand(11, 20), 0, 9, 3);
  }

  // 9) 夜空星星
  for (let i = 0; i < CFG.skyStars; i++) {
    const az = rand(-1.3, 1.3), el = rand(0.02, 1.1), R = 95;
    const x = Math.cos(el) * Math.sin(az) * R, y = Math.sin(el) * R + 5, z = -Math.cos(el) * Math.cos(az) * R;
    const big = Math.random() < 0.08;
    add(x, y, z, x, y, z, Math.random() < 0.78 ? [0.86, 0.92, 1.0] : [1.0, 0.9, 0.75],
        big ? 0.95 : rand(0.35, 0.85), big ? rand(7, 10) : rand(2.2, 3.8), 0, 6, big ? 1 : 0);
  }

  // 10) 上升魔法光尘
  for (let i = 0; i < CFG.risingDust; i++) {
    const r = rand(1.5, 7), y = rand(0, 14), a = rand(0, TAU);
    add(r, y, a, 0, 0, 0, [Math.random() < 0.6 ? 0.1 : 0.9, 0, 1],
        rand(0.55, 0.95), rand(3.0, 5.6), 0, 7, Math.random() < 0.14 ? 1 : 0);
  }

  function makeBuffer(typedArr, loc, size) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, typedArr, gl.STATIC_DRAW);
    return { b, loc, size };
  }
  const attribs = [
    makeBuffer(startArr, gl.getAttribLocation(pProg, 'aStart'), 3),
    makeBuffer(targetArr, gl.getAttribLocation(pProg, 'aTarget'), 3),
    makeBuffer(colorArr, gl.getAttribLocation(pProg, 'aColor'), 4),
    makeBuffer(infoArr, gl.getAttribLocation(pProg, 'aInfo'), 4),
  ];
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const bgPosLoc = gl.getAttribLocation(bgProg, 'aPos');

  const U = (prog, names) => Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
  const bgU = U(bgProg, [
    'uAspect', 'uTime', 'uHorizon', 'uBase', 'uGlow', 'uBeat',
    'uSkyLow', 'uSkyHigh', 'uAurA', 'uAurB', 'uGroundNear', 'uGroundFar', 'uTreeGlow',
  ]);
  const pU = U(pProg, [
    'uViewProj', 'uShift', 'uCamPos', 'uTime', 'uBuild', 'uRot', 'uScatter',
    'uSizeScale', 'uPxScale', 'uMaxPoint', 'uReflect', 'uStarFlash', 'uStarY',
    'uBeat', 'uBass', 'uStorm', 'uWind', 'uAspect', 'uCursorNDC', 'uCursorPush',
    'uBodyA', 'uBodyB', 'uBodyAccent', 'uRibbonA', 'uRibbonB', 'uLightA', 'uLightB',
    'uRingCol', 'uStarTint', 'uOrnTint', 'uOrnMix', 'uSprite',
  ]);

  // ---------------- 矩阵工具 ----------------
  const projMat = new Float32Array(16);
  const viewMat = new Float32Array(16);
  const vpMat = new Float32Array(16);

  function setPerspective(out, fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect; out[5] = f;
    out[10] = (far + near) * nf; out[11] = -1;
    out[14] = 2 * far * near * nf;
  }
  function setLookAt(out, ex, ey, ez, cx, cy, cz) {
    let zx = ex - cx, zy = ey - cy, zz = ez - cz;
    let l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
    let xx = zz, xy = 0, xz = -zx;
    l = 1 / Math.hypot(xx, xz); xx *= l; xz *= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
  }
  function mulMat(out, a, b) {
    for (let c = 0; c < 4; c++) {
      const c4 = c * 4;
      const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
      out[c4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
      out[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
      out[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
  }
  function projectY(m, px, py, pz, sy) {
    const y = m[1] * px + m[5] * py + m[9] * pz + m[13];
    const w = m[3] * px + m[7] * py + m[11] * pz + m[15];
    return (y / w + sy) * 0.5 + 0.5;
  }
  function projectXY(m, px, py, pz, sx, sy) {
    const x = m[0] * px + m[4] * py + m[8] * pz + m[12];
    const y = m[1] * px + m[5] * py + m[9] * pz + m[13];
    const w = m[3] * px + m[7] * py + m[11] * pz + m[15];
    return [(x / w + sx) * 0.5 + 0.5, (y / w + sy) * 0.5 + 0.5, w];
  }

  // ---------------- 尺寸与自适应分辨率（自动稳住 60fps） ----------------
  let W = 0, H = 0, aspect = 1, shiftX = 0, shiftY = 0, camDist = 23;
  let renderScale = Math.min(window.devicePixelRatio || 1, 1.2);
  let perfAcc = 0, perfFrames = 0;

  function resize() {
    W = Math.max(320, Math.floor(innerWidth * renderScale));
    H = Math.max(240, Math.floor(innerHeight * renderScale));
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
    aspect = W / H;
    const k = 2 * Math.tan(Math.PI / 8);
    if (aspect < 0.9) {
      camDist = Math.max(23, 16 / (k * aspect));
      shiftX = 0; shiftY = 0.36;
    } else {
      camDist = 23 * Math.max(1, 1.55 / aspect);
      shiftX = -0.4; shiftY = 0.02;
    }
    setPerspective(projMat, Math.PI / 4, aspect, 0.1, 400);
  }
  addEventListener('resize', () => {
    renderScale = Math.min(window.devicePixelRatio || 1, 1.2);
    resize();
  });
  resize();

  // ---------------- 交互：拖拽旋转 + 鼠标视差 + 拨动涟漪 + 双击星河散开 ----------------
  let mouseX = 0, mouseY = 0, mouseSX = 0, mouseSY = 0;
  let cursorNDCX = 9, cursorNDCY = 9, cursorPush = 0;
  let dragging = false, lastX = 0, rotVel = 0, rot = 0;
  let scatterTarget = 0, scatterCur = 0;
  let stormCur = 0, windPos = 0;
  let lastHorizonPx = innerHeight * 0.68;

  canvas.addEventListener('pointerdown', (e) => {
    if (window.__fxHitTest && window.__fxHitTest(e.clientX, e.clientY)) return;
    dragging = true;
    lastX = e.clientX;
  });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointermove', (e) => {
    const nx = (e.clientX / innerWidth) * 2 - 1;
    const ny = (e.clientY / innerHeight) * 2 - 1;
    const spd = Math.hypot(nx - mouseX, ny - mouseY);
    mouseX = nx;
    mouseY = ny;
    cursorNDCX = nx;
    cursorNDCY = -ny;
    cursorPush = Math.min(1.0, cursorPush + spd * 6.5);
    if (dragging) {
      rotVel += (e.clientX - lastX) * 0.0009;
      lastX = e.clientX;
    }
  }, { passive: true });

  // 双击画布切换星河散开 / 重聚
  canvas.addEventListener('dblclick', (e) => {
    if (!started) return;
    if (window.__fxHitTest && window.__fxHitTest(e.clientX, e.clientY)) return;
    toggleScatter();
  });

  // ---------------- 祝福文字与 URL 参数 ----------------
  const intro = document.getElementById('intro');
  const introFor = document.getElementById('introFor');
  const introTip = document.getElementById('introTip');
  const greeting = document.getElementById('greeting');
  const toLine = document.getElementById('toLine');
  const enTitle = document.getElementById('enTitle');
  const cnLinesEl = document.getElementById('cnLines');
  const signLine = document.getElementById('signLine');
  const dockWrap = document.getElementById('dockWrap');
  const musicBtn = document.getElementById('musicBtn');

  // 直接从 HTML 读取默认祝福文案，方便日后直接改 index.html 立即生效
  const htmlCnLines = [...cnLinesEl.querySelectorAll('p')].map((p) => p.textContent.trim()).filter(Boolean);
  const DEFAULT_GREETING = {
    to: '',
    en: (enTitle.textContent || 'Merry Christmas').trim(),
    cnLines: htmlCnLines.length ? htmlCnLines : [
      '今夜星河很近，初雪刚好落下来',
      '圣诞快乐，余冬安暖',
    ],
    sign: (signLine.textContent || 'SILENT NIGHT · STARLIGHT').trim(),
  };

  let started = false, buildStart = 0;
  let currentGreeting = { ...DEFAULT_GREETING, cnLines: DEFAULT_GREETING.cnLines.slice() };
  let textRevealed = false;

  function fitTitle() {
    enTitle.style.fontSize = '';
    const maxW = greeting.clientWidth;
    const w = enTitle.scrollWidth;
    if (w > maxW && maxW > 0) {
      const fs = parseFloat(getComputedStyle(enTitle).fontSize);
      enTitle.style.fontSize = `${Math.floor(fs * maxW / w * 0.94)}px`;
    }
  }

  function applyGreeting(data, instant = false) {
    currentGreeting = {
      to: (data.to || '').trim(),
      en: (data.en || DEFAULT_GREETING.en).trim() || DEFAULT_GREETING.en,
      cnLines: Array.isArray(data.cnLines) && data.cnLines.length
        ? data.cnLines.filter(Boolean).slice(0, 5)
        : DEFAULT_GREETING.cnLines.slice(),
      sign: (data.sign !== undefined ? data.sign : DEFAULT_GREETING.sign).trim(),
    };

    toLine.textContent = currentGreeting.to ? `Dear ${currentGreeting.to}` : '';
    // 整段渲染连笔花体，避免逐字 inline-block 裁切 M/C 花体笔画
    enTitle.textContent = currentGreeting.en;
    enTitle.setAttribute('data-text', currentGreeting.en);

    cnLinesEl.innerHTML = currentGreeting.cnLines
      .map((line) => `<p${textRevealed || instant ? ' class="on"' : ''}>${line.replace(/</g, '&lt;')}</p>`)
      .join('');
    signLine.textContent = currentGreeting.sign;

    if (instant) {
      textRevealed = true;
      greeting.classList.add('show', 'show-sub', 'show-sign');
    }
    fitTitle();
  }

  const qs = new URLSearchParams(location.search);
  const initTo = (qs.get('to') || '').trim();
  const letterEyebrow = document.getElementById('letterEyebrow');
  if (initTo && introFor) {
    introFor.textContent = `FOR ${initTo} · A WINTER LETTER`;
    if (letterEyebrow) letterEyebrow.textContent = `DEAR ${initTo}`;
    if (introTip) introTip.textContent = '轻触火漆启封 · 点亮圣诞树';
  }
  const initMsgParam = qs.get('msg');
  applyGreeting({
    to: initTo,
    en: qs.get('en') || DEFAULT_GREETING.en,
    cnLines: initMsgParam ? initMsgParam.split('|').map((s) => s.trim()).filter(Boolean) : DEFAULT_GREETING.cnLines,
    sign: qs.has('sign') ? qs.get('sign') : DEFAULT_GREETING.sign,
  }, false);

  if (qs.get('theme') && THEMES[qs.get('theme')]) {
    currentThemeName = qs.get('theme');
    tgtT = THEMES[currentThemeName];
    Object.assign(curT, JSON.parse(JSON.stringify(tgtT)));
    document.documentElement.dataset.theme = currentThemeName;
  }
  addEventListener('resize', fitTitle);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitTitle);
  }

  function setTheme(name, silent = false) {
    if (!THEMES[name]) return;
    currentThemeName = name;
    tgtT = THEMES[name];
    document.documentElement.dataset.theme = name;
    if (!silent) {
      try { MusicBox.playThemeChime(); } catch (e) {}
    }
    window.dispatchEvent(new CustomEvent('tree:theme', { detail: { name, label: THEMES[name].label } }));
  }

  function toggleScatter() {
    scatterTarget = scatterTarget > 0.5 ? 0 : 1;
    const expanding = scatterTarget > 0.5;
    try { MusicBox.playScatter(expanding); } catch (e) {}
    window.dispatchEvent(new CustomEvent('tree:scatter', { detail: { scattered: expanding } }));
    return expanding;
  }

  function triggerSnowstorm() {
    stormCur = 1.0;
    rotVel += (Math.random() < 0.5 ? 1 : -1) * 0.24;
    try { MusicBox.playSleighBells(); } catch (e) {}
    window.dispatchEvent(new CustomEvent('tree:snowstorm'));
  }

  function begin(ev, instantHide = false) {
    if (started) return;
    started = true;
    buildStart = performance.now() / 1000;

    // 优先以火漆印章中心作为星尘启封爆发点
    const sealEl = document.getElementById('waxSealWrap');
    const sr = sealEl ? sealEl.getBoundingClientRect() : null;
    const cx = sr && sr.width ? sr.left + sr.width * 0.5 : (ev && ev.clientX ? ev.clientX : innerWidth * 0.5);
    const cy = sr && sr.height ? sr.top + sr.height * 0.5 : (ev && ev.clientY ? ev.clientY : innerHeight * 0.5);

    if (instantHide) {
      intro.classList.add('hide');
    } else {
      // 三段式 3D 启封：火漆破封 -> 翻盖掀开 -> 烫金信笺抽出 -> 融入星河
      intro.classList.add('opening');
      setTimeout(() => intro.classList.add('hide'), 980);
    }

    try {
      MusicBox.start();
      MusicBox.playSealOpen();
      musicBtn.classList.add('playing');
    } catch (e) {}
    setTimeout(() => dockWrap.classList.add('visible'), instantHide ? 600 : 1450);
    window.dispatchEvent(new CustomEvent('tree:begin', { detail: { x: cx, y: cy } }));

    const T = (instantHide ? 0.5 : CFG.textDelay + 0.55) * 1000;
    setTimeout(() => greeting.classList.add('show'), T);
    setTimeout(() => greeting.classList.add('show-sub'), T + 550);
    setTimeout(() => {
      const lines = cnLinesEl.querySelectorAll('p');
      lines.forEach((p, i) => setTimeout(() => p.classList.add('on'), i * 520));
      setTimeout(() => {
        textRevealed = true;
        greeting.classList.add('show-sign');
      }, lines.length * 520 + 220);
    }, T + 980);
  }

  intro.addEventListener('click', begin);
  addEventListener('keydown', (e) => {
    if (!started && (e.key === 'Enter' || e.key === ' ')) begin();
  });

  // ---------------- 预绑定固定 uniform ----------------
  gl.useProgram(pProg);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, spriteTex);
  gl.uniform1i(pU.uSprite, 0);
  gl.uniform1f(pU.uMaxPoint, MAX_POINT);
  gl.uniform1f(pU.uStarY, STAR_Y);

  const lerp3 = (cur, tgt, f) => {
    cur[0] += (tgt[0] - cur[0]) * f;
    cur[1] += (tgt[1] - cur[1]) * f;
    cur[2] += (tgt[2] - cur[2]) * f;
  };
  const V3_KEYS = [
    'bodyA', 'bodyB', 'bodyAccent', 'ribbonA', 'ribbonB', 'lightA', 'lightB',
    'ring', 'star', 'ornTint', 'skyLow', 'skyHigh', 'aurA', 'aurB', 'groundNear', 'groundFar', 'treeGlow',
  ];

  // ---------------- 渲染循环 ----------------
  const t0 = performance.now() / 1000;
  let last = t0, glowS = 0, rafId = 0;
  let lastFrameState = { now: 0, build: -1, horizon: 0.3, base: [0.5, 0.3], starFlash: 0, beat: 0, bass: 0, ex: 0, ey: 3.6, ez: 23 };

  function drawWebGLPass(st) {
    // 1) 背景
    gl.disable(gl.BLEND);
    gl.useProgram(bgProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(bgPosLoc);
    gl.vertexAttribPointer(bgPosLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(bgU.uAspect, aspect);
    gl.uniform1f(bgU.uTime, st.now);
    gl.uniform1f(bgU.uHorizon, st.horizon);
    gl.uniform2f(bgU.uBase, st.base[0], st.base[1]);
    gl.uniform1f(bgU.uGlow, glowS);
    gl.uniform1f(bgU.uBeat, st.beat);
    gl.uniform3fv(bgU.uSkyLow, curT.skyLow);
    gl.uniform3fv(bgU.uSkyHigh, curT.skyHigh);
    gl.uniform3fv(bgU.uAurA, curT.aurA);
    gl.uniform3fv(bgU.uAurB, curT.aurB);
    gl.uniform3fv(bgU.uGroundNear, curT.groundNear);
    gl.uniform3fv(bgU.uGroundFar, curT.groundFar);
    gl.uniform3fv(bgU.uTreeGlow, curT.treeGlow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(bgPosLoc);

    // 2) 粒子（加法混合）
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pProg);
    for (let i = 0; i < attribs.length; i++) {
      const a = attribs[i];
      gl.bindBuffer(gl.ARRAY_BUFFER, a.b);
      gl.enableVertexAttribArray(a.loc);
      gl.vertexAttribPointer(a.loc, a.size, gl.FLOAT, false, 0, 0);
    }
    gl.uniformMatrix4fv(pU.uViewProj, false, vpMat);
    gl.uniform2f(pU.uShift, shiftX, shiftY);
    gl.uniform3f(pU.uCamPos, st.ex, st.ey, st.ez);
    gl.uniform1f(pU.uTime, st.now);
    gl.uniform1f(pU.uBuild, st.build);
    gl.uniform1f(pU.uRot, rot);
    gl.uniform1f(pU.uScatter, scatterCur);
    gl.uniform1f(pU.uSizeScale, 23 * (H / 900));
    gl.uniform1f(pU.uPxScale, H / 900);
    gl.uniform1f(pU.uStarFlash, st.starFlash);
    gl.uniform1f(pU.uBeat, st.beat);
    gl.uniform1f(pU.uBass, st.bass);
    gl.uniform1f(pU.uStorm, stormCur);
    gl.uniform1f(pU.uWind, windPos);
    gl.uniform1f(pU.uAspect, aspect);
    gl.uniform2f(pU.uCursorNDC, cursorNDCX, cursorNDCY);
    gl.uniform1f(pU.uCursorPush, cursorPush);

    gl.uniform3fv(pU.uBodyA, curT.bodyA);
    gl.uniform3fv(pU.uBodyB, curT.bodyB);
    gl.uniform3fv(pU.uBodyAccent, curT.bodyAccent);
    gl.uniform3fv(pU.uRibbonA, curT.ribbonA);
    gl.uniform3fv(pU.uRibbonB, curT.ribbonB);
    gl.uniform3fv(pU.uLightA, curT.lightA);
    gl.uniform3fv(pU.uLightB, curT.lightB);
    gl.uniform3fv(pU.uRingCol, curT.ring);
    gl.uniform3fv(pU.uStarTint, curT.star);
    gl.uniform3fv(pU.uOrnTint, curT.ornTint);
    gl.uniform1f(pU.uOrnMix, curT.ornMix);

    if (st.build > 0) {
      gl.uniform1f(pU.uReflect, 1);
      gl.drawArrays(gl.POINTS, 0, REFLECT_COUNT);
    }
    gl.uniform1f(pU.uReflect, 0);
    gl.drawArrays(gl.POINTS, 0, TOTAL_COUNT);
  }

  function frame() {
    rafId = requestAnimationFrame(frame);

    const nowAbs = performance.now() / 1000;
    const now = nowAbs - t0;
    const rawDt = nowAbs - last;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    last = nowAbs;
    const build = !started ? -1 : nowAbs - buildStart;

    // 实时帧率自适应：若连续 45 帧平均耗时 > 23ms（<43fps），自动平滑降低内部分辨率保满帧
    if (rawDt > 0.002 && rawDt < 0.2 && renderScale > 0.72) {
      perfAcc += rawDt;
      perfFrames++;
      if (perfFrames >= 45) {
        const avg = perfAcc / perfFrames;
        perfAcc = 0;
        perfFrames = 0;
        if (avg > 0.0235) {
          renderScale = Math.max(0.72, renderScale - 0.16);
          resize();
        }
      }
    }

    // 主题丝滑插值
    const tf = Math.min(1, dt * 3.0);
    for (let i = 0; i < V3_KEYS.length; i++) lerp3(curT[V3_KEYS[i]], tgtT[V3_KEYS[i]], tf);
    curT.ornMix += (tgtT.ornMix - curT.ornMix) * tf;

    // 散开 ↔ 重聚平滑过渡
    scatterCur += (scatterTarget - scatterCur) * Math.min(1, dt * 2.8);

    // 鼠标拨动与雪球风暴衰减
    cursorPush *= Math.pow(0.015, dt);
    stormCur *= Math.pow(0.45, dt);
    if (stormCur < 0.004) stormCur = 0;
    windPos += (mouseSX * 0.9 + rotVel * 14 + stormCur * 8.5) * dt;

    // 音画联动能量
    const energy = MusicBox.getEnergy();

    const spin = 0.16 + (build > 0 ? 1.15 * Math.exp(-build * 0.55) : 0);
    rotVel *= Math.pow(0.04, dt);
    rot += (spin + rotVel * 20) * dt;

    const mEase = Math.min(1, dt * 2.5);
    mouseSX += (mouseX - mouseSX) * mEase;
    mouseSY += (mouseY - mouseSY) * mEase;

    const ex = mouseSX * 1.6, ey = 3.6 + mouseSY * 0.8, ez = camDist;
    setLookAt(viewMat, ex, ey, ez, 0, 5.7, 0);
    mulMat(vpMat, projMat, viewMat);

    const horizon = projectY(vpMat, ex, 0, -3000, shiftY);
    lastHorizonPx = (1 - horizon) * innerHeight;
    const base = projectXY(vpMat, 0, 0, 0, shiftX, shiftY);
    glowS += ((build > 0 ? Math.min(1, build * 0.22) : 0) - glowS) * Math.min(1, dt * 1.8);

    const starT = build - 4.8;
    const starFlash = starT > 0 ? Math.exp(-starT * 2.4) : 0;

    lastFrameState = { now, build, horizon, base, starFlash, beat: energy.beat, bass: energy.bass, ex, ey, ez };
    drawWebGLPass(lastFrameState);

    // 同步驱动互动层（单 RAF 循环，彻底消除双循环帧步调抖动）
    if (window.__fxTick) window.__fxTick(nowAbs, dt);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      last = performance.now() / 1000;
      rafId = requestAnimationFrame(frame);
    }
  });

  // ---------------- 暴露给交互层与 UI 层的公共桥接 ----------------
  window.ChristmasApp = {
    THEMES,
    DEFAULT_GREETING,
    setTheme,
    getTheme: () => currentThemeName,
    toggleScatter,
    isScattered: () => scatterTarget > 0.5,
    triggerSnowstorm,
    applyGreeting,
    getGreeting: () => ({ ...currentGreeting, cnLines: currentGreeting.cnLines.slice() }),
    getHorizonY: () => lastHorizonPx,
    captureWebGLFrame: () => drawWebGLPass(lastFrameState),
    // 把树上极坐标投影到屏幕像素，供许愿星与树同步 3D 旋转
    projectTreePoint(h, baseAngle, radiusMul = 1.04) {
      const y = TREE.baseY + h * TREE.height;
      const r = treeRadius(h) * radiusMul * (1 + scatterCur * 1.35);
      const a = baseAngle + rot;
      const wx = Math.cos(a) * r;
      const wz = Math.sin(a) * r;
      const p = projectXY(vpMat, wx, y, wz, shiftX, shiftY);
      return {
        x: p[0] * innerWidth,
        y: (1 - p[1]) * innerHeight,
        depth: wz,
        scale: Math.max(0.68, Math.min(1.22, 1 + wz * 0.06)),
      };
    },
    getTreeAnchor() {
      const mid = projectXY(vpMat, 0, TREE.baseY + TREE.height * 0.55, 0, shiftX, shiftY);
      const top = projectXY(vpMat, 0, STAR_Y, 0, shiftX, shiftY);
      return {
        midX: mid[0] * innerWidth,
        midY: (1 - mid[1]) * innerHeight,
        topX: top[0] * innerWidth,
        topY: (1 - top[1]) * innerHeight,
      };
    },
    isStarted: () => started,
  };

  if (qs.has('auto')) {
    setTimeout(() => {
      begin(null, true);
      buildStart -= parseFloat(qs.get('t') || '0');
    }, 0);
  }

  rafId = requestAnimationFrame(frame);
})();
