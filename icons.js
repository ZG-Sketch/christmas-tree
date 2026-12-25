/* ===========================================================
 *  统一鎏金线性 SVG 图标库 —— 替换系统 Emoji，保持星夜高奢质感
 * =========================================================== */
window.Icons = (() => {
  const attrs = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

  const MAP = {
    // 顶部与开场八芒星
    northStar: `<svg ${attrs}><path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z" fill="currentColor" fill-opacity="0.18"/><path d="M12 2v17M3.5 10.5h17" stroke-opacity="0.65"/><circle cx="12" cy="10.5" r="1.4" fill="currentColor"/></svg>`,
    // 开场暗金火漆印章浮雕纹章
    waxSeal: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="28" stroke-width="0.9" stroke-opacity="0.55" stroke-dasharray="2.5 3.5"/><circle cx="32" cy="32" r="23" stroke-width="1.15" stroke-opacity="0.82"/><path d="M32 13l3.6 13.8L49.5 32l-13.9 5.2L32 51l-3.6-13.8L14.5 32l13.9-5.2L32 13z" fill="currentColor" fill-opacity="0.16" stroke-width="1.25"/><path d="M32 19l1.6 9.8L43.5 32l-9.9 3.2L32 45l-1.6-9.8L20.5 32l9.9-3.2L32 19z" stroke-width="0.9" stroke-opacity="0.7"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/><circle cx="32" cy="9" r="1" fill="currentColor" fill-opacity="0.75"/><circle cx="32" cy="55" r="1" fill="currentColor" fill-opacity="0.75"/><circle cx="9" cy="32" r="1" fill="currentColor" fill-opacity="0.75"/><circle cx="55" cy="32" r="1" fill="currentColor" fill-opacity="0.75"/></svg>`,

    // 控制栏图标
    bell: `<svg ${attrs}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M12 2v1"/></svg>`,
    gallery: `<svg ${attrs}><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M8 10.5l2.5 2.5L14 9.5l4 4.5"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/></svg>`,
    wish: `<svg ${attrs}><path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z"/><path d="M5 19l3.5-3.5M18 16l1.5 1.5M19 5l1.2-1.2"/></svg>`,
    palette: `<svg ${attrs}><circle cx="12" cy="12" r="9"/><circle cx="9.2" cy="9.2" r="1.3" fill="currentColor"/><circle cx="14.8" cy="9.2" r="1.3" fill="currentColor"/><circle cx="8.5" cy="14.2" r="1.3" fill="currentColor"/><path d="M14.5 15.2a1.8 1.8 0 1 0 3.2-1.1"/></svg>`,
    scatter: `<svg ${attrs}><path d="M12 3l1.2 3.2L16.5 7.5l-3.3 1.3L12 12l-1.2-3.2L7.5 7.5l3.3-1.3L12 3z"/><circle cx="5.5" cy="16.5" r="1.2" fill="currentColor"/><circle cx="18.5" cy="16" r="1.3" fill="currentColor"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/><path d="M6.5 5l1 1M17.5 4.5l-1 1.2"/></svg>`,
    card: `<svg ${attrs}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    music: `<svg ${attrs}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    nextTrack: `<svg ${attrs}><polygon points="5 5 14 12 5 19 5 5" fill="currentColor" fill-opacity="0.2"/><line x1="18" y1="5" x2="18" y2="19"/></svg>`,
    snowstorm: `<svg ${attrs}><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/><path d="M10 4l2 2 2-2M10 20l2-2 2 2M4 10l2 2-2 2M20 10l-2 2 2 2"/></svg>`,
    close: `<svg ${attrs}><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
    download: `<svg ${attrs}><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>`,
    link: `<svg ${attrs}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    lock: `<svg ${attrs}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,

    // 12 枚冬日好运签精致线性图标
    starLetter: `<svg ${attrs}><path d="M12 2.5l2.2 6.2L20.5 11l-6.3 2.3L12 19.5l-2.2-6.2L3.5 11l6.3-2.3L12 2.5z" fill="currentColor" fill-opacity="0.15"/><circle cx="19" cy="5" r="1" fill="currentColor"/><circle cx="5" cy="18.5" r="1" fill="currentColor"/></svg>`,
    candle: `<svg ${attrs}><path d="M12 3c1.6 2.1 2.2 3.5 2.2 4.8a2.2 2.2 0 0 1-4.4 0C9.8 6.5 10.4 5.1 12 3z" fill="currentColor" fill-opacity="0.22"/><rect x="8.5" y="11" width="7" height="10" rx="1.2"/><path d="M7 21h10"/><path d="M12 10v1"/></svg>`,
    snowflake: `<svg ${attrs}><path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor" fill-opacity="0.2"/></svg>`,
    reindeer: `<svg ${attrs}><path d="M9 13.5c0-2.5 1.4-4 3-4s3 1.5 3 4c0 2.8-1.4 5.5-3 5.5s-3-2.7-3-5.5z"/><path d="M9.5 10.5L6.5 5M6.5 7.5L4.5 6.5M8 8L7.5 4.5"/><path d="M14.5 10.5L17.5 5M17.5 7.5L19.5 6.5M16 8l.5-3.5"/><circle cx="12" cy="15.8" r="1.2" fill="currentColor"/></svg>`,
    ribbonGift: `<svg ${attrs}><rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7.5h18v3H3z"/><path d="M12 7.5V20"/><path d="M12 7.5C12 5 9.8 3.5 8 4.5S6.8 7.5 9 7.5h3zM12 7.5c0-2.5 2.2-4 4-3s1.2 3-1 3h-3z"/></svg>`,
    cocoa: `<svg ${attrs}><path d="M5 10h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-6z"/><path d="M16 11.5h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M8 6.5c0-1 .8-1.5.8-2.5M12 6.5c0-1 .8-1.5.8-2.5"/></svg>`,
    jingleBell: `<svg ${attrs}><circle cx="12" cy="13" r="6.5" fill="currentColor" fill-opacity="0.12"/><path d="M9.5 5.5a2.5 2.5 0 0 1 5 0"/><path d="M7.5 14.5c2.5 1.5 6.5 1.5 9 0"/><circle cx="12" cy="14.2" r="1.3" fill="currentColor"/></svg>`,
    stocking: `<svg ${attrs}><path d="M9 3h7v3H9z"/><path d="M10 6v6.5L7.2 15a3.2 3.2 0 1 0 3.8 5.1l3.6-2.5c.9-.6 1.4-1.6 1.4-2.7V6"/><path d="M10 10.5h6" stroke-dasharray="1.5 2"/></svg>`,
    pineTree: `<svg ${attrs}><path d="M12 3l4.5 6.5h-2.5l4 5.5h-3l3.5 4.5h-13L9 15H6l4-5.5H7.5L12 3z" fill="currentColor" fill-opacity="0.14"/><path d="M12 19.5V22"/></svg>`,
    sparkles: `<svg ${attrs}><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z" fill="currentColor" fill-opacity="0.18"/><path d="M18.5 15l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1z"/><path d="M5.5 3.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z"/></svg>`,
    lantern: `<svg ${attrs}><path d="M9 4h6M10 20h4"/><path d="M7 10c0-3.2 2.2-6 5-6s5 2.8 5 6c0 4.5-2 7.5-5 7.5S7 14.5 7 10z" fill="currentColor" fill-opacity="0.16"/><path d="M12 17.5V20M12 7v5"/></svg>`,
    crescent: `<svg ${attrs}><path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9z" fill="currentColor" fill-opacity="0.16"/><path d="M16 5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/></svg>`,
  };

  function get(name, cls = '') {
    const raw = MAP[name] || MAP.northStar;
    return cls ? raw.replace('<svg ', `<svg class="${cls}" `) : raw;
  }

  return { get, MAP };
})();
