// ============================================================================
// High-Detail Smooth Chibi Anime Character Renderer (128x148) + Forest Props
// ============================================================================

const SpriteSystem = (() => {
  const spriteCache = new Map();

  // Preload high-craft Chibi Pixel Art PNG sprites
  const CHAR_IDS = [
    'frieren', 'marcille',
    'senshi', 'eisen',
    'himmel', 'fern',
    'izutsumi', 'felix',
    'tohru', 'kanna',
  ];
  const RACE_TO_CHAR = {
    elf: 'frieren',
    dwarf: 'senshi',
    human: 'himmel',
    catfolk: 'izutsumi',
    dragonkin: 'tohru',
  };
  const charImages = {};
  const sitImages = {};

  for (const id of CHAR_IDS) {
    charImages[id] = {};
    const load = (s) => { const i = new Image(); i.src = s; return i; };
    sitImages[id] = {
      down: load(`assets/chars/${id}_sit.png`),
      up: load(`assets/chars/${id}_sit_up.png`),
      right: load(`assets/chars/${id}_sit_right.png`),
      left: load(`assets/chars/${id}_sit_left.png`),
    };
    const dirPrefixes = {
      down: `assets/chars/${id}`,
      up: `assets/chars/${id}_up`,
      right: `assets/chars/${id}_right`,
      left: `assets/chars/${id}_left`,
    };
    for (const [dir, prefix] of Object.entries(dirPrefixes)) {
      // 0: base, 1: walk1, 2: walk2, 3: idle, 4: talk
      charImages[id][dir] = [
        load(`${prefix}.png`),
        load(`${prefix}_w1.png`),
        load(`${prefix}_w2.png`),
        load(`${prefix}_idle.png`),
        load(`${prefix}_talk.png`),
      ];
    }
  }

  function getSitImage(charId, race, dir = 'down') {
    const key = sitImages[charId] ? charId : (RACE_TO_CHAR[race] || 'himmel');
    const pack = sitImages[key];
    const img = pack?.[dir] || pack?.down;
    if (img && img.complete && img.naturalWidth > 0) return img;
    return getChibiImage(charId, race, dir, 0);
  }

  function getChibiImage(charId, race, dir = 'down', frame = 0) {
    const key = charImages[charId] ? charId : (RACE_TO_CHAR[race] || 'himmel');
    const pack = charImages[key];
    if (!pack) return null;
    const frames = pack[dir] || pack.down;
    const img = frames[frame] || frames[0];
    if (img && img.complete && img.naturalWidth > 0) return img;
    if (frames[0] && frames[0].complete && frames[0].naturalWidth > 0) return frames[0];
    if (pack.down[0] && pack.down[0].complete && pack.down[0].naturalWidth > 0) return pack.down[0];
    return null;
  }

  function createCanvas(w, h, smooth = false) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = smooth;
    return { c, ctx };
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  // Smooth vector drawing helpers for Chibi Anime art
  const OUTLINE = '#2b1e28';

  function ellipse(ctx, cx, cy, rx, ry, fill, stroke = OUTLINE, lw = 2.4) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke = OUTLINE, lw = 2.4) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  function poly(ctx, pts, fill, stroke = OUTLINE, lw = 2.4) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  // Character presets mapped by ID (or race default for player)
  const RACE_DEFAULTS = {
    elf: {
      charKey: 'elf_player',
      skin: '#ffe8d6', hair: '#eef3f8', hairShade: '#c4d0de',
      outfit: '#2f8a57', outfitShade: '#1c5e3a', accent: '#f2c744',
      eye: '#3cb371', eyeDark: '#1b5e39', boots: '#4a3222',
    },
    dwarf: {
      charKey: 'dwarf_player',
      skin: '#f4c7a4', hair: '#9e4722', hairShade: '#692b11',
      outfit: '#5a6670', outfitShade: '#39414a', accent: '#e6b23c',
      eye: '#2e2420', eyeDark: '#140f0d', boots: '#3d2518',
    },
    human: {
      charKey: 'human_player',
      skin: '#ffe5d0', hair: '#4a352a', hairShade: '#2e1f18',
      outfit: '#248f8f', outfitShade: '#155c5c', accent: '#ffd166',
      cloak: '#196b6b', eye: '#2b7de0', eyeDark: '#144482', boots: '#3a2b24',
    },
    catfolk: {
      charKey: 'catfolk_player',
      skin: '#ffe6d6', hair: '#e89848', hairShade: '#bd6d24',
      outfit: '#8c3f7e', outfitShade: '#5c2452', accent: '#ffd166',
      eye: '#2ecc71', eyeDark: '#197a41', boots: '#3d2838',
    },
    dragonkin: {
      charKey: 'dragonkin_player',
      skin: '#ffe6d4', hair: '#d94848', hairShade: '#962727',
      outfit: '#343647', outfitShade: '#1f202b', accent: '#f5b82e',
      wing: '#9c2b35', tail: '#b83540', horn: '#e8d7a5',
      eye: '#f59f24', eyeDark: '#99570c', boots: '#261e24',
    },
  };

  function drawAnimeEye(ctx, cx, cy, eyeColor, eyeDark, slit = false, sleepy = false) {
    // White sclera
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6.2, sleepy ? 5.2 : 6.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Iris gradient
    const grad = ctx.createLinearGradient(cx, cy - 5, cx, cy + 6);
    grad.addColorStop(0, eyeDark);
    grad.addColorStop(0.55, eyeColor);
    grad.addColorStop(1, '#ffffff');
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.5, 4.8, sleepy ? 4.4 : 5.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Pupil (round or vertical slit for cat/dragon)
    ctx.fillStyle = '#1d1421';
    ctx.beginPath();
    if (slit) {
      ctx.ellipse(cx, cy + 0.5, 1.5, 4.2, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(cx, cy + 0.8, 2.3, 2.8, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Anime glossy highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 2.1, cy - 2.2, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 2.0, cy + 2.5, 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelash arc
    ctx.beginPath();
    ctx.arc(cx, cy + 0.5, 6.4, Math.PI * 1.12, Math.PI * 1.88);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawTwinTail(ctx, x, y, side, mainColor, tipColor, wag) {
    const dir = side === 'left' ? -1 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((dir * 0.12) + wag * 0.04);

    const grad = ctx.createLinearGradient(0, 0, 0, 44);
    grad.addColorStop(0, mainColor);
    grad.addColorStop(0.62, mainColor);
    grad.addColorStop(1, tipColor || mainColor);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * 18, 4, dir * 24, 24, dir * 16, 44);
    ctx.bezierCurveTo(dir * 8, 48, dir * 2, 34, 0, 14);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  function drawDragonWing(ctx, cx, cy, side, color, shade, flap) {
    const d = side === 'left' ? -1 : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(d * (0.08 + flap * 0.1));
    poly(ctx, [
      [0, 0],
      [d * 26, -16],
      [d * 32, 4],
      [d * 22, 16],
      [d * 14, 10],
      [d * 6, 16],
      [0, 8],
    ], color, OUTLINE, 2.4);
    // Wing ridge
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(d * 24, -12);
    ctx.strokeStyle = shade;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawStaff(ctx, x, y, gemColor, isRingGem = false) {
    // Wooden shaft
    roundRect(ctx, x - 2.5, y - 34, 5, 72, 2, '#82522d', OUTLINE, 2);
    // Gold collar
    roundRect(ctx, x - 4, y - 32, 8, 5, 2, '#f0c446', OUTLINE, 1.8);
    if (isRingGem) {
      // Frieren's iconic golden crescent ring + red gem
      ctx.beginPath();
      ctx.arc(x, y - 41, 10, 0, Math.PI * 2);
      ctx.strokeStyle = '#f0c446';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ellipse(ctx, x, y - 41, 5.5, 5.5, gemColor, OUTLINE, 1.8);
      ellipse(ctx, x - 1.5, y - 43, 1.8, 1.8, '#ffc2c7', null, 0);
    } else {
      // Orb staff (Marcille / Fern)
      ellipse(ctx, x, y - 40, 7.5, 7.5, gemColor, OUTLINE, 2);
      ellipse(ctx, x - 2, y - 42, 2.2, 2.2, '#ffffff', null, 0);
    }
  }

  /**
   * Draw a crisp, smooth 128x148 Chibi Anime Character Sprite
   */
  function getCharacterSprite(race, customColors, dir, frame, charId = '') {
    const id = charId || customColors?.charId || `${race}_player`;
    const key = `chibi_${id}_${race}_${dir}_${frame}`;
    if (spriteCache.has(key)) return spriteCache.get(key);

    const p = { ...(RACE_DEFAULTS[race] || RACE_DEFAULTS.human), ...(customColors || {}) };
    const { c, ctx } = createCanvas(128, 148, true);

    const isDwarf = race === 'dwarf';
    const isElf = race === 'elf';
    const isCat = race === 'catfolk';
    const isDragon = race === 'dragonkin';
    const isKanna = id === 'kanna';
    const isTohru = id === 'tohru';
    const isFrieren = id === 'frieren';
    const isMarcille = id === 'marcille';
    const isSenshi = id === 'senshi';
    const isEisen = id === 'eisen';
    const isHimmel = id === 'himmel';
    const isFern = id === 'fern';
    const isIzutsumi = id === 'izutsumi';
    const isFelix = id === 'felix';

    const cx = 64;
    const yShift = isDwarf ? 8 : isKanna ? 10 : 0;
    const bob = frame === 0 ? 0 : -4;
    const stepL = frame === 1 ? -5 : frame === 2 ? 4 : 0;
    const stepR = frame === 1 ? 4 : frame === 2 ? -5 : 0;
    const wag = frame === 1 ? -1 : frame === 2 ? 1 : 0;

    // =========================================================================
    // 1. BACK LAYER (Wings, Tail, Cape, Long Back Hair, Twin-Tails)
    // =========================================================================

    // Dragon Wings (Tohru & dragonkin player)
    if (isDragon && !isKanna) {
      const wCol = p.wing || '#3b8c52';
      const wShade = p.wingShade || '#215730';
      if (dir === 'down' || dir === 'up') {
        drawDragonWing(ctx, cx - 14, 90 + yShift + bob, 'left', wCol, wShade, frame === 0 ? 0 : 1);
        drawDragonWing(ctx, cx + 14, 90 + yShift + bob, 'right', wCol, wShade, frame === 0 ? 0 : 1);
      } else if (dir === 'left') {
        drawDragonWing(ctx, cx + 8, 90 + yShift + bob, 'right', wCol, wShade, frame === 0 ? 0 : 1);
      } else if (dir === 'right') {
        drawDragonWing(ctx, cx - 8, 90 + yShift + bob, 'left', wCol, wShade, frame === 0 ? 0 : 1);
      }
    }

    // Dragon Tail (Tohru big plump green tail, Kanna pale blue tail)
    if (isDragon) {
      const tCol = p.tail || '#439c5b';
      const tTip = isKanna ? '#a6c8f0' : '#2d7540';
      ctx.save();
      const side = dir === 'right' ? -1 : 1;
      ctx.translate(cx + (dir === 'up' ? 0 : side * 12), 112 + yShift);
      ctx.rotate(wag * 0.12);
      ctx.beginPath();
      if (dir === 'up') {
        ctx.moveTo(-7, 0);
        ctx.quadraticCurveTo(wag * 10, 18, 0, 30);
        ctx.quadraticCurveTo(-wag * 6, 18, 7, 0);
      } else {
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(side * 24, -4, side * 34, 8, side * 26, 18);
        ctx.bezierCurveTo(side * 16, 22, side * 6, 10, 0, 8);
      }
      ctx.closePath();
      ctx.fillStyle = tCol;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Tail ridge/tip
      ellipse(ctx, dir === 'up' ? 0 : side * 25, dir === 'up' ? 24 : 13, 4.5, 4.5, tTip, OUTLINE, 1.8);
      ctx.restore();
    }

    // Cat Tail (Izutsumi black-white, Felix blonde)
    if (isCat) {
      const tCol = isIzutsumi ? '#24232b' : (p.tailColor || p.hair);
      const side = dir === 'right' ? -1 : 1;
      ctx.save();
      ctx.translate(cx + (dir === 'up' ? 0 : side * 14), 112 + yShift);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(side * 20, -2, side * 28, -22 + wag * 6, side * 18, -32 + wag * 6);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 9.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = tCol;
      ctx.lineWidth = 5.5;
      ctx.stroke();
      if (isIzutsumi) {
        ellipse(ctx, side * 18, -32 + wag * 6, 4.5, 4.5, '#f5f5f5', OUTLINE, 1.8);
      }
      ctx.restore();
    }

    // Back Cape (Himmel blue cape, Eisen crimson cape, Human player teal cape)
    if (p.hasCape && dir !== 'up') {
      poly(ctx, [
        [cx - 22, 86 + yShift + bob],
        [cx + 22, 86 + yShift + bob],
        [cx + 30, 126 + yShift + bob],
        [cx - 30, 126 + yShift + bob],
      ], p.cloak || '#2a64b8', OUTLINE, 2.4);
    }

    // Back Hair & Twin-tails (when facing down/side)
    const headY = 54 + yShift + bob;
    if (dir === 'down') {
      if (isFrieren || isTohru || isKanna) {
        drawTwinTail(ctx, cx - 26, headY + 2, 'left', p.hair, p.hairTip, wag);
        drawTwinTail(ctx, cx + 26, headY + 2, 'right', p.hair, p.hairTip, -wag);
        // Kanna's cute red/blue hair beads
        if (isKanna) {
          ellipse(ctx, cx - 30, headY + 14, 4.5, 4.5, '#e85a70', OUTLINE, 1.8);
          ellipse(ctx, cx + 30, headY + 14, 4.5, 4.5, '#5ca8f2', OUTLINE, 1.8);
        }
      } else if (isFern || isMarcille) {
        // Long flowing anime hair behind body
        roundRect(ctx, cx - 30, headY - 6, 60, 68, 22, p.hairShade || p.hair, OUTLINE, 2.4);
      }
    }

    // =========================================================================
    // 2. CHIBI LEGS & BOOTS
    // =========================================================================
    const footY = 122 + yShift * 0.4;
    if (dir === 'down' || dir === 'up') {
      roundRect(ctx, cx - 15, footY + Math.min(0, stepL), 11, 17, 5, p.boots || '#3b2b24');
      roundRect(ctx, cx + 4, footY + Math.min(0, stepR), 11, 17, 5, p.boots || '#3b2b24');
    } else {
      roundRect(ctx, cx - 10 + stepL, footY, 11, 17, 5, p.boots || '#3b2b24');
      roundRect(ctx, cx - 1 + stepR, footY, 11, 17, 5, p.boots || '#3b2b24');
    }

    // =========================================================================
    // 3. CHIBI BODY & ICONIC OUTFITS
    // =========================================================================
    const bodyY = 86 + yShift + bob;
    const bodyW = isDwarf ? 44 : 36;
    const bodyH = isKanna ? 32 : 38;

    // Base torso / dress / coat
    if (isTohru || isFrieren || isMarcille || isFern || isKanna || isFelix) {
      // Flared anime coat / dress / robe
      poly(ctx, [
        [cx - 16, bodyY],
        [cx + 16, bodyY],
        [cx + 25, bodyY + bodyH],
        [cx - 25, bodyY + bodyH],
      ], p.outfit, OUTLINE, 2.5);
    } else {
      roundRect(ctx, cx - bodyW / 2, bodyY, bodyW, bodyH, 10, p.outfit, OUTLINE, 2.5);
    }

    // Character-specific outfit details (when facing down)
    if (dir === 'down') {
      if (isFrieren) {
        // Striped undershirt + white gold-trimmed capelet
        roundRect(ctx, cx - 8, bodyY + 2, 16, 16, 3, '#2b2b33', OUTLINE, 1.5);
        px(ctx, cx - 7, bodyY + 6, 14, 2, '#ffffff');
        px(ctx, cx - 7, bodyY + 11, 14, 2, '#ffffff');
        // Gold trim belt & hem
        px(ctx, cx - 19, bodyY + 22, 38, 4, '#e6b83c');
        px(ctx, cx - 23, bodyY + bodyH - 5, 46, 4, '#e6b83c');
      } else if (isTohru) {
        // White frilly Maid Apron + red ribbon bow!
        poly(ctx, [
          [cx - 10, bodyY + 2],
          [cx + 10, bodyY + 2],
          [cx + 16, bodyY + bodyH - 2],
          [cx - 16, bodyY + bodyH - 2],
        ], '#ffffff', OUTLINE, 2);
        // Red maid bow
        poly(ctx, [[cx - 9, bodyY + 5], [cx, bodyY + 9], [cx - 9, bodyY + 13]], '#e03c4c', OUTLINE, 1.8);
        poly(ctx, [[cx + 9, bodyY + 5], [cx, bodyY + 9], [cx + 9, bodyY + 13]], '#e03c4c', OUTLINE, 1.8);
        ellipse(ctx, cx, bodyY + 9, 3, 3, '#ff6b78', OUTLINE, 1.5);
      } else if (isKanna) {
        // White ruffled capelet over pink dress
        poly(ctx, [
          [cx - 17, bodyY],
          [cx + 17, bodyY],
          [cx + 22, bodyY + 15],
          [cx - 22, bodyY + 15],
        ], '#ffffff', OUTLINE, 2);
        ellipse(ctx, cx, bodyY + 8, 4, 4, '#f285a2', OUTLINE, 1.6);
      } else if (isFern) {
        // White dress center peek under black mage coat
        poly(ctx, [
          [cx - 6, bodyY + 2],
          [cx + 6, bodyY + 2],
          [cx + 10, bodyY + bodyH - 1],
          [cx - 10, bodyY + bodyH - 1],
        ], '#f5f5fa', OUTLINE, 1.8);
      } else if (isHimmel) {
        // Hero gold chest trim + blue sash
        roundRect(ctx, cx - 18, bodyY + 2, 36, 7, 3, '#2a64b8', OUTLINE, 2);
        ellipse(ctx, cx - 13, bodyY + 5, 4, 4, '#f5c842', OUTLINE, 1.6);
        ellipse(ctx, cx + 13, bodyY + 5, 4, 4, '#f5c842', OUTLINE, 1.6);
        roundRect(ctx, cx - 17, bodyY + 22, 34, 5, 2, '#f5c842', OUTLINE, 1.8);
      } else if (isMarcille) {
        // White sailor/mage collar + gold ribbon
        poly(ctx, [[cx - 14, bodyY], [cx + 14, bodyY], [cx, bodyY + 14]], '#ffffff', OUTLINE, 2);
        ellipse(ctx, cx, bodyY + 10, 4, 4, '#e85a68', OUTLINE, 1.6);
      } else if (isIzutsumi) {
        // Iconic Red Scarf!
        roundRect(ctx, cx - 18, bodyY - 2, 36, 12, 5, '#c4313e', OUTLINE, 2.2);
        roundRect(ctx, cx + 6, bodyY + 6, 10, 18, 4, '#a62430', OUTLINE, 2);
      } else if (isFelix) {
        // White & yellow chest ribbon
        poly(ctx, [[cx - 12, bodyY], [cx + 12, bodyY], [cx, bodyY + 14]], '#ffffff', OUTLINE, 2);
        ellipse(ctx, cx, bodyY + 11, 4.5, 4.5, '#ffd166', OUTLINE, 1.8);
      } else if (isSenshi || isEisen) {
        // Sturdy dwarf leather belt & buckle
        roundRect(ctx, cx - 22, bodyY + 20, 44, 7, 2, '#5c381e', OUTLINE, 2);
        roundRect(ctx, cx - 6, bodyY + 19, 12, 9, 2, '#f0c446', OUTLINE, 2);
      } else {
        // Player belt
        roundRect(ctx, cx - 18, bodyY + 20, 36, 5, 2, p.accent, OUTLINE, 1.8);
      }
    }

    // Back cape when facing UP
    if (p.hasCape && dir === 'up') {
      poly(ctx, [
        [cx - 20, bodyY],
        [cx + 20, bodyY],
        [cx + 28, bodyY + bodyH + 4],
        [cx - 28, bodyY + bodyH + 4],
      ], p.cloak || '#2a64b8', OUTLINE, 2.5);
    }

    // Arms & little chibi hands
    if (dir === 'down' || dir === 'up') {
      ellipse(ctx, cx - bodyW / 2 - 4, bodyY + 16 + stepR * 0.5, 6.5, 9, p.outfit, OUTLINE, 2.2);
      ellipse(ctx, cx - bodyW / 2 - 4, bodyY + 24 + stepR * 0.5, 5, 5, p.skin, OUTLINE, 2);
      ellipse(ctx, cx + bodyW / 2 + 4, bodyY + 16 + stepL * 0.5, 6.5, 9, p.outfit, OUTLINE, 2);
      ellipse(ctx, cx + bodyW / 2 + 4, bodyY + 24 + stepL * 0.5, 5, 5, p.skin, OUTLINE, 2);
    } else {
      const armX = dir === 'left' ? cx - 4 : cx + 4;
      ellipse(ctx, armX + stepL * 0.5, bodyY + 17, 7, 10, p.outfit, OUTLINE, 2.2);
      ellipse(ctx, armX + stepL * 0.5, bodyY + 25, 5, 5, p.skin, OUTLINE, 2);
    }

    // Iconic Staffs (Frieren, Marcille, Fern)
    if (isFrieren || isMarcille || isFern) {
      const sx = dir === 'left' ? cx - 28 : cx + 29;
      const gem = isFrieren ? '#e63946' : isMarcille ? '#69d2ff' : '#b78cff';
      drawStaff(ctx, sx, bodyY + 14, gem, isFrieren);
    }

    // =========================================================================
    // 4. BIG CUTE CHIBI ANIME HEAD
    // =========================================================================
    // Elf Pointy Ears (behind/side of head)
    if (isElf) {
      if (dir === 'down' || dir === 'up') {
        poly(ctx, [[cx - 26, headY + 2], [cx - 46, headY - 4], [cx - 25, headY + 13]], p.skin, OUTLINE, 2.4);
        poly(ctx, [[cx + 26, headY + 2], [cx + 46, headY - 4], [cx + 25, headY + 13]], p.skin, OUTLINE, 2.4);
        if (isFrieren) {
          // Frieren's iconic red drop earrings!
          ellipse(ctx, cx - 32, headY + 12, 3.2, 4.2, '#e63946', OUTLINE, 1.5);
          ellipse(ctx, cx + 32, headY + 12, 3.2, 4.2, '#e63946', OUTLINE, 1.5);
        }
      } else if (dir === 'left') {
        poly(ctx, [[cx + 12, headY + 2], [cx + 34, headY - 5], [cx + 12, headY + 13]], p.skin, OUTLINE, 2.4);
      } else if (dir === 'right') {
        poly(ctx, [[cx - 12, headY + 2], [cx - 34, headY - 5], [cx - 12, headY + 13]], p.skin, OUTLINE, 2.4);
      }
    }

    // Main Chibi Head Sphere (soft rounded anime chin)
    ellipse(ctx, cx, headY, 29, 26, p.skin, OUTLINE, 2.6);

    // Izutsumi's iconic black fur facial patch on left side!
    if (isIzutsumi && dir !== 'up') {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, headY, 28, 25, 0, 0, Math.PI * 2);
      ctx.clip();
      ellipse(ctx, cx - 18, headY - 10, 18, 18, '#26252e', null, 0);
      ctx.restore();
    }

    // =========================================================================
    // 5. EXPRESSIVE ANIME FACE (Eyes, Blush, Mouth)
    // =========================================================================
    const slitEyes = isIzutsumi || isTohru;
    const sleepyEyes = isFrieren || isKanna;

    if (dir === 'down') {
      drawAnimeEye(ctx, cx - 11.5, headY + 3, p.eye, p.eyeDark, slitEyes, sleepyEyes);
      drawAnimeEye(ctx, cx + 11.5, headY + 3, p.eye, p.eyeDark, slitEyes, sleepyEyes);

      // Soft pink anime cheek blush
      ellipse(ctx, cx - 17, headY + 10, 4.5, 2.5, 'rgba(255, 130, 150, 0.52)', null, 0);
      ellipse(ctx, cx + 17, headY + 10, 4.5, 2.5, 'rgba(255, 130, 150, 0.52)', null, 0);

      // Himmel's cute mole under left eye
      if (isHimmel) {
        ellipse(ctx, cx - 14, headY + 11, 1.3, 1.3, '#3b2b2b', null, 0);
      }

      // Cute anime mouth (unless covered by huge dwarf beard)
      if (!isDwarf) {
        ctx.beginPath();
        if (isCat) {
          // Cute ":3" cat mouth!
          ctx.moveTo(cx - 4.5, headY + 13);
          ctx.quadraticCurveTo(cx - 2, headY + 16, cx, headY + 13.5);
          ctx.quadraticCurveTo(cx + 2, headY + 16, cx + 4.5, headY + 13);
        } else if (isFrieren || isKanna || isFern) {
          // Calm tiny mouth
          ctx.moveTo(cx - 3, headY + 14);
          ctx.quadraticCurveTo(cx, headY + 15.5, cx + 3, headY + 14);
        } else {
          // Cheerful anime smile
          ctx.moveTo(cx - 4.5, headY + 13);
          ctx.quadraticCurveTo(cx, headY + 18, cx + 4.5, headY + 13);
        }
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    } else if (dir === 'left') {
      drawAnimeEye(ctx, cx - 14, headY + 3, p.eye, p.eyeDark, slitEyes, sleepyEyes);
      ellipse(ctx, cx - 18, headY + 10, 4, 2.2, 'rgba(255, 130, 150, 0.5)', null, 0);
    } else if (dir === 'right') {
      drawAnimeEye(ctx, cx + 14, headY + 3, p.eye, p.eyeDark, slitEyes, sleepyEyes);
      ellipse(ctx, cx + 18, headY + 10, 4, 2.2, 'rgba(255, 130, 150, 0.5)', null, 0);
    }

    // =========================================================================
    // 6. ANIME HAIR (Bangs, Side Locks, Back Hair)
    // =========================================================================
    if (dir === 'up') {
      // Full back of head hair
      ellipse(ctx, cx, headY - 2, 31, 28, p.hair, OUTLINE, 2.6);
      if (isFern || isMarcille) {
        roundRect(ctx, cx - 28, headY + 4, 56, 56, 18, p.hair, OUTLINE, 2.5);
      } else if (isFrieren || isTohru || isKanna) {
        drawTwinTail(ctx, cx - 27, headY + 2, 'left', p.hair, p.hairTip, wag);
        drawTwinTail(ctx, cx + 27, headY + 2, 'right', p.hair, p.hairTip, -wag);
      }
    } else {
      // Hair crown cap
      ctx.beginPath();
      ctx.arc(cx, headY - 3, 30.5, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(cx + 28, headY + 10);
      ctx.lineTo(cx + 21, headY - 4);
      // Anime bangs zig-zag!
      ctx.lineTo(cx + 14, headY + 2);
      ctx.lineTo(cx + 8, headY - 8);
      ctx.lineTo(cx, headY + 3);
      ctx.lineTo(cx - 9, headY - 8);
      ctx.lineTo(cx - 15, headY + 2);
      ctx.lineTo(cx - 22, headY - 4);
      ctx.lineTo(cx - 28, headY + 10);
      ctx.closePath();
      ctx.fillStyle = p.hair;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Anime hair highlight halo
      ctx.beginPath();
      ctx.arc(cx, headY - 7, 21, Math.PI * 1.18, Math.PI * 1.82);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Side hair framing locks
      if (dir === 'down') {
        poly(ctx, [[cx - 29, headY - 4], [cx - 22, headY - 2], [cx - 23, headY + 22], [cx - 31, headY + 16]], p.hair, OUTLINE, 2.2);
        poly(ctx, [[cx + 29, headY - 4], [cx + 22, headY - 2], [cx + 23, headY + 22], [cx + 31, headY + 16]], p.hair, OUTLINE, 2.2);
      } else if (dir === 'left') {
        roundRect(ctx, cx + 2, headY - 12, 27, 36, 12, p.hair, OUTLINE, 2.4);
      } else if (dir === 'right') {
        roundRect(ctx, cx - 29, headY - 12, 27, 36, 12, p.hair, OUTLINE, 2.4);
      }

      // Fern's silver hairclip
      if (isFern && dir === 'down') {
        roundRect(ctx, cx + 13, headY - 12, 9, 4.5, 2, '#e2e8f0', OUTLINE, 1.5);
      }
      // Marcille's braided crown accent
      if (isMarcille && dir === 'down') {
        ellipse(ctx, cx - 18, headY - 20, 6, 4, '#ffe580', OUTLINE, 1.6);
        ellipse(ctx, cx + 18, headY - 20, 6, 4, '#ffe580', OUTLINE, 1.6);
      }
    }

    // =========================================================================
    // 7. SIGNATURE RACE HEADGEAR / EARS / HORNS / BEARD
    // =========================================================================

    // DWARF: Glorious thick beard + Horned Steel Helmet!
    if (isDwarf) {
      if (dir !== 'up') {
        // Fluffy sculpted dwarf beard
        const bx = dir === 'left' ? cx - 8 : dir === 'right' ? cx + 8 : cx;
        poly(ctx, [
          [bx - 22, headY + 11],
          [bx + 22, headY + 11],
          [bx + 20, headY + 34],
          [bx, headY + 46],
          [bx - 20, headY + 34],
        ], p.hair, OUTLINE, 2.5);
        // Handlebar mustache
        ellipse(ctx, bx - 8, headY + 15, 10, 5, p.hairShade || p.hair, OUTLINE, 2);
        ellipse(ctx, bx + 8, headY + 15, 10, 5, p.hairShade || p.hair, OUTLINE, 2);
      }

      // Iconic Horned Iron Helmet (Senshi / Eisen)
      ctx.beginPath();
      ctx.arc(cx, headY - 7, 31, Math.PI * 1.0, Math.PI * 2.0);
      ctx.closePath();
      ctx.fillStyle = p.helmet || '#9aa4b0';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Helmet rim + center gold band
      roundRect(ctx, cx - 32, headY - 12, 64, 7, 3, p.helmetShade || '#6d7785', OUTLINE, 2.2);
      roundRect(ctx, cx - 4, headY - 37, 8, 28, 3, p.accent || '#e6b23c', OUTLINE, 2);
      // Curved Viking/Dwarf Horns!
      poly(ctx, [[cx - 28, headY - 16], [cx - 46, headY - 24], [cx - 42, headY - 38], [cx - 33, headY - 24], [cx - 24, headY - 25]], '#f2ead0', OUTLINE, 2.3);
      poly(ctx, [[cx + 28, headY - 16], [cx + 46, headY - 24], [cx + 42, headY - 38], [cx + 33, headY - 24], [cx + 24, headY - 25]], '#f2ead0', OUTLINE, 2.3);
    }

    // CATFOLK: Cute Fluffy Anime Cat Ears!
    if (isCat) {
      const earCol = isIzutsumi ? '#26252e' : (p.earColor || p.hair);
      // Left cat ear
      poly(ctx, [[cx - 26, headY - 14], [cx - 28, headY - 40], [cx - 7, headY - 24]], earCol, OUTLINE, 2.5);
      poly(ctx, [[cx - 23, headY - 18], [cx - 24, headY - 33], [cx - 12, headY - 23]], '#f7a1b4', null, 0);
      // Right cat ear
      poly(ctx, [[cx + 26, headY - 14], [cx + 28, headY - 40], [cx + 7, headY - 24]], earCol, OUTLINE, 2.5);
      poly(ctx, [[cx + 23, headY - 18], [cx + 24, headY - 33], [cx + 12, headY - 23]], '#f7a1b4', null, 0);

      // Felix's iconic blue ear ribbons!
      if (isFelix) {
        ellipse(ctx, cx - 22, headY - 16, 6, 4, '#3898ff', OUTLINE, 1.8);
        ellipse(ctx, cx + 22, headY - 16, 6, 4, '#3898ff', OUTLINE, 1.8);
      }
    }

    // DRAGONKIN: Curved Dragon Horns + Maid Headband (Tohru)
    if (isDragon) {
      const hCol = p.horn || '#8c6239';
      const hLen = isKanna ? 14 : 22;
      // Left horn
      poly(ctx, [
        [cx - 22, headY - 18],
        [cx - 34 - (isKanna ? 0 : 8), headY - 24 - hLen * 0.6],
        [cx - 26, headY - 24 - hLen],
        [cx - 13, headY - 24],
      ], hCol, OUTLINE, 2.4);
      // Right horn
      poly(ctx, [
        [cx + 22, headY - 18],
        [cx + 34 + (isKanna ? 0 : 8), headY - 24 - hLen * 0.6],
        [cx + 26, headY - 24 - hLen],
        [cx + 13, headY - 24],
      ], hCol, OUTLINE, 2.4);

      // Tohru's white frilly maid headband
      if (isTohru) {
        roundRect(ctx, cx - 18, headY - 30, 36, 9, 4, '#ffffff', OUTLINE, 2);
      }
    }

    spriteCache.set(key, c);
    return c;
  }

  /**
   * Draw a crisp, smooth high-res chibi portrait onto the 96x96 dialogue canvas
   */
  function drawPortrait(targetCanvas, race, customColors, charId = '', mood = 'happy', isSpeaking = false, time = 0) {
    const ctx = targetCanvas.getContext('2d');
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, w, h);

    // Clean forest-dark portrait backdrop
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.65);
    grad.addColorStop(0, '#2a4231');
    grad.addColorStop(1, '#152319');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Characters that have genuine hand-drawn smiling/waving _talk.png sprites
    const hasRealTalkArt = ['himmel', 'fern', 'tohru', 'kanna'].includes(charId);
    const isBearded = charId === 'senshi' || charId === 'eisen';

    // While speaking: alternate mouth/talk frame; after speaking: hold expressive pose if happy/excited/proud
    let frameIdx = 0;
    if (hasRealTalkArt) {
      if (isSpeaking) {
        frameIdx = Math.floor(time * 6) % 2 === 0 ? 4 : 0;
      } else if (mood === 'happy' || mood === 'excited' || mood === 'proud') {
        frameIdx = 4; // holds bright open smile / wave expression when finished!
      }
    }

    const img = getChibiImage(charId, race, 'down', frameIdx);

    ctx.save();
    ctx.translate(w / 2, h / 2);

    let dw = w;
    let dh = h;
    if (img) {
      const sw = img.naturalWidth;
      const sh = img.naturalHeight;
      const cropH = Math.round(sh * 0.74);
      const scale = Math.min(w / sw, h / cropH) * 0.94;
      dw = sw * scale;
      dh = cropH * scale;
      ctx.drawImage(img, 0, 0, sw, cropH, -dw / 2, -dh / 2 + 4, dw, dh);
    } else {
      const sprite = getCharacterSprite(race, customColors, 'down', 0, charId);
      ctx.drawImage(sprite, 8, 6, 112, 112, -w / 2, -h / 2, w, h);
    }

    // --- DIRECT FACIAL ANIMATION ON THE CHARACTER'S FACE (NO EMOJIS!) ---
    const mouthY = -dh / 2 + 4 + dh * 0.615;
    const eyeY = -dh / 2 + 4 + dh * 0.51;
    const skinTone = (charId === 'izutsumi') ? '#f3f1f2' : '#fce2d0';

    // 1. LIP-SYNC MOVING MOUTH WHILE SPEAKING
    if (isSpeaking && !isBearded && !hasRealTalkArt) {
      const talkCycle = Math.floor(time * 9) % 3; // 0: closed, 1: half-open, 2: open
      if (talkCycle > 0) {
        // Cover tiny static mouth cleanly with skin tone
        ctx.fillStyle = skinTone;
        ctx.fillRect(-6, mouthY - 3, 12, 7);
        // Draw animated talking mouth
        ctx.fillStyle = '#d96b78';
        ctx.strokeStyle = '#3b242a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const ry = talkCycle === 2 ? 4.2 : 2.3;
        ctx.ellipse(0, mouthY + 1, 4.4, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 2. FACIAL EXPRESSION HELD AFTER CHAT FINISHES (AND DURING CHAT)
    if (!isSpeaking && !isBearded) {
      if (mood === 'happy' || mood === 'excited') {
        if (!hasRealTalkArt) {
          // Cute bright smile right on the character's mouth
          ctx.fillStyle = skinTone;
          ctx.fillRect(-6, mouthY - 3, 12, 7);
          ctx.fillStyle = '#e07280';
          ctx.strokeStyle = '#3b242a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, mouthY - 1, 4.8, 0.05 * Math.PI, 0.95 * Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (mood === 'flustered') {
        // Furrowed eyebrows + cute pout/wavy mouth on character's face
        ctx.strokeStyle = '#3b242a';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        // Slight furrowed brow lines above eyes
        ctx.beginPath();
        ctx.moveTo(-18, eyeY - 13);
        ctx.lineTo(-9, eyeY - 10);
        ctx.moveTo(18, eyeY - 13);
        ctx.lineTo(9, eyeY - 10);
        ctx.stroke();
        // Pouty mouth
        ctx.fillStyle = skinTone;
        ctx.fillRect(-6, mouthY - 3, 12, 7);
        ctx.beginPath();
        ctx.arc(0, mouthY + 3, 4.2, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (mood === 'proud') {
        // Confident smirk
        if (!hasRealTalkArt) {
          ctx.fillStyle = skinTone;
          ctx.fillRect(-6, mouthY - 3, 12, 7);
          ctx.strokeStyle = '#3b242a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-4, mouthY + 1);
          ctx.quadraticCurveTo(1, mouthY + 3, 5, mouthY - 1);
          ctx.stroke();
        }
      }
    }

    // Soft rosy cheek blush directly on face when blushing/shy
    if (mood === 'blush') {
      ctx.fillStyle = 'rgba(255, 110, 140, 0.38)';
      ctx.beginPath();
      ctx.ellipse(-18, mouthY - 3, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(18, mouthY - 3, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- ENVIRONMENT FOREST PROPS (Crisp Pixel/Retro Style) ---
  const envSprites = {};

  function buildEnvironmentSprites() {
    // 1. Pine Tree (32x44)
    {
      const { c, ctx } = createCanvas(32, 44);
      px(ctx, 13, 31, 6, 12, '#5c3a21');
      px(ctx, 13, 31, 2, 12, '#784e2e');
      px(ctx, 17, 31, 2, 12, '#3d2514');
      const layers = [
        { y: 24, w: 26, h: 9, c1: '#1d4d2f', c2: '#296b40' },
        { y: 17, w: 22, h: 9, c1: '#235c37', c2: '#33804c' },
        { y: 10, w: 16, h: 9, c1: '#2b6e42', c2: '#3f965a' },
        { y: 4,  w: 10, h: 7, c1: '#35854f', c2: '#52b06c' },
        { y: 1,  w: 4,  h: 4, c1: '#52b06c', c2: '#74cf88' },
      ];
      for (const l of layers) {
        const x = Math.floor((32 - l.w) / 2);
        px(ctx, x, l.y, l.w, l.h, l.c1);
        px(ctx, x + 2, l.y + 1, Math.max(2, l.w - 6), l.h - 3, l.c2);
      }
      envSprites.pine = c;
    }

    // 2. Lush Oak Tree (34x42)
    {
      const { c, ctx } = createCanvas(34, 42);
      px(ctx, 13, 26, 8, 14, '#6b4326');
      px(ctx, 13, 26, 3, 14, '#875735');
      px(ctx, 19, 26, 2, 14, '#472b17');
      px(ctx, 11, 38, 12, 3, '#57361e');
      px(ctx, 4, 10, 26, 18, '#235932');
      px(ctx, 2, 14, 30, 11, '#235932');
      px(ctx, 7, 4, 20, 10, '#2e7340');
      px(ctx, 5, 8, 22, 15, '#358548');
      px(ctx, 8, 6, 15, 11, '#49a35b');
      px(ctx, 10, 7, 8, 5, '#6ac476');
      px(ctx, 9, 15, 2, 2, '#f0c859');
      px(ctx, 22, 12, 2, 2, '#f0c859');
      envSprites.oak = c;
    }

    // 3. Glowing Elven Tree (34x44)
    {
      const { c, ctx } = createCanvas(34, 44);
      px(ctx, 14, 26, 6, 16, '#c9c2b2');
      px(ctx, 14, 26, 2, 16, '#ebe5d5');
      px(ctx, 4, 10, 26, 17, '#1f6659');
      px(ctx, 6, 5, 22, 14, '#2d8c78');
      px(ctx, 9, 6, 16, 10, '#4bb89e');
      px(ctx, 11, 8, 9, 5, '#8be8cf');
      px(ctx, 8, 14, 2, 2, '#b8fff0');
      px(ctx, 23, 11, 2, 2, '#b8fff0');
      px(ctx, 16, 18, 2, 2, '#f7e58b');
      envSprites.elfTree = c;
    }

    // 4. Mossy Rock (18x14)
    {
      const { c, ctx } = createCanvas(18, 14);
      px(ctx, 2, 4, 14, 9, '#5e666e');
      px(ctx, 4, 2, 10, 10, '#78828c');
      px(ctx, 5, 3, 6, 4, '#9aa5b0');
      px(ctx, 2, 10, 14, 3, '#444b52');
      px(ctx, 4, 2, 5, 2, '#4c994a');
      px(ctx, 10, 4, 4, 2, '#3a7d39');
      envSprites.rock = c;
    }

    // 5. Tree Stump (16x14)
    {
      const { c, ctx } = createCanvas(16, 14);
      px(ctx, 3, 5, 10, 8, '#663e22');
      px(ctx, 3, 5, 3, 8, '#825230');
      px(ctx, 2, 11, 12, 2, '#4a2c17');
      px(ctx, 3, 3, 10, 4, '#c79b6b');
      px(ctx, 5, 4, 6, 2, '#a37749');
      envSprites.stump = c;
    }

    // 6. Bush (18x14)
    {
      const { c, ctx } = createCanvas(18, 14);
      px(ctx, 2, 4, 14, 9, '#235932');
      px(ctx, 4, 2, 10, 8, '#368547');
      px(ctx, 6, 3, 6, 4, '#54b064');
      px(ctx, 5, 7, 2, 2, '#e35668');
      px(ctx, 11, 5, 2, 2, '#e35668');
      envSprites.bush = c;
    }

    // 7. Wooden Signpost (14x20)
    {
      const { c, ctx } = createCanvas(14, 20);
      px(ctx, 6, 9, 2, 10, '#5c391e');
      px(ctx, 1, 2, 12, 8, '#8c5a32');
      px(ctx, 2, 3, 10, 6, '#ab7446');
      px(ctx, 3, 4, 8, 1, '#5c391e');
      px(ctx, 3, 6, 6, 1, '#5c391e');
      envSprites.sign = c;
    }

    // 8. Campfire (2 frames, 16x16)
    for (let f = 0; f < 2; f++) {
      const { c, ctx } = createCanvas(16, 16);
      px(ctx, 2, 11, 12, 4, '#596066');
      px(ctx, 4, 10, 8, 5, '#737c85');
      px(ctx, 4, 11, 8, 2, '#5c361c');
      px(ctx, 5, 5 - f, 6, 6 + f, '#e85a1c');
      px(ctx, 6, 3 + f, 4, 7 - f, '#ff9c24');
      px(ctx, 7, 6, 2, 4, '#fff176');
      envSprites[`campfire_${f}`] = c;
    }

    // 9. Ancient Dragon Runestone (18x24)
    {
      const { c, ctx } = createCanvas(18, 24);
      px(ctx, 3, 4, 12, 19, '#494d59');
      px(ctx, 5, 2, 8, 20, '#626878');
      px(ctx, 4, 20, 10, 3, '#343740');
      px(ctx, 8, 7, 2, 8, '#ff7b3b');
      px(ctx, 6, 9, 6, 2, '#ffae42');
      px(ctx, 7, 13, 4, 1, '#ffae42');
      envSprites.runestone = c;
    }

    // 10. Dwarf Anvil (16x14)
    {
      const { c, ctx } = createCanvas(16, 14);
      px(ctx, 4, 10, 8, 3, '#3b4047');
      px(ctx, 5, 7, 6, 4, '#525963');
      px(ctx, 2, 4, 12, 4, '#707985');
      px(ctx, 3, 4, 10, 1, '#9ca7b5');
      envSprites.anvil = c;
    }

    // Helper: draw staggered pixel shingles on a roof band
    function drawShingles(ctx, x, y, w, h, base, hi, shade) {
      px(ctx, x, y, w, h, base);
      for (let ry = 0; ry < h; ry += 3) {
        const off = ((ry / 3) % 2) * 3;
        for (let rx = off; rx < w - 1; rx += 6) {
          px(ctx, x + rx, y + ry, 4, 1, hi);
          if (ry + 2 < h) px(ctx, x + rx + 1, y + ry + 2, 4, 1, shade);
        }
      }
    }

    // Helper: draw staggered cobblestone bricks
    function drawStoneWall(ctx, x, y, w, h, base, hi, mortar) {
      px(ctx, x, y, w, h, mortar);
      for (let ry = 1; ry < h - 1; ry += 4) {
        const off = ((Math.floor(ry / 4)) % 2) * 4;
        for (let rx = 1 + off; rx < w - 2; rx += 8) {
          const bw = Math.min(6, w - rx - 1);
          if (bw > 1) {
            px(ctx, x + rx, y + ry, bw, 3, base);
            px(ctx, x + rx, y + ry, bw, 1, hi);
          }
        }
      }
    }

    // 11. Dwarf Forge House / Rumah Penempa Besi (80x72 16-bit JRPG Pixel Art!)
    {
      const { c, ctx } = createCanvas(80, 72);
      const OUT = '#1c130e';

      // Stone chimney on right with subtle pixel smoke
      px(ctx, 59, 6, 11, 24, OUT);
      drawStoneWall(ctx, 60, 7, 9, 22, '#69707a', '#858e9c', '#3d4147');
      px(ctx, 58, 5, 13, 3, '#3d4147');
      px(ctx, 59, 5, 11, 1, '#9ca6b5');
      // Soft smoke puffs
      px(ctx, 62, 1, 5, 3, 'rgba(220,226,232,0.7)');
      px(ctx, 66, 0, 4, 2, 'rgba(220,226,232,0.45)');

      // Crisp outlined pitched shingle roof
      px(ctx, 18, 8, 44, 5, OUT);
      px(ctx, 12, 13, 56, 6, OUT);
      px(ctx, 6, 19, 68, 7, OUT);
      px(ctx, 3, 26, 74, 8, OUT);

      drawShingles(ctx, 19, 9, 42, 4, '#b54d35', '#cf6348', '#8a3422');
      drawShingles(ctx, 13, 14, 54, 5, '#9e3f2a', '#ba543c', '#752b1b');
      drawShingles(ctx, 7, 20, 66, 6, '#873320', '#a3442e', '#5e2012');
      drawShingles(ctx, 4, 27, 72, 5, '#732919', '#8f3926', '#4a180d');
      // Wooden roof ridge & eave trim
      px(ctx, 18, 8, 44, 2, '#5e381f');
      px(ctx, 3, 32, 74, 3, '#3b2111');
      px(ctx, 4, 32, 72, 1, '#8c5a32');

      // Main house body outline + shadow under eave
      px(ctx, 8, 35, 64, 34, OUT);
      drawStoneWall(ctx, 9, 36, 62, 32, '#8a8275', '#a69e90', '#544e46');
      px(ctx, 9, 35, 62, 3, 'rgba(0,0,0,0.38)'); // eave drop shadow!

      // Timber half-beam framing (authentic medieval blacksmith look)
      px(ctx, 9, 36, 4, 32, '#4f2f18');
      px(ctx, 10, 36, 1, 32, '#734726');
      px(ctx, 67, 36, 4, 32, '#4f2f18');
      px(ctx, 68, 36, 1, 32, '#734726');
      px(ctx, 27, 36, 3, 32, '#4f2f18');
      px(ctx, 50, 36, 3, 32, '#4f2f18');
      px(ctx, 9, 64, 62, 4, '#47433e'); // stone plinth
      px(ctx, 9, 64, 62, 1, '#6e6860');

      // Glowing multi-pane forge windows with wooden shutters (Left & Right)
      for (const wx of [15, 55]) {
        px(ctx, wx - 1, 44, 12, 13, OUT);
        px(ctx, wx, 45, 10, 11, '#54321a'); // frame
        px(ctx, wx + 1, 46, 8, 9, '#e87a1c'); // warm glow
        px(ctx, wx + 2, 47, 6, 6, '#ffc847');
        px(ctx, wx + 3, 47, 2, 3, '#fff5b8');
        // Window mullions
        px(ctx, wx + 4, 46, 2, 9, '#422512');
        px(ctx, wx + 1, 50, 8, 1, '#422512');
        // Stone windowsill
        px(ctx, wx - 2, 56, 14, 2, '#5c564e');
        px(ctx, wx - 2, 56, 14, 1, '#9c9488');
      }

      // Iron-banded arched oak door (center)
      px(ctx, 32, 44, 16, 24, OUT);
      px(ctx, 33, 45, 14, 23, '#543018');
      px(ctx, 34, 46, 12, 21, '#784623');
      // Wood plank seams & iron hinges
      px(ctx, 37, 46, 1, 21, '#543018');
      px(ctx, 42, 46, 1, 21, '#543018');
      px(ctx, 34, 51, 12, 2, '#3d424a'); // iron band 1
      px(ctx, 34, 61, 12, 2, '#3d424a'); // iron band 2
      px(ctx, 43, 55, 2, 3, '#f4c857');  // brass ring handle
      // Stone doorstep
      px(ctx, 30, 68, 20, 3, '#54504a');
      px(ctx, 31, 68, 18, 1, '#8c857b');

      envSprites.forgeHouse = c;
    }

    // 12. Glowing Project Book Pedestal (20x24)
    {
      const { c, ctx } = createCanvas(20, 24);
      px(ctx, 5, 18, 10, 5, '#2b180c');
      px(ctx, 6, 19, 8, 3, '#693d1f');
      px(ctx, 7, 10, 6, 9, '#2b180c');
      px(ctx, 8, 10, 4, 9, '#824e29');
      px(ctx, 2, 7, 16, 5, '#2b180c');
      px(ctx, 3, 8, 14, 3, '#9c6035');
      // Open golden-edged leather book
      px(ctx, 1, 2, 18, 7, '#2b180c');
      px(ctx, 2, 3, 16, 5, '#6e2824');
      px(ctx, 3, 3, 6, 4, '#fff7e0');
      px(ctx, 11, 3, 6, 4, '#fff7e0');
      px(ctx, 9, 3, 2, 5, '#e0b13b');
      px(ctx, 4, 4, 4, 1, '#9c8663');
      px(ctx, 12, 4, 4, 1, '#9c8663');
      px(ctx, 4, 6, 3, 1, '#9c8663');
      px(ctx, 12, 6, 3, 1, '#9c8663');
      envSprites.bookPedestal = c;
    }

    // 13. Elven Living-Tree Sanctuary / Rumah Elf Baru (80x74)
    {
      const { c, ctx } = createCanvas(80, 74);
      const OUT = '#10251f';

      // Wide organic canopy with branching crown
      px(ctx, 25, 2, 30, 7, OUT);
      px(ctx, 15, 8, 50, 8, OUT);
      px(ctx, 7, 15, 66, 11, OUT);
      px(ctx, 3, 23, 74, 10, OUT);
      px(ctx, 24, 3, 32, 5, '#3a9c82');
      px(ctx, 16, 9, 48, 7, '#2d806c');
      px(ctx, 9, 16, 62, 9, '#1f6858');
      px(ctx, 5, 24, 70, 7, '#174f42');
      px(ctx, 29, 4, 18, 3, '#72dec4');
      px(ctx, 18, 11, 25, 3, '#55c7ab');
      px(ctx, 47, 13, 18, 3, '#55c7ab');

      // Branches and glowing leaves
      px(ctx, 7, 11, 20, 3, OUT);
      px(ctx, 53, 10, 20, 3, OUT);
      px(ctx, 10, 8, 3, 8, OUT);
      px(ctx, 66, 7, 3, 10, OUT);
      const leaves = [
        [12, 13, '#b8fff0'], [20, 7, '#ffe885'], [38, 5, '#b8fff0'],
        [56, 8, '#ffe885'], [66, 14, '#b8fff0'], [31, 21, '#99f6e4'],
        [49, 23, '#ffe885'], [14, 24, '#b8fff0'],
      ];
      for (const [lx, ly, col] of leaves) {
        px(ctx, lx, ly, 4, 3, col);
        px(ctx, lx + 1, ly - 1, 2, 5, col);
      }

      // Living wooden walls shaped around the central trunk
      px(ctx, 12, 31, 56, 38, OUT);
      px(ctx, 14, 32, 52, 36, '#6f5138');
      px(ctx, 17, 33, 46, 34, '#8a6547');
      px(ctx, 25, 34, 30, 33, '#4b3428');
      px(ctx, 29, 35, 22, 32, '#6f5138');
      px(ctx, 13, 35, 5, 29, '#2c553c');
      px(ctx, 62, 35, 5, 29, '#2c553c');
      px(ctx, 14, 43, 3, 14, '#55c7ab');
      px(ctx, 64, 40, 3, 17, '#55c7ab');

      // Curved crystal doorway
      px(ctx, 29, 39, 22, 30, OUT);
      px(ctx, 31, 40, 18, 29, '#d9b14c');
      px(ctx, 33, 42, 14, 27, '#173831');
      px(ctx, 35, 44, 10, 24, '#22594d');
      px(ctx, 37, 47, 6, 19, '#6ef2df');
      px(ctx, 39, 49, 2, 12, '#e6fffb');

      // Root staircase and mossy base
      px(ctx, 25, 68, 30, 3, OUT);
      px(ctx, 23, 70, 34, 3, '#6f5138');
      px(ctx, 26, 71, 28, 2, '#a07b58');
      px(ctx, 18, 69, 9, 3, '#2f805e');
      px(ctx, 53, 69, 9, 3, '#2f805e');

      envSprites.elfSanctuary = c;
    }

    // 14. Catfolk Riverside Fishing Cabin / Gubuk Pemancing (80x72 16-bit JRPG Pixel Art!)
    {
      const { c, ctx } = createCanvas(80, 72);
      const OUT = '#21140c';

      // Cozy curved riverside wooden-shingle roof with cute cat-ear dormers
      px(ctx, 16, 4, 9, 8, OUT);
      px(ctx, 17, 5, 7, 6, '#873d6d');
      px(ctx, 19, 7, 3, 4, '#f29eb0');
      px(ctx, 55, 4, 9, 8, OUT);
      px(ctx, 56, 5, 7, 6, '#873d6d');
      px(ctx, 58, 7, 3, 4, '#f29eb0');

      px(ctx, 14, 10, 52, 6, OUT);
      px(ctx, 8, 16, 64, 7, OUT);
      px(ctx, 3, 23, 74, 9, OUT);

      drawShingles(ctx, 15, 11, 50, 5, '#9c4c83', '#b8639d', '#73315e');
      drawShingles(ctx, 9, 17, 62, 6, '#853c6e', '#a15087', '#5e254c');
      drawShingles(ctx, 4, 24, 72, 6, '#6e2e5a', '#8a4073', '#4a1b3b');
      px(ctx, 3, 30, 74, 3, '#472814');
      px(ctx, 4, 30, 72, 1, '#d9a441');

      // Warm horizontal wood-plank cabin body
      px(ctx, 8, 33, 64, 34, OUT);
      for (let py = 34; py < 66; py += 4) {
        px(ctx, 9, py, 62, 3, '#c4935e');
        px(ctx, 9, py, 62, 1, '#d9ab77');
        px(ctx, 9, py + 3, 62, 1, '#8c6135');
      }
      px(ctx, 9, 33, 62, 3, 'rgba(0,0,0,0.32)'); // roof shadow
      // Corner log posts
      px(ctx, 9, 34, 4, 32, '#6e4323');
      px(ctx, 67, 34, 4, 32, '#6e4323');

      // Warm Glowing Hanging Paper Lanterns on porch eaves
      for (const lx of [15, 60]) {
        px(ctx, lx + 2, 33, 1, 3, OUT);
        px(ctx, lx, 36, 5, 7, OUT);
        px(ctx, lx + 1, 37, 3, 5, '#ffd166');
        px(ctx, lx + 2, 38, 1, 3, '#fff9d6');
      }

      // Cozy round-top riverside windows
      for (const wx of [16, 55]) {
        px(ctx, wx - 1, 45, 11, 10, OUT);
        px(ctx, wx, 46, 9, 8, '#59341b');
        px(ctx, wx + 1, 47, 7, 6, '#ffe49e');
        px(ctx, wx + 4, 47, 1, 6, '#59341b');
        px(ctx, wx + 1, 50, 7, 1, '#59341b');
      }

      // Wooden Door (center)
      px(ctx, 33, 44, 14, 22, OUT);
      px(ctx, 34, 45, 12, 21, '#7a4724');
      px(ctx, 35, 46, 10, 19, '#965a30');
      px(ctx, 39, 46, 1, 19, '#693c1d');
      px(ctx, 43, 55, 2, 2, '#ffd166');

      // Wooden Fisherman's Porch Deck & Leaning Fishing Rod + Fish Barrel!
      px(ctx, 6, 65, 68, 6, OUT);
      px(ctx, 7, 66, 66, 4, '#8c5a32');
      px(ctx, 7, 66, 66, 1, '#b57b4a');
      // Fish barrel on left porch
      px(ctx, 11, 57, 8, 9, OUT);
      px(ctx, 12, 58, 6, 7, '#7d4d27');
      px(ctx, 12, 60, 6, 1, '#474c54');
      px(ctx, 12, 63, 6, 1, '#474c54');
      px(ctx, 14, 56, 3, 2, '#ff9f43'); // fish tail poking out!
      // Leaning fishing rod on right porch
      px(ctx, 63, 48, 2, 18, '#543016');
      px(ctx, 62, 46, 2, 4, '#8c5a32');

      envSprites.catfolkHut = c;
    }

    // 15. Dragon Fire Shrine / Kuil Api Naga (80x74 16-bit JRPG Pagoda Pixel Art!)
    {
      const { c, ctx } = createCanvas(80, 74);
      const OUT = '#140c0f';

      // Sweeping upturned golden dragon-horn roof finials
      px(ctx, 13, 3, 7, 8, OUT);
      px(ctx, 14, 4, 5, 6, '#e8b948');
      px(ctx, 12, 2, 4, 4, '#fff0a6');
      px(ctx, 60, 3, 7, 8, OUT);
      px(ctx, 61, 4, 5, 6, '#e8b948');
      px(ctx, 64, 2, 4, 4, '#fff0a6');

      // Tiered Crimson Pagoda Roof with upturned corners
      px(ctx, 18, 8, 44, 7, OUT);
      px(ctx, 10, 15, 60, 8, OUT);
      px(ctx, 3, 23, 74, 10, OUT);
      // Upturned roof eaves tips
      px(ctx, 1, 21, 5, 5, OUT);
      px(ctx, 2, 22, 3, 3, '#e8b948');
      px(ctx, 74, 21, 5, 5, OUT);
      px(ctx, 75, 22, 3, 3, '#e8b948');

      drawShingles(ctx, 19, 9, 42, 5, '#b82e35', '#d9484f', '#821c21');
      drawShingles(ctx, 11, 16, 58, 6, '#992228', '#ba363d', '#6b1418');
      drawShingles(ctx, 4, 24, 72, 6, '#7a191e', '#99262c', '#4f0d10');
      px(ctx, 3, 30, 74, 3, '#e8b948'); // golden roof trim
      px(ctx, 4, 30, 72, 1, '#fff0a6');

      // Dark Basalt-Obsidian Temple Body
      px(ctx, 9, 33, 62, 35, OUT);
      drawStoneWall(ctx, 10, 34, 60, 33, '#3c3e4d', '#505366', '#21222b');
      px(ctx, 10, 33, 60, 3, 'rgba(0,0,0,0.45)');

      // Carved Obsidian Pillars with Glowing Magma Runes
      for (const pxCol of [11, 63]) {
        px(ctx, pxCol, 34, 6, 33, '#4c4f61');
        px(ctx, pxCol + 2, 39, 2, 18, '#ff7b3b');
        px(ctx, pxCol + 2, 42, 2, 5, '#ffe066');
      }

      // Twin Stone Fire Braziers flanking the shrine doorway
      for (const bx of [21, 53]) {
        px(ctx, bx, 55, 6, 11, '#262730');
        px(ctx, bx - 1, 53, 8, 4, '#505366');
        px(ctx, bx, 47, 6, 7, '#e85a1c');
        px(ctx, bx + 1, 45, 4, 7, '#ffa928');
        px(ctx, bx + 2, 48, 2, 4, '#fff59d');
      }

      // Grand Crimson-Gold Arched Shrine Portal
      px(ctx, 31, 43, 18, 25, OUT);
      px(ctx, 32, 44, 16, 24, '#e8b948');
      px(ctx, 34, 46, 12, 22, '#1f1215');
      px(ctx, 36, 49, 8, 15, '#c43714');
      px(ctx, 38, 52, 4, 9, '#ff9c33');
      px(ctx, 39, 54, 2, 5, '#fff59d');

      // Carved Obsidian Steps
      px(ctx, 27, 68, 26, 2, '#505366');
      px(ctx, 24, 70, 32, 3, '#383a47');
      px(ctx, 24, 70, 32, 1, '#686c82');

      envSprites.dragonShrine = c;
    }
  }

  buildEnvironmentSprites();

  return {
    getCharacterSprite,
    getChibiImage,
    getSitImage,
    drawPortrait,
    envSprites,
  };
})();
