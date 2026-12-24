// ============================================================================
// Rimba Pixel — Main 2D Top-Down RPG Engine, Renderer, Audio & UI Controller
// ============================================================================

(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mctx = minimapCanvas.getContext('2d');

  // UI elements
  const zoneNameEl = document.getElementById('zone-name');
  const fishCountEl = document.getElementById('fish-count');
  const raceSelectEl = document.getElementById('player-race-select');
  const btnQuickCv = document.getElementById('btn-quick-cv');
  const btnBook = document.getElementById('btn-book');
  const btnZoom = document.getElementById('btn-zoom');
  const sceneFade = document.getElementById('scene-fade');
  const btnTime = document.getElementById('btn-time');
  const btnBgm = document.getElementById('btn-bgm');
  const btnSound = document.getElementById('btn-sound');
  const btnRoster = document.getElementById('btn-roster');
  const interactHint = document.getElementById('interact-hint');
  const hintNpcName = document.getElementById('hint-npc-name');
  const fishingUi = document.getElementById('fishing-ui');
  const fishingStatus = document.getElementById('fishing-status');
  const fishingTrack = document.getElementById('fishing-track');
  const fishingZone = document.getElementById('fishing-zone');
  const fishingCursor = document.getElementById('fishing-cursor');
  const activityToast = document.getElementById('activity-toast');

  // Dialogue UI
  const dialogueBox = document.getElementById('dialogue-box');
  const portraitCanvas = document.getElementById('portrait-canvas');
  const dialogueRaceBadge = document.getElementById('dialogue-race-badge');
  const dialogueName = document.getElementById('dialogue-name');
  const dialogueTitle = document.getElementById('dialogue-title');
  const dialogueText = document.getElementById('dialogue-text');
  const dialogueChoices = document.getElementById('dialogue-choices');
  const dialogueClose = document.getElementById('dialogue-close');

  // Roster UI
  const rosterPanel = document.getElementById('roster-panel');
  const rosterClose = document.getElementById('roster-close');
  const rosterList = document.getElementById('roster-list');

  // --- Retro 8-bit Web Audio SFX ---
  let sfxEnabled = true;
  let audioCtx = null;

  function playBlip(freq = 440, duration = 0.05, type = 'square', vol = 0.04) {
    if (!sfxEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio errors if blocked by browser policy
    }
  }

  // --- Player State ---
  const T = WorldMap.TILE_SIZE;
  const player = {
    x: 17.8 * T,
    y: 14.8 * T,
    dir: 'down',
    race: 'human',
    charId: 'himmel',
    colors: {},
    speed: 148,
    sprintMult: 1.55,
    animTimer: 0,
    animFrame: 0,
    isMoving: false,
  };

  // --- Camera State ---
  const ZOOM_LEVELS = [
    { scale: 0.40, label: '🔍 Jauh' },
    { scale: 0.28, label: '🔍 Sangat Jauh' },
    { scale: 0.55, label: '🔍 Sedang' },
    { scale: 0.75, label: '🔍 Dekat' },
  ];
  let zoomIdx = 0; // Default: 40% (lebih tajam & luas)
  let currentZoom = ZOOM_LEVELS[zoomIdx].scale;
  let targetZoom = currentZoom;
  const camera = { x: 0, y: 0, w: 800, h: 600 };

  // --- Time of Day ---
  const TIME_MODES = [
    { id: 'day', label: '☀️ Siang', tint: null },
    { id: 'dusk', label: '🌅 Sore', tint: 'rgba(214, 110, 45, 0.20)' },
    { id: 'night', label: '🌙 Malam', tint: 'rgba(12, 20, 48, 0.52)' },
  ];
  let timeModeIdx = 0;

  // --- Ambient Forest Particles (Fireflies / Pollen) ---
  const particles = Array.from({ length: 42 }, () => ({
    x: Math.random() * WorldMap.WIDTH,
    y: Math.random() * WorldMap.HEIGHT,
    vx: (Math.random() - 0.5) * 18,
    vy: (Math.random() - 0.5) * 14,
    phase: Math.random() * Math.PI * 2,
    size: 2 + Math.floor(Math.random() * 2),
  }));

  // --- Input State ---
  const keys = new Set();
  const touchDirs = new Set();

  // --- Dialogue State ---
  let activeDialogueNpc = null;
  let activeDialogueMood = 'happy';
  let pendingDialogueAction = null;
  let isDialogueTyping = false;
  let nearestNpc = null;
  let nearbyStump = null;
  let nearbyWater = null;
  let nearbyForgeDoor = null;
  let nearbyElfDoor = null;
  let nearbyCatfolkDoor = null;
  let nearbyDragonDoor = null;
  let nearbyCookingStation = null;
  let nearbyForgeStation = null;
  let nearbyDragonArena = null;
  let nearbyBookPedestal = false;
  let nearbyElfPedestal = null;
  let nearbyCatfolkBoard = false;
  let nearbyDragonAltar = false;
  let nearbyExitDoor = false;
  let typewriterTimer = null;

  // --- Scene System: 'forest' | 'forge' | 'elf' | 'catfolk' | 'dragon' ---
  let currentScene = 'forest';
  let isTransitioning = false;
  let outdoorReturnPos = { x: 7.5 * T, y: 11.4 * T };

  const CATFOLK_ROOM = {
    w: 624, h: 432, wallTop: 92, padX: 44, padBottom: 38,
    boardX: 312, boardY: 205, exitX: 312, exitY: 386,
  };

  const DRAGON_ROOM = {
    w: 640, h: 440, wallTop: 94, padX: 46, padBottom: 40,
    altarX: 320, altarY: 205, exitX: 320, exitY: 392,
  };

  const ELF_ROOM = {
    w: 640,
    h: 440,
    wallTop: 94,
    padX: 46,
    padBottom: 40,
    exitX: 320,
    exitY: 392,
    pedestals: [
      { x: 165, y: 215, page: 1, label: 'PROYEK 1' },
      { x: 320, y: 185, page: 2, label: 'PROYEK 2' },
      { x: 475, y: 215, page: 3, label: 'PROYEK 3' },
    ],
  };

  const FORGE_ROOM = {
    w: 624,
    h: 432,
    wallTop: 92,
    padX: 44,
    padBottom: 38,
    bookX: 420,
    bookY: 210,
    anvilX: 165,
    anvilY: 235,
    furnaceX: 145,
    furnaceY: 130,
    exitX: 312,
    exitY: 386,
  };

  function fadeSceneTo(targetScene) {
    if (isTransitioning) return;
    isTransitioning = true;
    sceneFade.classList.add('active');
    playBlip(440, 0.08, 'triangle', 0.05);

    setTimeout(() => {
      if (targetScene === 'forge') {
        outdoorReturnPos = { x: player.x, y: Math.max(player.y, 11.2 * T) };
        currentScene = 'forge';
        player.x = FORGE_ROOM.exitX;
        player.y = FORGE_ROOM.exitY - 36;
        player.dir = 'up';
        zoneNameEl.textContent = 'Rumah Penempa — Profile & Buku';
        showToast('Selamat datang di Rumah Penempa! Dekati Meja Buku untuk melihat profil & karya.', 3200);
      } else if (targetScene === 'elf') {
        outdoorReturnPos = { x: player.x, y: Math.max(player.y, 5.5 * T) };
        currentScene = 'elf';
        player.x = ELF_ROOM.exitX;
        player.y = ELF_ROOM.exitY - 36;
        player.dir = 'up';
        zoneNameEl.textContent = 'Altar Suci Elf — Galeri Proyek';
        showToast('Selamat datang di Altar Suci Elf! Pilih salah satu Pedestal Proyek untuk membukanya.', 3400);
      } else if (targetScene === 'catfolk') {
        outdoorReturnPos = { x: player.x, y: Math.max(player.y, 11.4 * T) };
        currentScene = 'catfolk';
        player.x = CATFOLK_ROOM.exitX;
        player.y = CATFOLK_ROOM.exitY - 36;
        player.dir = 'up';
        zoneNameEl.textContent = 'Gubuk Catfolk — Skill & Pengalaman';
        showToast('Selamat datang di Gubuk Catfolk! Dekati Meja Skill untuk melihat keahlian & pengalaman.', 3400);
      } else if (targetScene === 'dragon') {
        outdoorReturnPos = { x: player.x, y: Math.min(player.y, 21.4 * T) };
        currentScene = 'dragon';
        player.x = DRAGON_ROOM.exitX;
        player.y = DRAGON_ROOM.exitY - 36;
        player.dir = 'up';
        zoneNameEl.textContent = 'Kuil Api Naga — Kontak & Kolaborasi';
        showToast('Selamat datang di Kuil Api Naga! Dekati Meja Kontak untuk terhubung dengan Rafli.', 3400);
      } else {
        currentScene = 'forest';
        player.x = outdoorReturnPos.x;
        player.y = outdoorReturnPos.y;
        player.dir = 'down';
        zoneNameEl.textContent = WorldMap.getZoneName(player.x, player.y);
      }
      setTimeout(() => {
        sceneFade.classList.remove('active');
        isTransitioning = false;
      }, 120);
    }, 260);
  }

  // Live player activity memory so NPC conversations dynamically react to what you did!
  const worldMemory = {
    totalFishCaught: 0,
    hasSatByFire: false,
    lastTalkedNpc: null,
    timesTalked: {},
    timeMode: 'day',
    currentZone: 'Alun-Alun Hutan',
  };

  // --- Cozy Activities State (Sitting & Fishing) ---
  let fishCount = 0;
  let recentFishTimer = 0;
  let sittingStump = null;
  let sitCampfire = null;
  let sitAnimProgress = 1;
  let sitFromPos = null;
  let standReturnPos = null;
  let toastTimer = null;

  const SAVE_KEY = 'rimba-pixel-save-v1';

  function saveProgress() {
    const saveData = {
      version: 1,
      player: {
        x: player.x,
        y: player.y,
        dir: player.dir,
        race: player.race,
        charId: player.charId,
      },
      currentScene,
      outdoorReturnPos,
      zoomIdx,
      timeModeIdx,
      fishCount,
      worldMemory,
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (error) {
      console.error('Gagal menyimpan progress:', error);
    }
  }

  function loadProgress() {
    let rawSave;
    try {
      rawSave = localStorage.getItem(SAVE_KEY);
    } catch (error) {
      console.error('Gagal membaca progress:', error);
      return false;
    }

    if (!rawSave) return false;

    let data;
    try {
      data = JSON.parse(rawSave);
    } catch (error) {
      console.error('Data progress rusak:', error);
      return false;
    }

    const validPosition = (pos) =>
      pos && Number.isFinite(pos.x) && Number.isFinite(pos.y);
    const validScenes = ['forest', 'forge', 'elf', 'catfolk', 'dragon'];
    if (
      !data ||
      data.version !== 1 ||
      !validPosition(data.player) ||
      !validPosition(data.outdoorReturnPos) ||
      !validScenes.includes(data.currentScene)
    ) {
      return false;
    }

    player.x = data.player.x;
    player.y = data.player.y;
    player.dir = typeof data.player.dir === 'string' ? data.player.dir : 'down';
    player.race = typeof data.player.race === 'string' ? data.player.race : 'human';
    player.charId = typeof data.player.charId === 'string' ? data.player.charId : 'himmel';
    currentScene = data.currentScene;
    outdoorReturnPos = data.outdoorReturnPos;

    if (Number.isInteger(data.zoomIdx) && data.zoomIdx >= 0 && data.zoomIdx < ZOOM_LEVELS.length) {
      zoomIdx = data.zoomIdx;
      currentZoom = targetZoom = ZOOM_LEVELS[zoomIdx].scale;
      btnZoom.textContent = ZOOM_LEVELS[zoomIdx].label;
    }

    if (Number.isInteger(data.timeModeIdx) && data.timeModeIdx >= 0 && data.timeModeIdx < TIME_MODES.length) {
      timeModeIdx = data.timeModeIdx;
      btnTime.textContent = TIME_MODES[timeModeIdx].label;
    }

    if (Number.isInteger(data.fishCount) && data.fishCount >= 0) {
      fishCount = data.fishCount;
      updateFishUI();
    }

    if (data.worldMemory && typeof data.worldMemory === 'object') {
      if (Number.isInteger(data.worldMemory.totalFishCaught) && data.worldMemory.totalFishCaught >= 0) {
        worldMemory.totalFishCaught = data.worldMemory.totalFishCaught;
      }
      worldMemory.hasSatByFire = Boolean(data.worldMemory.hasSatByFire);
      if (data.worldMemory.timesTalked && typeof data.worldMemory.timesTalked === 'object') {
        worldMemory.timesTalked = data.worldMemory.timesTalked;
      }
      if (data.worldMemory.lastTalkedNpc && typeof data.worldMemory.lastTalkedNpc === 'object') {
        worldMemory.lastTalkedNpc = data.worldMemory.lastTalkedNpc;
      }
    }

    const raceValue = `${player.race}:${player.charId}`;
    if (Array.from(raceSelectEl.options).some((option) => option.value === raceValue)) {
      raceSelectEl.value = raceValue;
    }

    const sceneLabels = {
      forest: WorldMap.getZoneName(player.x, player.y),
      forge: 'Rumah Penempa — Profile & Buku',
      elf: 'Altar Suci Elf — Galeri Proyek',
      catfolk: 'Gubuk Catfolk — Skill & Pengalaman',
      dragon: 'Kuil Api Naga — Kontak & Kolaborasi',
    };
    zoneNameEl.textContent = sceneLabels[currentScene];
    worldMemory.timeMode = TIME_MODES[timeModeIdx].id;
    worldMemory.currentZone = sceneLabels[currentScene];
    showToast('Progress terakhir dimuat!', 2600);
    return true;
  }

  // Fish handing-over arc animation (player hand -> NPC hand)
  const fishGiftAnim = {
    active: false,
    timer: 0,
    duration: 0.45,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
  };

  const FISH_TYPES = [
    'Ikan Mas Rimba',
    'Salmon Sungai Timur',
    'Ikan Pelangi Elf',
    'Lele Batu Kurcaci',
    'Ikan Koi Naga',
  ];

  const fishing = {
    active: false,
    phase: 'idle', // 'windup' | 'cast' | 'waiting' | 'bite' | 'reel'
    phaseTimer: 0,
    targetX: 0,
    targetY: 0,
    waitTimer: 0,
    cursorPos: 0,
    cursorDir: 1,
    cursorSpeed: 1.45,
    zoneStart: 0.36,
    zoneWidth: 0.28,
    caughtFishName: '',
    splashes: [], // water splash droplets when bobber hits water or fish bites
  };

  function spawnWaterSplash(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * (0.15 + Math.random() * 0.7);
      const sp = 38 + Math.random() * 54;
      fishing.splashes.push({
        x: x + (Math.random() - 0.5) * 8,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 15,
        life: 0.45 + Math.random() * 0.25,
      });
    }
  }

  function showToast(msg, duration = 2600) {
    if (toastTimer) clearTimeout(toastTimer);
    activityToast.textContent = msg;
    activityToast.classList.remove('hidden');
    toastTimer = setTimeout(() => {
      activityToast.classList.add('hidden');
    }, duration);
  }

  function interactWithOutdoorStation(type) {
    if (type === 'stove') {
      showToast('Senshi sedang menyiapkan sup hangat di dapur!');
      playBlip(560, 0.09, 'triangle', 0.05);
    } else if (type === 'forgeStation') {
      showToast('Eisen sedang menempa senjata di meja tempa!');
      playBlip(300, 0.11, 'square', 0.05);
    } else if (type === 'dragonArena') {
      showToast('Arena Latihan Naga — Tohru sedang berlatih api!');
      playBlip(720, 0.09, 'sawtooth', 0.05);
    }
  }

  function handleNearbyOutdoorStation() {
    if (nearbyCookingStation) {
      interactWithOutdoorStation('stove');
      return true;
    }
    if (nearbyForgeStation) {
      interactWithOutdoorStation('forgeStation');
      return true;
    }
    if (nearbyDragonArena) {
      interactWithOutdoorStation('dragonArena');
      return true;
    }
    return false;
  }

  function updateFishUI() {
    if (fishCountEl) fishCountEl.textContent = String(fishCount);
  }

  function sitOnStump(stump) {
    standReturnPos = { x: player.x, y: player.y };
    sitFromPos = { x: player.x, y: player.y };
    sittingStump = stump;
    sitAnimProgress = 0;
    player.isMoving = false;
    player.animFrame = 0;
    worldMemory.hasSatByFire = true;

    // Face nearest campfire if one is nearby
    const camp = WorldMap.props.find((p) => p.type === 'campfire' && Math.hypot(p.x - stump.x, p.y - stump.y) < 180);
    sitCampfire = camp || null;
    if (camp) {
      const dx = camp.x - stump.x;
      const dy = camp.y - stump.y;
      player.dir = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
    } else {
      player.dir = 'down';
    }
    playBlip(420, 0.06, 'sine', 0.04);
    showToast(
      fishCount > 0
        ? 'Duduk santai sambil memanggang ikan di api unggun! Tekan WASD/E untuk berdiri.'
        : 'Duduk santai menghangatkan badan di api unggun. Tekan WASD/E untuk berdiri.'
    );
  }

  function standUpFromStump() {
    if (!sittingStump) return;
    if (standReturnPos) {
      player.x = standReturnPos.x;
      player.y = standReturnPos.y;
    }
    sittingStump = null;
    sitCampfire = null;
    sitFromPos = null;
    standReturnPos = null;
    sitAnimProgress = 1;
    playBlip(480, 0.05, 'sine', 0.04);
  }

  function startFishing(waterSpot) {
    fishing.active = true;
    fishing.phase = 'windup';
    fishing.phaseTimer = 0.24;
    fishing.targetX = waterSpot.x;
    fishing.targetY = waterSpot.y;
    fishing.waitTimer = 1.6 + Math.random() * 2.0;
    fishing.cursorPos = 0.05;
    fishing.cursorDir = 1;
    fishing.zoneWidth = 0.28;
    fishing.zoneStart = 0.22 + Math.random() * 0.48;
    fishing.caughtFishName = '';

    // Turn player toward the water
    const dx = waterSpot.x - player.x;
    const dy = waterSpot.y - player.y;
    player.dir = Math.abs(dx) > Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
    player.isMoving = false;
    player.animFrame = 0;

    fishingStatus.textContent = 'Melempar umpan ke sungai...';
    fishingTrack.classList.add('hidden');
    fishingZone.style.left = `${fishing.zoneStart * 100}%`;
    fishingZone.style.width = `${fishing.zoneWidth * 100}%`;
    fishingUi.classList.remove('hidden');
    interactHint.classList.add('hidden');
    playBlip(320, 0.06, 'triangle', 0.05);
  }

  function stopFishing() {
    fishing.active = false;
    fishing.phase = 'idle';
    fishingUi.classList.add('hidden');
  }

  function reelFishing() {
    if (!fishing.active) return;
    if (fishing.phase === 'windup' || fishing.phase === 'cast' || fishing.phase === 'reel') return;
    if (fishing.phase === 'waiting') {
      stopFishing();
      playBlip(220, 0.08, 'sawtooth', 0.04);
      showToast('Terlalu cepat! Ikannya belum menyambar.');
      return;
    }
    if (fishing.phase === 'bite') {
      const hit = fishing.cursorPos >= fishing.zoneStart && fishing.cursorPos <= (fishing.zoneStart + fishing.zoneWidth);
      if (hit) {
        const caught = FISH_TYPES[Math.floor(Math.random() * FISH_TYPES.length)];
        fishing.caughtFishName = caught;
        fishing.phase = 'reel';
        fishing.phaseTimer = 0.52;
        fishingTrack.classList.add('hidden');
        fishingStatus.textContent = `Menarik ${caught}!`;
        spawnWaterSplash(fishing.targetX, fishing.targetY, 12);
        playBlip(580, 0.07, 'triangle', 0.06);
        setTimeout(() => playBlip(780, 0.11, 'triangle', 0.06), 90);
      } else {
        stopFishing();
        playBlip(240, 0.1, 'sawtooth', 0.04);
        showToast('Ikannya lepas! Coba tarik pas di zona hijau.');
      }
    }
  }

  function setDialogueMood(mood) {
    activeDialogueMood = mood || 'happy';
  }

  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let viewCssW = 800;
  let viewCssH = 600;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    // Ignore 0x0 size while window is minimized
    if (rect.width < 10 || rect.height < 10) return;

    dpr = Math.min(2, window.devicePixelRatio || 1);
    viewCssW = Math.floor(rect.width);
    viewCssH = Math.floor(rect.height);

    canvas.width = Math.round(viewCssW * dpr);
    canvas.height = Math.round(viewCssH * dpr);
    camera.w = viewCssW / currentZoom;
    camera.h = viewCssH / currentZoom;
    ctx.imageSmoothingEnabled = false;
  }

  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveProgress();
    } else {
      setTimeout(resizeCanvas, 60);
    }
  });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
  }
  loadProgress();
  resizeCanvas();
  setInterval(saveProgress, 5000);
  window.addEventListener('beforeunload', saveProgress);

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }

    if ((typeof ProjectBook !== 'undefined' && ProjectBook.isOpen()) ||
        (typeof PortfolioPanels !== 'undefined' && PortfolioPanels.isOpen())) return;

    if (k === 'escape') {
      if (fishing.active) { stopFishing(); return; }
      if (sittingStump) { standUpFromStump(); return; }
      if (activeDialogueNpc) closeDialogue();
      rosterPanel.classList.add('hidden');
      return;
    }

    if (k === 'e' || k === ' ' || k === 'enter') {
      if (fishing.active) {
        reelFishing();
        return;
      }
      if (sittingStump) {
        standUpFromStump();
        return;
      }
      if (currentScene === 'forge') {
        if (nearbyBookPedestal) {
          ProjectBook.open(0);
          playBlip(600, 0.08, 'triangle', 0.05);
          return;
        }
        if (nearbyExitDoor) {
          fadeSceneTo('forest');
          return;
        }
        return;
      }
      if (currentScene === 'elf') {
        if (nearbyElfPedestal) {
          ProjectBook.open(nearbyElfPedestal.page);
          playBlip(620, 0.08, 'triangle', 0.05);
          return;
        }
        if (nearbyExitDoor) {
          fadeSceneTo('forest');
          return;
        }
        return;
      }
      if (currentScene === 'catfolk') {
        if (nearbyCatfolkBoard) {
          PortfolioPanels.openSkills();
          playBlip(620, 0.08, 'triangle', 0.05);
          return;
        }
        if (nearbyExitDoor) {
          fadeSceneTo('forest');
          return;
        }
        return;
      }
      if (currentScene === 'dragon') {
        if (nearbyDragonAltar) {
          PortfolioPanels.openContact();
          playBlip(620, 0.08, 'triangle', 0.05);
          return;
        }
        if (nearbyExitDoor) {
          fadeSceneTo('forest');
          return;
        }
        return;
      }
      if (!activeDialogueNpc) {
        if (nearestNpc) {
          openDialogue(nearestNpc);
          return;
        }
        if (nearbyForgeDoor) {
          fadeSceneTo('forge');
          return;
        }
        if (nearbyElfDoor) {
          fadeSceneTo('elf');
          return;
        }
        if (nearbyCatfolkDoor) {
          fadeSceneTo('catfolk');
          return;
        }
        if (nearbyDragonDoor) {
          fadeSceneTo('dragon');
          return;
        }
        if (handleNearbyOutdoorStation()) {
          return;
        }
        if (nearbyStump) {
          sitOnStump(nearbyStump);
          return;
        }
        if (nearbyWater) {
          startFishing(nearbyWater);
          return;
        }
      }
    }

    keys.add(k);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  // Mobile D-pad touch support
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    const start = (e) => { e.preventDefault(); touchDirs.add(dir); };
    const end = (e) => { e.preventDefault(); touchDirs.delete(dir); };
    btn.addEventListener('touchstart', start, { passive: false });
    btn.addEventListener('touchend', end, { passive: false });
    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', end);
  });

  document.getElementById('mobile-interact').addEventListener('click', () => {
    if ((typeof ProjectBook !== 'undefined' && ProjectBook.isOpen()) ||
        (typeof PortfolioPanels !== 'undefined' && PortfolioPanels.isOpen())) return;
    if (fishing.active) {
      reelFishing();
    } else if (sittingStump) {
      standUpFromStump();
    } else if (currentScene === 'forge') {
      if (nearbyBookPedestal) ProjectBook.open(0);
      else if (nearbyExitDoor) fadeSceneTo('forest');
    } else if (currentScene === 'elf') {
      if (nearbyElfPedestal) ProjectBook.open(nearbyElfPedestal.page);
      else if (nearbyExitDoor) fadeSceneTo('forest');
    } else if (currentScene === 'catfolk') {
      if (nearbyCatfolkBoard) PortfolioPanels.openSkills();
      else if (nearbyExitDoor) fadeSceneTo('forest');
    } else if (currentScene === 'dragon') {
      if (nearbyDragonAltar) PortfolioPanels.openContact();
      else if (nearbyExitDoor) fadeSceneTo('forest');
    } else if (activeDialogueNpc) {
      closeDialogue();
    } else if (nearestNpc) {
      openDialogue(nearestNpc);
    } else if (nearbyForgeDoor) {
      fadeSceneTo('forge');
    } else if (nearbyElfDoor) {
      fadeSceneTo('elf');
    } else if (nearbyCatfolkDoor) {
      fadeSceneTo('catfolk');
    } else if (nearbyDragonDoor) {
      fadeSceneTo('dragon');
    } else if (handleNearbyOutdoorStation()) {
      return;
    } else if (nearbyStump) {
      sitOnStump(nearbyStump);
    } else if (nearbyWater) {
      startFishing(nearbyWater);
    }
  });

  // Click on canvas: reel fish, click book/door inside forge, or click NPC/forge door outdoors
  canvas.addEventListener('click', (e) => {
    if ((typeof ProjectBook !== 'undefined' && ProjectBook.isOpen()) ||
        (typeof PortfolioPanels !== 'undefined' && PortfolioPanels.isOpen())) return;
    if (fishing.active) {
      reelFishing();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / currentZoom + camera.x;
    const clickY = (e.clientY - rect.top) / currentZoom + camera.y;

    if (currentScene === 'forge') {
      if (Math.hypot(clickX - FORGE_ROOM.bookX, clickY - (FORGE_ROOM.bookY - 24)) < 54) {
        ProjectBook.open(0);
        playBlip(600, 0.08, 'triangle', 0.05);
        return;
      }
      if (Math.hypot(clickX - FORGE_ROOM.exitX, clickY - FORGE_ROOM.exitY) < 48) {
        fadeSceneTo('forest');
        return;
      }
      return;
    }

    if (currentScene === 'elf') {
      for (const ped of ELF_ROOM.pedestals) {
        if (Math.hypot(clickX - ped.x, clickY - (ped.y - 24)) < 50) {
          ProjectBook.open(ped.page);
          playBlip(620, 0.08, 'triangle', 0.05);
          return;
        }
      }
      if (Math.hypot(clickX - ELF_ROOM.exitX, clickY - ELF_ROOM.exitY) < 48) {
        fadeSceneTo('forest');
        return;
      }
      return;
    }

    if (currentScene === 'catfolk') {
      if (Math.hypot(clickX - CATFOLK_ROOM.boardX, clickY - (CATFOLK_ROOM.boardY - 24)) < 54) {
        PortfolioPanels.openSkills();
        playBlip(620, 0.08, 'triangle', 0.05);
        return;
      }
      if (Math.hypot(clickX - CATFOLK_ROOM.exitX, clickY - CATFOLK_ROOM.exitY) < 48) {
        fadeSceneTo('forest');
        return;
      }
      return;
    }

    if (currentScene === 'dragon') {
      if (Math.hypot(clickX - DRAGON_ROOM.altarX, clickY - (DRAGON_ROOM.altarY - 24)) < 54) {
        PortfolioPanels.openContact();
        playBlip(620, 0.08, 'triangle', 0.05);
        return;
      }
      if (Math.hypot(clickX - DRAGON_ROOM.exitX, clickY - DRAGON_ROOM.exitY) < 48) {
        fadeSceneTo('forest');
        return;
      }
      return;
    }

    for (const npc of NPCSystem.npcs) {
      const dist = Math.hypot(clickX - npc.x, clickY - (npc.y - 16));
      if (dist < 40) {
        openDialogue(npc);
        return;
      }
    }

    const outdoorStation = WorldMap.props.find((p) =>
      ['stove', 'forgeStation', 'dragonArena'].includes(p.type) &&
      Math.hypot(clickX - p.x, clickY - p.y) < 58
    );
    if (outdoorStation && Math.hypot(player.x - outdoorStation.x, player.y - outdoorStation.y) < 115) {
      interactWithOutdoorStation(outdoorStation.type);
      return;
    }

    const house = WorldMap.props.find((p) => p.type === 'forgeHouse');
    if (house && Math.hypot(clickX - house.doorX, clickY - (house.doorY - 20)) < 54) {
      if (Math.hypot(player.x - house.doorX, player.y - house.doorY) < 130) {
        fadeSceneTo('forge');
      } else {
        showToast('Dekati pintu Rumah Penempa Besi untuk masuk!');
      }
      return;
    }

    const shrine = WorldMap.props.find((p) => p.type === 'elfSanctuary');
    if (shrine && Math.hypot(clickX - shrine.doorX, clickY - (shrine.doorY - 20)) < 56) {
      if (Math.hypot(player.x - shrine.doorX, player.y - shrine.doorY) < 130) {
        fadeSceneTo('elf');
      } else {
        showToast('Dekati pintu Altar Suci Elf untuk masuk!');
      }
      return;
    }

    const catHut = WorldMap.props.find((p) => p.type === 'catfolkHut');
    if (catHut && Math.hypot(clickX - catHut.doorX, clickY - (catHut.doorY - 20)) < 56) {
      if (Math.hypot(player.x - catHut.doorX, player.y - catHut.doorY) < 130) {
        fadeSceneTo('catfolk');
      } else {
        showToast('Dekati pintu Gubuk Catfolk untuk masuk!');
      }
      return;
    }

    const dShrine = WorldMap.props.find((p) => p.type === 'dragonShrine');
    if (dShrine && Math.hypot(clickX - dShrine.x, clickY - (dShrine.y - 40)) < 70) {
      if (Math.hypot(player.x - dShrine.x, player.y - dShrine.y) < 160) {
        fadeSceneTo('dragon');
      } else {
        showToast('Dekati Kuil Api Naga untuk masuk!');
      }
    }
  });

  fishingUi.addEventListener('click', reelFishing);

  // Mouse wheel zoom support (unlimited zoom-out!)
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.90 : 1.11;
    targetZoom = Math.max(0.08, Math.min(1.20, targetZoom * factor));
    btnZoom.textContent = `🔍 ${Math.round(targetZoom * 100)}%`;
  }, { passive: false });

  // HUD Actions
  if (btnQuickCv) {
    btnQuickCv.addEventListener('click', () => {
      if (typeof PortfolioPanels !== 'undefined') {
        PortfolioPanels.openQuickCv();
        playBlip(580, 0.07, 'triangle', 0.05);
      }
    });
  }

  if (btnBook) {
    btnBook.addEventListener('click', () => {
      if (typeof ProjectBook !== 'undefined') {
        ProjectBook.open(0);
        playBlip(600, 0.08, 'triangle', 0.05);
      }
    });
  }

  btnZoom.addEventListener('click', () => {
    zoomIdx = (zoomIdx + 1) % ZOOM_LEVELS.length;
    targetZoom = ZOOM_LEVELS[zoomIdx].scale;
    btnZoom.textContent = ZOOM_LEVELS[zoomIdx].label;
    playBlip(500, 0.06, 'sine', 0.04);
  });

  raceSelectEl.addEventListener('change', (e) => {
    const [race, charId] = e.target.value.split(':');
    player.race = race || 'human';
    player.charId = charId || 'himmel';
    playBlip(580, 0.08, 'triangle', 0.06);
  });

  btnTime.addEventListener('click', () => {
    timeModeIdx = (timeModeIdx + 1) % TIME_MODES.length;
    btnTime.textContent = TIME_MODES[timeModeIdx].label;
    playBlip(520, 0.07, 'sine', 0.05);
  });

  // Unlock cozy RPG BGM automatically on first user gesture
  const unlockMusic = () => {
    if (typeof MusicSystem !== 'undefined') MusicSystem.unlockOnGesture();
  };
  window.addEventListener('pointerdown', unlockMusic, { once: true });
  window.addEventListener('keydown', unlockMusic, { once: true });

  btnBgm.addEventListener('click', () => {
    if (typeof MusicSystem === 'undefined') return;
    const on = MusicSystem.toggle();
    btnBgm.textContent = on ? '🎵 BGM' : '🔇 BGM';
  });

  btnSound.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    btnSound.textContent = sfxEnabled ? '🔊 SFX' : '🔇 Mute';
    if (sfxEnabled) playBlip(660, 0.06, 'square', 0.04);
  });

  btnRoster.addEventListener('click', () => {
    rosterPanel.classList.toggle('hidden');
    if (!rosterPanel.classList.contains('hidden')) renderRoster();
    playBlip(480, 0.05, 'triangle', 0.04);
  });

  rosterClose.addEventListener('click', () => rosterPanel.classList.add('hidden'));
  dialogueClose.addEventListener('click', closeDialogue);

  // --- Roster Drawer ---
  function renderRoster() {
    rosterList.innerHTML = '';
    for (const npc of NPCSystem.npcs) {
      const item = document.createElement('div');
      item.className = 'roster-item';
      item.innerHTML = `
        <div class="roster-item-info">
          <span class="roster-item-name">${npc.name}</span>
          <span class="roster-item-race">${npc.title}</span>
        </div>
        <span class="roster-tag race-${npc.race}">${NPCSystem.RACE_LABELS[npc.race]}</span>
      `;
      item.addEventListener('click', () => {
        // Move player near the chosen NPC so user can instantly meet all 5 races
        const offsets = [
          [0, 52], [52, 0], [-52, 0], [0, -52], [44, 44],
        ];
        for (const [ox, oy] of offsets) {
          const tx = npc.x + ox;
          const ty = npc.y + oy;
          if (!WorldMap.isBlocked(tx, ty, 12)) {
            player.x = tx;
            player.y = ty;
            break;
          }
        }
        NPCSystem.showBubble(npc, `Oh, halo! Kamu mencariku? 😊`, 3.2);
        rosterPanel.classList.add('hidden');
        playBlip(620, 0.08, 'triangle', 0.05);
      });
      rosterList.appendChild(item);
    }
  }

  // --- Dialogue System ---
  function typeText(fullText, onDone) {
    if (typewriterTimer) clearInterval(typewriterTimer);
    dialogueText.textContent = '';
    isDialogueTyping = true;
    let i = 0;
    typewriterTimer = setInterval(() => {
      dialogueText.textContent += fullText[i];
      if (i % 3 === 0) playBlip(320 + (i % 5) * 28, 0.025, 'square', 0.02);
      i++;
      if (i >= fullText.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        isDialogueTyping = false;
        if (onDone) onDone();
      }
    }, 18);
  }

  function executeDialogueAction(npc, action) {
    if (!action) return;
    if (action.type === 'walkToNpc') {
      NPCSystem.commandNpcToNpc(npc, action.targetId, Boolean(action.fast), action.bubble || '');
    } else if (action.type === 'walkToSpot') {
      NPCSystem.commandNpcToSpot(npc, action.x, action.y, Boolean(action.fast), action.bubble || '');
    } else if (action.type === 'followPlayer') {
      NPCSystem.commandNpcFollowPlayer(npc, action.duration || 30, action.bubble || '');
      showToast(`${npc.name} sekarang ikut berjalan bersamamu!`, 2800);
    } else if (action.type === 'stopFollow') {
      npc.roamMode = 'local';
      npc.followTimer = 0;
      if (action.bubble) NPCSystem.showBubble(npc, action.bubble, 3.2);
    } else if (action.type === 'setNight') {
      timeModeIdx = 2; // Malam
      btnTime.textContent = TIME_MODES[timeModeIdx].label;
      if (action.bubble) NPCSystem.showBubble(npc, action.bubble, 3.6);
      showToast('Suasana hutan berubah menjadi Malam hari!', 2600);
    }
  }

  function renderChoices(npc, customChoices = null, isRoot = true) {
    dialogueChoices.innerHTML = '';

    // At root menu: ALL 10 NPCs can receive fish with unique, escalating reactions & follow-up branches!
    if (isRoot && fishCount > 0) {
      const giftBtn = document.createElement('button');
      giftBtn.className = 'choice-btn';
      const givenLabel = npc.fishGiven > 0 ? ` • Ke-${npc.fishGiven + 1}` : '';
      giftBtn.textContent = `▸ Berikan 1 ikan hasil pancingan (Sisa: ${fishCount}${givenLabel})`;
      giftBtn.addEventListener('click', () => {
        fishCount = Math.max(0, fishCount - 1);
        updateFishUI();
        playBlip(660, 0.08, 'triangle', 0.06);

        // Animate fish flying from player's hand to NPC's hand!
        fishGiftAnim.active = true;
        fishGiftAnim.timer = fishGiftAnim.duration;
        fishGiftAnim.fromX = player.x + (player.dir === 'left' ? -18 : 18);
        fishGiftAnim.fromY = player.y - 26;
        fishGiftAnim.toX = npc.x + (npc.dir === 'left' ? -18 : 18);
        fishGiftAnim.toY = npc.y - 28;

        npc.talkAnimTimer = 2.6;
        const g = NPCSystem.getFishGiftReaction(npc);
        setDialogueMood(g.mood);
        dialogueChoices.innerHTML = '';
        typeText(g.reply, () => {
          const afterFishChoices = [
            {
              label: 'Ayo bakar ikan bareng di api unggun tengah!',
              reply: 'Ide bagus! Ayo kita ke api unggun tengah sekarang!',
              mood: 'excited',
              close: true,
              action: {
                type: 'walkToSpot',
                x: DialogueTrees.CAMPFIRE_SPOT.x,
                y: DialogueTrees.CAMPFIRE_SPOT.y,
                bubble: 'Ayo bakar ikan di api unggun!',
              },
            },
            {
              label: 'Mau ngobrol topik lain?',
              reply: 'Tentu, mau bicara soal apa?',
              mood: 'happy',
              nextChoices: DialogueTrees.getChoicesFor(npc.id),
            },
            {
              label: 'Sama-sama, sampai nanti!',
              reply: 'Terima kasih lagi ikannya! Sampai ketemu di jalan!',
              mood: 'happy',
              close: true,
            },
          ];
          renderChoices(npc, afterFishChoices, false);
        });
      });
      dialogueChoices.appendChild(giftBtn);
    }

    const list = customChoices || (typeof DialogueTrees !== 'undefined' ? DialogueTrees.getChoicesFor(npc.id, worldMemory, npc) : npc.choices);
    for (const ch of list) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = `▸ ${ch.label}`;
      btn.addEventListener('click', () => {
        playBlip(540, 0.06, 'triangle', 0.05);
        npc.talkAnimTimer = 2.4;
        setDialogueMood(ch.mood || 'happy');
        if (ch.action) pendingDialogueAction = ch.action;
        dialogueChoices.innerHTML = '';
        typeText(ch.reply, () => {
          if (ch.nextChoices && ch.nextChoices.length > 0) {
            renderChoices(npc, ch.nextChoices, false);
          } else if (ch.close) {
            const byeBtn = document.createElement('button');
            byeBtn.className = 'choice-btn';
            byeBtn.textContent = '▸ Tutup Percakapan';
            byeBtn.addEventListener('click', closeDialogue);
            dialogueChoices.appendChild(byeBtn);
          } else {
            renderChoices(npc, null, true);
          }
        });
      });
      dialogueChoices.appendChild(btn);
    }
  }

  function openDialogue(npc) {
    activeDialogueNpc = npc;
    npc.talkAnimTimer = 2.6;
    NPCSystem.faceTarget(npc, player.x, player.y);
    // Player also turns to face the NPC they are talking to!
    const dx = npc.x - player.x;
    const dy = npc.y - player.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      player.dir = dx >= 0 ? 'right' : 'left';
    } else {
      player.dir = dy >= 0 ? 'down' : 'up';
    }
    playBlip(520, 0.07, 'triangle', 0.06);

    const defaultMood = (npc.id === 'frieren' || npc.id === 'eisen' || npc.id === 'kanna')
      ? 'calm'
      : (npc.id === 'marcille' || npc.id === 'fern') ? 'flustered' : 'happy';
    setDialogueMood(defaultMood);
    SpriteSystem.drawPortrait(portraitCanvas, npc.race, npc.colors, npc.id, activeDialogueMood, true, performance.now() / 1000);
    dialogueName.textContent = npc.name;
    dialogueTitle.textContent = npc.title;
    dialogueRaceBadge.textContent = NPCSystem.RACE_LABELS[npc.race];
    dialogueRaceBadge.className = `race-badge race-${npc.race}`;

    dialogueChoices.innerHTML = '';
    dialogueBox.classList.remove('hidden');
    interactHint.classList.add('hidden');

    worldMemory.timeMode = TIME_MODES[timeModeIdx].id;
    worldMemory.currentZone = WorldMap.getZoneName(player.x, player.y);
    pendingDialogueAction = null;

    const greetingText = (typeof DialogueTrees !== 'undefined')
      ? DialogueTrees.getDynamicGreeting(npc, worldMemory)
      : npc.greeting;

    typeText(greetingText, () => renderChoices(npc, null, true));
  }

  function closeDialogue() {
    if (typewriterTimer) clearInterval(typewriterTimer);
    isDialogueTyping = false;
    const npc = activeDialogueNpc;
    const action = pendingDialogueAction;
    activeDialogueNpc = null;
    pendingDialogueAction = null;
    dialogueBox.classList.add('hidden');
    playBlip(360, 0.06, 'triangle', 0.04);

    if (npc) {
      worldMemory.timesTalked[npc.id] = (worldMemory.timesTalked[npc.id] || 0) + 1;
      worldMemory.lastTalkedNpc = { id: npc.id, name: npc.name };
      if (action) {
        executeDialogueAction(npc, action);
      } else {
        NPCSystem.showBubble(npc, 'Sampai jumpa lagi!', 2.4);
      }
    }
  }

  // --- Update Loop ---
  function updateFishing(dt) {
    // Update water splash droplets
    for (let i = fishing.splashes.length - 1; i >= 0; i--) {
      const s = fishing.splashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        fishing.splashes.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 220 * dt; // gravity
    }

    if (!fishing.active) return;

    if (fishing.phase === 'windup') {
      fishing.phaseTimer -= dt;
      if (fishing.phaseTimer <= 0) {
        fishing.phase = 'cast';
        fishing.phaseTimer = 0.36;
        playBlip(480, 0.08, 'triangle', 0.05);
      }
    } else if (fishing.phase === 'cast') {
      fishing.phaseTimer -= dt;
      if (fishing.phaseTimer <= 0) {
        fishing.phase = 'waiting';
        fishingStatus.textContent = 'Menunggu ikan menyambar...';
        spawnWaterSplash(fishing.targetX, fishing.targetY, 9);
        playBlip(260, 0.09, 'sine', 0.05);
      }
    } else if (fishing.phase === 'waiting') {
      fishing.waitTimer -= dt;
      if (fishing.waitTimer <= 0) {
        fishing.phase = 'bite';
        fishingStatus.textContent = 'Ikan menyambar! Tarik di zona hijau!';
        fishingTrack.classList.remove('hidden');
        spawnWaterSplash(fishing.targetX, fishing.targetY, 10);
        playBlip(720, 0.09, 'square', 0.05);
      }
    } else if (fishing.phase === 'bite') {
      if (Math.random() < dt * 7) {
        spawnWaterSplash(fishing.targetX, fishing.targetY, 2);
      }
      fishing.cursorPos += fishing.cursorDir * fishing.cursorSpeed * dt;
      if (fishing.cursorPos >= 0.98) {
        fishing.cursorPos = 0.98;
        fishing.cursorDir = -1;
      } else if (fishing.cursorPos <= 0.02) {
        fishing.cursorPos = 0.02;
        fishing.cursorDir = 1;
      }
      fishingCursor.style.left = `calc(${fishing.cursorPos * 100}% - 3px)`;
    } else if (fishing.phase === 'reel') {
      fishing.phaseTimer -= dt;
      if (fishing.phaseTimer <= 0) {
        const caught = fishing.caughtFishName;
        stopFishing();
        fishCount += 1;
        worldMemory.totalFishCaught += 1;
        recentFishTimer = 35;
        updateFishUI();
        showToast(`Berhasil menangkap ${caught}! (Total ikan: ${fishCount})`, 3200);
      }
    }

    if (fishGiftAnim.active) {
      fishGiftAnim.timer -= dt;
      if (fishGiftAnim.timer <= 0) fishGiftAnim.active = false;
    }
    if (recentFishTimer > 0) recentFishTimer -= dt;
    player.hasFishedRecently = fishCount > 0 || recentFishTimer > 0;
  }

  function updatePlayer(dt) {
    if (activeDialogueNpc || fishing.active || isTransitioning ||
        (typeof ProjectBook !== 'undefined' && ProjectBook.isOpen()) ||
        (typeof PortfolioPanels !== 'undefined' && PortfolioPanels.isOpen())) {
      player.isMoving = false;
      player.animFrame = 0;
      return;
    }

    let dx = 0;
    let dy = 0;
    if (keys.has('w') || keys.has('arrowup') || touchDirs.has('up')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown') || touchDirs.has('down')) dy += 1;
    if (keys.has('a') || keys.has('arrowleft') || touchDirs.has('left')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright') || touchDirs.has('right')) dx += 1;

    // Stand up smoothly if player presses movement keys while seated on a stump
    if (sittingStump) {
      if (sitAnimProgress < 1 && sitFromPos) {
        sitAnimProgress = Math.min(1, sitAnimProgress + dt * 4.5);
        player.x = sitFromPos.x + (sittingStump.x - sitFromPos.x) * sitAnimProgress;
        // Target y = stump.y + 4 so Y-sorter ALWAYS renders player IN FRONT / ON TOP of the stump!
        player.y = sitFromPos.y + ((sittingStump.y + 4) - sitFromPos.y) * sitAnimProgress;
      }
      if (dx !== 0 || dy !== 0) {
        standUpFromStump();
      } else {
        player.isMoving = false;
        player.animFrame = 0;
        hintNpcName.textContent = 'berdiri dari tunggul kayu';
        interactHint.classList.remove('hidden');
        return;
      }
    }

    player.isMoving = dx !== 0 || dy !== 0;

    if (player.isMoving) {
      // Normalize diagonal speed
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      // Update facing direction
      if (Math.abs(dx) > Math.abs(dy)) {
        player.dir = dx > 0 ? 'right' : 'left';
      } else {
        player.dir = dy > 0 ? 'down' : 'up';
      }

      const speed = player.speed * (keys.has('shift') ? player.sprintMult : 1);
      const nextX = player.x + dx * speed * dt;
      const nextY = player.y + dy * speed * dt;

      if (currentScene === 'forge') {
        // Interior Forge House room bounds + solid props (book pedestal, anvil, furnace)
        const minX = FORGE_ROOM.padX;
        const maxX = FORGE_ROOM.w - FORGE_ROOM.padX;
        const minY = FORGE_ROOM.wallTop + 26;
        const maxY = FORGE_ROOM.h - FORGE_ROOM.padBottom;
        const blockedForge = (tx, ty) => {
          if (tx < minX || tx > maxX || ty < minY || ty > maxY) return true;
          if (Math.hypot(tx - FORGE_ROOM.bookX, ty - FORGE_ROOM.bookY) < 34) return true;
          if (Math.hypot(tx - FORGE_ROOM.anvilX, ty - FORGE_ROOM.anvilY) < 28) return true;
          if (Math.hypot(tx - FORGE_ROOM.furnaceX, ty - FORGE_ROOM.furnaceY) < 42) return true;
          return false;
        };
        if (!blockedForge(nextX, player.y)) player.x = nextX;
        if (!blockedForge(player.x, nextY)) player.y = nextY;
      } else if (currentScene === 'elf') {
        const minX = ELF_ROOM.padX;
        const maxX = ELF_ROOM.w - ELF_ROOM.padX;
        const minY = ELF_ROOM.wallTop + 26;
        const maxY = ELF_ROOM.h - ELF_ROOM.padBottom;
        const blockedElf = (tx, ty) => {
          if (tx < minX || tx > maxX || ty < minY || ty > maxY) return true;
          for (const ped of ELF_ROOM.pedestals) {
            if (Math.hypot(tx - ped.x, ty - ped.y) < 32) return true;
          }
          return false;
        };
        if (!blockedElf(nextX, player.y)) player.x = nextX;
        if (!blockedElf(player.x, nextY)) player.y = nextY;
      } else if (currentScene === 'catfolk') {
        const minX = CATFOLK_ROOM.padX, maxX = CATFOLK_ROOM.w - CATFOLK_ROOM.padX;
        const minY = CATFOLK_ROOM.wallTop + 26, maxY = CATFOLK_ROOM.h - CATFOLK_ROOM.padBottom;
        const blocked = (tx, ty) => tx < minX || tx > maxX || ty < minY || ty > maxY || Math.hypot(tx - CATFOLK_ROOM.boardX, ty - CATFOLK_ROOM.boardY) < 34;
        if (!blocked(nextX, player.y)) player.x = nextX;
        if (!blocked(player.x, nextY)) player.y = nextY;
      } else if (currentScene === 'dragon') {
        const minX = DRAGON_ROOM.padX, maxX = DRAGON_ROOM.w - DRAGON_ROOM.padX;
        const minY = DRAGON_ROOM.wallTop + 26, maxY = DRAGON_ROOM.h - DRAGON_ROOM.padBottom;
        const blocked = (tx, ty) => tx < minX || tx > maxX || ty < minY || ty > maxY || Math.hypot(tx - DRAGON_ROOM.altarX, ty - DRAGON_ROOM.altarY) < 34;
        if (!blocked(nextX, player.y)) player.x = nextX;
        if (!blocked(player.x, nextY)) player.y = nextY;
      } else {
        // Slide smoothly along X and Y independently in Forest
        if (!WorldMap.isBlocked(nextX, player.y, 12)) {
          player.x = nextX;
        }
        if (!WorldMap.isBlocked(player.x, nextY, 12)) {
          player.y = nextY;
        }
      }

      player.animTimer += dt * (keys.has('shift') ? 1.4 : 1);
      if (player.animTimer >= 0.12) {
        player.animTimer = 0;
        player.walkStep = ((player.walkStep || 0) + 1) % 4;
        // 4-beat RPG footwork: idle(0) -> left(1) -> idle(0) -> right(2)
        player.animFrame = player.walkStep === 1 ? 1 : player.walkStep === 3 ? 2 : 0;
      }
    } else {
      player.animFrame = 0;
    }

    if (currentScene === 'forge') {
      zoneNameEl.textContent = 'Rumah Penempa — Buku Proyek';
      nearbyBookPedestal = Math.hypot(player.x - FORGE_ROOM.bookX, player.y - FORGE_ROOM.bookY) < 76;
      nearbyExitDoor = Math.hypot(player.x - FORGE_ROOM.exitX, player.y - FORGE_ROOM.exitY) < 58;
      nearestNpc = null;
      nearbyStump = null;
      nearbyWater = null;
      nearbyForgeDoor = null;
      nearbyCookingStation = null;
      nearbyForgeStation = null;
      nearbyDragonArena = null;

      if (nearbyBookPedestal) {
        hintNpcName.textContent = 'membuka Buku Proyek Muhamad Rafli Arjuna Pratama';
        interactHint.classList.remove('hidden');
      } else if (nearbyExitDoor) {
        hintNpcName.textContent = 'keluar kembali ke Hutan Rimba';
        interactHint.classList.remove('hidden');
      } else {
        interactHint.classList.add('hidden');
      }
      return;
    }

    if (currentScene === 'elf') {
      zoneNameEl.textContent = 'Altar Suci Elf — Galeri Proyek';
      nearbyElfPedestal = ELF_ROOM.pedestals.find((p) => Math.hypot(player.x - p.x, player.y - p.y) < 70) || null;
      nearbyExitDoor = Math.hypot(player.x - ELF_ROOM.exitX, player.y - ELF_ROOM.exitY) < 58;
      nearestNpc = null;
      nearbyStump = null;
      nearbyWater = null;
      nearbyForgeDoor = null;
      nearbyElfDoor = null;
      nearbyCookingStation = null;
      nearbyForgeStation = null;
      nearbyDragonArena = null;

      if (nearbyElfPedestal) {
        hintNpcName.textContent = `membuka ${nearbyElfPedestal.label} di Buku Proyek`;
        interactHint.classList.remove('hidden');
      } else if (nearbyExitDoor) {
        hintNpcName.textContent = 'keluar kembali ke Hutan Suci Elf';
        interactHint.classList.remove('hidden');
      } else {
        interactHint.classList.add('hidden');
      }
      return;
    }

    if (currentScene === 'catfolk') {
      zoneNameEl.textContent = 'Gubuk Catfolk — Skill & Pengalaman';
      nearbyCatfolkBoard = Math.hypot(player.x - CATFOLK_ROOM.boardX, player.y - CATFOLK_ROOM.boardY) < 76;
      nearbyExitDoor = Math.hypot(player.x - CATFOLK_ROOM.exitX, player.y - CATFOLK_ROOM.exitY) < 58;
      nearbyCookingStation = null;
      nearbyForgeStation = null;
      nearbyDragonArena = null;
      if (nearbyCatfolkBoard) {
        hintNpcName.textContent = 'membuka Papan Skill & Pengalaman';
        interactHint.classList.remove('hidden');
      } else if (nearbyExitDoor) {
        hintNpcName.textContent = 'keluar kembali ke Tepi Sungai Catfolk';
        interactHint.classList.remove('hidden');
      } else {
        interactHint.classList.add('hidden');
      }
      return;
    }

    if (currentScene === 'dragon') {
      zoneNameEl.textContent = 'Kuil Api Naga — Kontak & Kolaborasi';
      nearbyDragonAltar = Math.hypot(player.x - DRAGON_ROOM.altarX, player.y - DRAGON_ROOM.altarY) < 76;
      nearbyExitDoor = Math.hypot(player.x - DRAGON_ROOM.exitX, player.y - DRAGON_ROOM.exitY) < 58;
      nearbyCookingStation = null;
      nearbyForgeStation = null;
      nearbyDragonArena = null;
      if (nearbyDragonAltar) {
        hintNpcName.textContent = 'membuka Portal Kontak & Kirim Pesan';
        interactHint.classList.remove('hidden');
      } else if (nearbyExitDoor) {
        hintNpcName.textContent = 'keluar kembali ke Batu Naga Kuno';
        interactHint.classList.remove('hidden');
      } else {
        interactHint.classList.add('hidden');
      }
      return;
    }

    // Update current zone name in HUD
    zoneNameEl.textContent = WorldMap.getZoneName(player.x, player.y);

    // Find nearest NPC within interaction range
    let closest = null;
    let minD = 76;
    for (const npc of NPCSystem.npcs) {
      const d = Math.hypot(player.x - npc.x, player.y - npc.y);
      if (d < minD) {
        minD = d;
        closest = npc;
      }
    }
    nearestNpc = closest;
    nearbyForgeDoor = WorldMap.findNearbyForgeDoor(player.x, player.y);
    nearbyElfDoor = WorldMap.findNearbyElfDoor(player.x, player.y);
    nearbyCatfolkDoor = WorldMap.findNearbyCatfolkDoor(player.x, player.y);
    nearbyDragonDoor = WorldMap.findNearbyDragonDoor(player.x, player.y);
    nearbyStump = WorldMap.findNearbyStump(player.x, player.y);
    nearbyWater = WorldMap.findNearbyWater(player.x, player.y);
    nearbyCookingStation = WorldMap.findNearbyProp(player.x, player.y, 'stove', 72);
    nearbyForgeStation = WorldMap.findNearbyProp(player.x, player.y, 'forgeStation', 72);
    nearbyDragonArena = WorldMap.findNearbyProp(player.x, player.y, 'dragonArena', 92);

    if (!activeDialogueNpc && !fishing.active) {
      if (nearestNpc) {
        hintNpcName.textContent = `bicara dengan ${nearestNpc.name} (${NPCSystem.RACE_LABELS[nearestNpc.race]})`;
        interactHint.classList.remove('hidden');
      } else if (nearbyForgeDoor) {
        hintNpcName.textContent = 'masuk ke Rumah Penempa Besi (Profile User)';
        interactHint.classList.remove('hidden');
      } else if (nearbyElfDoor) {
        hintNpcName.textContent = 'masuk ke Altar Suci Elf (Galeri Proyek)';
        interactHint.classList.remove('hidden');
      } else if (nearbyCatfolkDoor) {
        hintNpcName.textContent = 'masuk ke Gubuk Catfolk (Skill & Pengalaman)';
        interactHint.classList.remove('hidden');
      } else if (nearbyDragonDoor) {
        hintNpcName.textContent = 'masuk ke Kuil Api Naga (Kontak & Kolaborasi)';
        interactHint.classList.remove('hidden');
      } else if (nearbyCookingStation) {
        hintNpcName.textContent = 'melihat Senshi memasak di dapur';
        interactHint.classList.remove('hidden');
      } else if (nearbyForgeStation) {
        hintNpcName.textContent = 'melihat Eisen menempa senjata';
        interactHint.classList.remove('hidden');
      } else if (nearbyDragonArena) {
        hintNpcName.textContent = 'memasuki Arena Latihan Naga';
        interactHint.classList.remove('hidden');
      } else if (nearbyStump) {
        hintNpcName.textContent = 'duduk di tunggul kayu dekat api unggun';
        interactHint.classList.remove('hidden');
      } else if (nearbyWater) {
        hintNpcName.textContent = 'memancing ikan di sungai';
        interactHint.classList.remove('hidden');
      } else {
        interactHint.classList.add('hidden');
      }
    } else {
      interactHint.classList.add('hidden');
    }
  }

  function updateCamera(dt) {
    // Smooth zoom transition
    currentZoom += (targetZoom - currentZoom) * Math.min(1, dt * 10);

    const viewW = viewCssW / currentZoom;
    const viewH = viewCssH / currentZoom;
    camera.w = viewW;
    camera.h = viewH;

    if (currentScene === 'forge') {
      camera.x = (FORGE_ROOM.w - viewW) / 2;
      camera.y = (FORGE_ROOM.h - viewH) / 2;
      return;
    }
    if (currentScene === 'elf') {
      camera.x = (ELF_ROOM.w - viewW) / 2;
      camera.y = (ELF_ROOM.h - viewH) / 2;
      return;
    }
    if (currentScene === 'catfolk') {
      camera.x = (CATFOLK_ROOM.w - viewW) / 2;
      camera.y = (CATFOLK_ROOM.h - viewH) / 2;
      return;
    }
    if (currentScene === 'dragon') {
      camera.x = (DRAGON_ROOM.w - viewW) / 2;
      camera.y = (DRAGON_ROOM.h - viewH) / 2;
      return;
    }

    const targetX = player.x - viewW / 2;
    const targetY = player.y - viewH / 2;

    let clampedX;
    let clampedY;
    if (viewW >= WorldMap.WIDTH) {
      clampedX = (WorldMap.WIDTH - viewW) / 2;
    } else {
      clampedX = Math.max(0, Math.min(WorldMap.WIDTH - viewW, targetX));
    }

    if (viewH >= WorldMap.HEIGHT) {
      clampedY = (WorldMap.HEIGHT - viewH) / 2;
    } else {
      clampedY = Math.max(0, Math.min(WorldMap.HEIGHT - viewH, targetY));
    }

    const lerp = Math.min(1, dt * 8);
    camera.x += (clampedX - camera.x) * lerp;
    camera.y += (clampedY - camera.y) * lerp;
  }

  function updateParticles(dt) {
    for (const p of particles) {
      p.phase += dt * 2.4;
      p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
      p.y += (p.vy + Math.cos(p.phase) * 6) * dt;
      if (p.x < 0) p.x = WorldMap.WIDTH;
      if (p.x > WorldMap.WIDTH) p.x = 0;
      if (p.y < 0) p.y = WorldMap.HEIGHT;
      if (p.y > WorldMap.HEIGHT) p.y = 0;
    }
  }

  // --- Rendering ---
  function drawCharacterEntity(entity, isPlayer, time) {
    const charId = isPlayer ? (entity.charId || 'himmel') : entity.id;
    const isWalking = isPlayer ? entity.isMoving : entity.state === 'walk';
    const isTalking = isPlayer
      ? Boolean(activeDialogueNpc)
      : (entity.state === 'talking' || (entity.talkAnimTimer || 0) > 0 || Boolean(entity.bubbleText));

    // Choose authentic sprite animation frame:
    // 0: base | 1-2: walk (legs + swinging arms) | 3: idle (head/breath) | 4: talk (raised hand + head nod)
    let frame = 0;
    const phaseOffset = isPlayer ? 0 : (entity.homeX * 0.013);
    const isCastingOrReeling = isPlayer && fishing.active && (fishing.phase === 'cast' || fishing.phase === 'reel' || fishing.phase === 'bite');
    if (isWalking) {
      frame = entity.animFrame || 0;
    } else if (isCastingOrReeling) {
      frame = 4; // raised arm / pulling pose while casting & reeling!
    } else if (isTalking) {
      frame = Math.floor((time * 4.5) + phaseOffset) % 2 === 0 ? 4 : 0;
    } else if (!isPlayer && entity.activity === 'cooking') {
      frame = Math.floor(time * 3 + phaseOffset) % 2 === 0 ? 4 : 3;
    } else if (!isPlayer && ['forge', 'training', 'fishing'].includes(entity.activity)) {
      frame = 4;
    } else {
      frame = Math.floor((time * 1.4) + phaseOffset) % 2 === 0 ? 3 : 0;
    }

    const img = (isPlayer && sittingStump)
      ? SpriteSystem.getSitImage(charId, entity.race, entity.dir)
      : SpriteSystem.getChibiImage(charId, entity.race, entity.dir, frame);

    const isSmall = charId === 'kanna' || entity.race === 'dwarf';
    const targetH = isSmall ? 78 : 88;

    // Soft oval ground shadow
    ctx.beginPath();
    ctx.ellipse(Math.round(entity.x), Math.round(entity.y + 1), 22, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fill();

    // Highlight ring under nearest interactable NPC
    if (!isPlayer && nearestNpc && nearestNpc.id === entity.id && !activeDialogueNpc) {
      ctx.beginPath();
      ctx.ellipse(Math.round(entity.x), Math.round(entity.y + 1), 27, 10, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#f4c857';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    let topY = Math.round(entity.y - targetH + 8);

    if (img) {
      const ratio = img.naturalWidth / img.naturalHeight;
      const drawH = targetH;
      const drawW = Math.round(drawH * ratio);
      const sitHop = (isPlayer && sittingStump && sitAnimProgress < 1)
        ? -Math.sin(sitAnimProgress * Math.PI) * 16
        : 0;
      const sitOffset = (isPlayer && sittingStump) ? (-18 + sitHop) : 0;

      // Subtle lean back when winding up or pulling a biting fish!
      let fishLean = 0;
      if (isPlayer && fishing.active) {
        const towardRight = fishing.targetX >= player.x ? 1 : -1;
        if (fishing.phase === 'windup') fishLean = -0.10 * towardRight;
        else if (fishing.phase === 'cast') fishLean = 0.08 * towardRight;
        else if (fishing.phase === 'bite') fishLean = (-0.07 + Math.sin(time * 24) * 0.03) * towardRight;
        else if (fishing.phase === 'reel') fishLean = -0.14 * towardRight;
      }

      // Cozy gentle sway & breathing when seated by campfire
      const sitSway = (isPlayer && sittingStump && sitAnimProgress >= 1)
        ? Math.sin(time * 2.0) * 0.035
        : 0;
      const sitScaleY = (isPlayer && sittingStump) ? (1 - Math.sin(time * 2.4) * 0.02) : 1;

      // Distinct physical NPC reaction when receiving a fish!
      let reactOffsetY = 0;
      let reactOffsetX = 0;
      let reactRot = 0;
      if (!isPlayer && (entity.reactTimer || 0) > 0) {
        const rt = entity.reactType;
        if (rt === 'jump') {
          reactOffsetY = -Math.abs(Math.sin(time * 13)) * 14;
        } else if (rt === 'hop') {
          reactOffsetY = -Math.abs(Math.sin(time * 9)) * 8;
        } else if (rt === 'shy') {
          reactRot = Math.sin(time * 8) * 0.09;
        } else if (rt === 'shake') {
          reactOffsetX = Math.sin(time * 32) * 3;
        } else if (rt === 'nod') {
          reactOffsetY = Math.sin(time * 10) * 3;
        }
      }

      topY = Math.round(entity.y - drawH + 8 + sitOffset + reactOffsetY);

      ctx.save();
      ctx.translate(Math.round(entity.x + reactOffsetX), Math.round(entity.y + 4 + sitOffset + reactOffsetY));
      if (fishLean !== 0 || sitSway !== 0 || reactRot !== 0) {
        ctx.rotate(fishLean + sitSway + reactRot);
      }
      if (sitScaleY !== 1) ctx.scale(1, sitScaleY);
      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
      ctx.imageSmoothingEnabled = prevSmooth;
      ctx.restore();
    } else {
      const sprite = SpriteSystem.getCharacterSprite(entity.race, entity.colors, entity.dir, entity.animFrame, charId);
      ctx.drawImage(sprite, Math.round(entity.x - 39), topY, 78, 90);
    }

    if (!isPlayer && (entity.holdingFishTimer || 0) > 0) {
      const dirSign = entity.dir === 'left' ? -1 : 1;
      drawPixelFish(entity.x + dirSign * 24, entity.y - 54, dirSign, 0.72);
    }

    // Nameplate
    ctx.font = '22px VT323, monospace';
    ctx.textAlign = 'center';
    const label = isPlayer ? 'Kamu' : entity.name;
    const textW = ctx.measureText(label).width;
    const tagY = topY - 6;

    ctx.fillStyle = 'rgba(10, 18, 12, 0.80)';
    ctx.fillRect(Math.round(entity.x - textW / 2 - 6), tagY - 16, Math.round(textW + 12), 20);

    ctx.fillStyle = isPlayer ? '#ffe066' : (NPCSystem.RACE_COLORS[entity.race] || '#fff');
    ctx.fillText(label, Math.round(entity.x), tagY);
  }

  function drawStove(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(-28, 2, 56, 12);
    ctx.fillStyle = '#29252b';
    ctx.fillRect(-25, -30, 50, 32);
    ctx.fillStyle = '#596168';
    ctx.fillRect(-22, -28, 44, 6);
    ctx.fillStyle = '#15151b';
    ctx.fillRect(-18, -19, 36, 18);

    const flame = 0.75 + Math.sin(time * 7) * 0.15;
    ctx.fillStyle = '#f26b38';
    ctx.fillRect(-12, -16, 24, Math.round(12 * flame));
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-7, -14, 14, Math.round(9 * flame));

    ctx.fillStyle = '#6f4a2c';
    ctx.fillRect(-18, -39, 36, 8);
    ctx.fillStyle = '#b7743d';
    ctx.fillRect(-15, -41, 30, 5);
    ctx.fillStyle = '#d5b889';
    ctx.fillRect(-12, -37, 24, 3);

    ctx.fillStyle = 'rgba(224, 248, 255, 0.72)';
    for (let i = 0; i < 3; i++) {
      const sx = -10 + i * 10;
      const sy = -47 - (Math.floor(time * 2 + i) % 3) * 4;
      ctx.fillRect(sx, sy, 3, 7);
    }
    ctx.restore();
  }

  function drawForgeStation(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(-30, 4, 60, 12);
    ctx.fillStyle = '#3b3432';
    ctx.fillRect(-27, -31, 54, 34);
    ctx.fillStyle = '#6c625d';
    ctx.fillRect(-24, -28, 48, 7);

    const glow = 0.65 + Math.sin(time * 8) * 0.18;
    ctx.fillStyle = '#df4b24';
    ctx.fillRect(-17, -19, 34, 20);
    ctx.fillStyle = '#ff9f43';
    ctx.fillRect(-12, -16, 24, Math.round(15 * glow));
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-6, -13, 12, Math.round(10 * glow));

    ctx.fillStyle = '#2c2c31';
    ctx.fillRect(-20, -38, 40, 8);
    ctx.fillRect(-14, -45, 28, 8);
    ctx.fillStyle = '#7a828a';
    ctx.fillRect(-15, -44, 30, 5);
    ctx.fillStyle = '#d5d8dc';
    ctx.fillRect(-7, -42, 14, 3);

    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 3; i++) {
      const sx = -16 + i * 15 + Math.sin(time * 5 + i) * 3;
      const sy = -23 - (i * 5 + Math.floor(time * 3) % 8);
      ctx.fillRect(Math.round(sx), sy, 2, 2);
    }
    ctx.restore();
  }

  function drawElfGarden(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));

    ctx.fillStyle = '#5d4031';
    ctx.fillRect(-42, -20, 84, 40);
    ctx.fillStyle = '#8f6a48';
    ctx.fillRect(-38, -16, 76, 32);
    ctx.fillStyle = '#bb9b70';
    ctx.fillRect(-42, -20, 84, 4);
    ctx.fillRect(-42, 16, 84, 4);

    const colors = ['#b8fff0', '#ffe999', '#d6a5ff', '#ffffff'];
    for (let i = 0; i < 8; i++) {
      const x = -30 + (i % 4) * 20;
      const y = -10 + Math.floor(i / 4) * 18;
      const pulse = 0.6 + Math.sin(time * 3 + i) * 0.25;
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = pulse;
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillRect(x - 1, y - 5, 2, 10);
      ctx.fillStyle = '#55c7ab';
      ctx.fillRect(x - 7, y + 3, 5, 3);
      ctx.fillRect(x + 3, y + 3, 5, 3);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Lentera emas kecil untuk taman kiri Altar Suci Elf saja.
  function drawElfLantern(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const glow = 0.55 + Math.sin(time * 2.4 + prop.x * 0.05) * 0.15;
    ctx.fillStyle = `rgba(255, 217, 130, ${glow * 0.35})`;
    ctx.fillRect(-16, -26, 32, 32);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-2, -14, 4, 16);
    ctx.fillStyle = '#8a6a35';
    ctx.fillRect(-7, -24, 14, 3);
    ctx.fillRect(-7, -11, 14, 3);
    ctx.fillStyle = `rgba(255, 226, 150, ${glow})`;
    ctx.fillRect(-5, -21, 10, 10);
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(-2, -19, 4, 6);
    ctx.restore();
  }

  // Rumpun jamur ungu bercahaya kecil untuk taman kiri Altar Suci Elf saja.
  function drawElfMushroom(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const glow = 0.6 + Math.sin(time * 3 + prop.y * 0.05) * 0.2;
    ctx.fillStyle = `rgba(190, 150, 255, ${glow * 0.3})`;
    ctx.fillRect(-15, -14, 30, 18);
    const caps = [[-8, 0, 9], [1, -4, 12], [9, 1, 7]];
    for (const [x, y, w] of caps) {
      ctx.fillStyle = '#efe6ff';
      ctx.fillRect(x - 2, y, 4, 6);
      ctx.fillStyle = '#9b6dd6';
      ctx.fillRect(x - Math.floor(w / 2), y - 5, w, 6);
      ctx.fillStyle = '#e3d0ff';
      ctx.fillRect(x - 2, y - 4, 3, 2);
    }
    ctx.restore();
  }

  // --- Taman Penempa (di atas Rumah Penempa Besi, kolom 3-10 baris 2-7) ---

  // Alas taman: rumput mint terang, jalan setapak salib krem, dan hamparan
  // bunga pastel berpola di empat kuadran. Prop ini berjangkar di tengah
  // sisi utara taman (x=7 tile, y=2 tile) dan digambar sebelum karakter.
  function drawForgeGardenGround(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const T = 48;
    // Rumput taman (lebih terang dari hutan di sekelilingnya)
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#5cab62' : '#54a25b';
        ctx.fillRect(-4 * T + c * T, r * T, T, T);
      }
    }
    // Jalan setapak salib krem
    ctx.fillStyle = '#e9dcbc';
    ctx.fillRect(-T, 0, 2 * T, 6 * T);
    ctx.fillRect(-4 * T, 2 * T, 8 * T, T);
    // Kerikil jalan
    ctx.fillStyle = '#d3bf96';
    for (let i = 0; i < 40; i++) {
      const px = -44 + ((i * 37) % 84);
      const py = (i * 53) % (6 * T - 8);
      ctx.fillRect(px, py, 4, 3);
    }
    for (let i = 0; i < 36; i++) {
      const px = -4 * T + ((i * 61) % (8 * T - 8));
      const py = 2 * T + 6 + ((i * 29) % (T - 12));
      ctx.fillRect(px, py, 4, 3);
    }
    // Tepi batu jalan
    ctx.fillStyle = '#b7a67f';
    ctx.fillRect(-T - 3, 0, 3, 6 * T);
    ctx.fillRect(T, 0, 3, 6 * T);
    ctx.fillRect(-4 * T, 2 * T - 3, 8 * T, 3);
    ctx.fillRect(-4 * T, 3 * T, 8 * T, 3);
    // Hamparan bunga pastel berpola di kuadran taman
    const colors = ['#f9c5d5', '#cdb4f6', '#fff3b0', '#ffffff', '#f26b8a'];
    const quads = [[-4 * T + 10, 10], [T + 12, 10], [-4 * T + 10, 3 * T + 12], [T + 12, 3 * T + 12]];
    let n = 0;
    for (const [qx, qy] of quads) {
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 6; col++) {
          const fx = qx + col * 22 + (row % 2) * 10;
          const fy = qy + row * 20;
          ctx.fillStyle = '#3e7d46';
          ctx.fillRect(fx + 2, fy + 4, 2, 4);
          ctx.fillStyle = colors[n % colors.length];
          ctx.fillRect(fx, fy, 7, 5);
          ctx.fillStyle = '#fff6b3';
          ctx.fillRect(fx + 2, fy + 1, 3, 3);
          n++;
        }
      }
    }
    // Bingkai batu keliling taman
    ctx.fillStyle = '#9aa3ab';
    ctx.fillRect(-4 * T, -3, 8 * T, 4);
    ctx.fillRect(-4 * T, 6 * T - 1, 8 * T, 4);
    ctx.fillRect(-4 * T - 2, 0, 4, 6 * T);
    ctx.fillRect(4 * T - 2, 0, 4, 6 * T);
    ctx.restore();
  }

  // Pagar tanaman bulat berbunga untuk batas Taman Penempa.
  function drawGardenHedge(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-17, 6, 34, 7);
    ctx.fillStyle = '#2f6b38';
    ctx.fillRect(-17, -12, 34, 20);
    ctx.fillRect(-13, -17, 26, 8);
    ctx.fillStyle = '#3e8a49';
    ctx.fillRect(-14, -15, 28, 12);
    ctx.fillRect(-9, -19, 18, 6);
    ctx.fillStyle = '#57ab62';
    ctx.fillRect(-11, -16, 9, 5);
    ctx.fillRect(3, -13, 8, 5);
    const dots = [[-12, -8], [-3, -14], [7, -9], [12, -4], [-7, -3]];
    const colors = ['#f9c5d5', '#fff3b0', '#ffffff', '#f26b8a', '#cdb4f6'];
    dots.forEach(([dx, dy], i) => {
      ctx.fillStyle = colors[(i + Math.floor(prop.x / 48)) % colors.length];
      ctx.fillRect(dx, dy, 4, 4);
    });
    ctx.restore();
  }

  // Air mancur batu kecil beranimasi di tengah Taman Penempa.
  function drawGardenFountain(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-40, 14, 80, 12);
    // Bak batu
    ctx.fillStyle = '#7f878f';
    ctx.fillRect(-42, -6, 84, 24);
    ctx.fillRect(-36, -12, 72, 8);
    ctx.fillStyle = '#9ba3ab';
    ctx.fillRect(-42, -6, 84, 5);
    ctx.fillRect(-36, -12, 72, 4);
    // Air
    ctx.fillStyle = '#3b92cf';
    ctx.fillRect(-34, -9, 68, 10);
    const sparkle = Math.floor(time * 3) % 3;
    ctx.fillStyle = '#aee3ff';
    ctx.fillRect(-26 + sparkle * 9, -7, 12, 3);
    ctx.fillRect(8 - sparkle * 7, -4, 10, 3);
    // Tiang tengah + mangkuk atas
    ctx.fillStyle = '#747c85';
    ctx.fillRect(-5, -30, 10, 22);
    ctx.fillStyle = '#9ba3ab';
    ctx.fillRect(-16, -36, 32, 7);
    ctx.fillStyle = '#3b92cf';
    ctx.fillRect(-13, -38, 26, 4);
    // Semburan air
    ctx.fillStyle = '#cdefff';
    const drop = Math.floor(time * 6) % 4;
    ctx.fillRect(-2, -50 + drop, 4, 10);
    for (const sx of [-14, -8, 8, 14]) {
      ctx.fillRect(sx, -42 + ((drop + Math.abs(sx)) % 5), 3, 6);
    }
    ctx.restore();
  }

  // Bangku kayu taman.
  function drawGardenBench(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-26, 8, 52, 7);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-22, 2, 5, 10);
    ctx.fillRect(17, 2, 5, 10);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-27, -4, 54, 6);
    ctx.fillStyle = '#a36c40';
    ctx.fillRect(-27, -4, 54, 2);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-27, -16, 54, 5);
    ctx.fillRect(-27, -9, 54, 4);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-24, -16, 4, 13);
    ctx.fillRect(20, -16, 4, 13);
    ctx.restore();
  }

  // Semak topiari bulat di pot batu, sudut-sudut Taman Penempa.
  function drawGardenTopiary(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-15, 10, 30, 7);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-11, 2, 22, 11);
    ctx.fillStyle = '#a36c40';
    ctx.fillRect(-13, 0, 26, 4);
    ctx.fillStyle = '#2f6b38';
    ctx.fillRect(-16, -24, 32, 24);
    ctx.fillRect(-12, -30, 24, 8);
    ctx.fillStyle = '#3e8a49';
    ctx.fillRect(-13, -27, 26, 16);
    ctx.fillStyle = '#57ab62';
    ctx.fillRect(-9, -26, 10, 6);
    ctx.fillStyle = '#f9c5d5';
    ctx.fillRect(-11, -18, 4, 4);
    ctx.fillRect(7, -21, 4, 4);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(-2, -12, 4, 4);
    ctx.restore();
  }

  // Gerbang lengkung berbunga di pintu masuk selatan Taman Penempa.
  function drawGardenArch(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    if (prop.rot) ctx.rotate(prop.rot);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-52, 4, 14, 6);
    ctx.fillRect(38, 4, 14, 6);
    // Tiang kayu
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-48, -64, 8, 68);
    ctx.fillRect(40, -64, 8, 68);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-48, -64, 3, 68);
    ctx.fillRect(40, -64, 3, 68);
    // Lengkung atas bertingkat
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-52, -70, 104, 8);
    ctx.fillRect(-38, -78, 76, 8);
    ctx.fillRect(-20, -84, 40, 7);
    // Sulur daun + bunga gantung
    const sway = Math.round(Math.sin(time * 2) * 2);
    ctx.fillStyle = '#3e8a49';
    for (let x = -50; x <= 46; x += 12) {
      ctx.fillRect(x, -74 - (Math.abs(x) < 22 ? 8 : 0), 10, 7);
    }
    for (let x = -46; x <= 42; x += 16) {
      ctx.fillRect(x + sway, -62, 3, 9);
    }
    const colors = ['#f9c5d5', '#f26b8a', '#fff3b0', '#cdb4f6'];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-48 + i * 13, -72 - (i > 1 && i < 6 ? 8 : 0), 6, 6);
      ctx.fillRect(-44 + i * 13 + sway, -54, 5, 5);
    }
    ctx.restore();
  }

  // --- Sarang Naga (lahan kosong di kiri Kuil Api Naga) ---

  // Alas tanah basal Kawasan Naga: menutupi seluruh lahan kiri kuil
  // (kolom 12,0-17,2 baris 19,0-24,6), retakan lava bercahaya, dan
  // jalan batu salib di kolom 14 / baris 21.
  function drawDragonGround(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const T = 48;
    const x0 = -2.6 * T, w = 5.2 * T, h = 5.6 * T;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#4b3a36' : '#44332f';
        ctx.fillRect(x0 + c * T, r * T, T, Math.min(T, h - r * T));
      }
    }
    // Bercak abu dan batu kecil
    for (let i = 0; i < 46; i++) {
      const px = x0 + ((i * 53) % Math.floor(w - 12));
      const py = (i * 71) % Math.floor(h - 10);
      ctx.fillStyle = i % 3 === 0 ? '#5d4a42' : '#382a26';
      ctx.fillRect(px, py, 9, 5);
    }
    // Retakan lava bercahaya berdenyut
    const glow = 0.55 + Math.sin(time * 3) * 0.2;
    ctx.fillStyle = `rgba(255, 92, 31, ${glow})`;
    for (let i = 0; i < 14; i++) {
      const px = x0 + 14 + ((i * 67) % Math.floor(w - 40));
      const py = 12 + ((i * 83) % Math.floor(h - 30));
      ctx.fillRect(px, py, 22, 3);
      ctx.fillRect(px + 8, py + 3, 3, 10);
    }
    // Jalan batu salib
    ctx.fillStyle = '#8a7a68';
    ctx.fillRect(-0.6 * T, 0, T, h);
    ctx.fillRect(x0, 2 * T, w, T);
    ctx.fillStyle = '#776652';
    for (let i = 0; i < 30; i++) {
      ctx.fillRect(-0.6 * T + 5 + ((i * 29) % 36), (i * 43) % Math.floor(h - 8), 6, 4);
      ctx.fillRect(x0 + ((i * 61) % Math.floor(w - 10)), 2 * T + 6 + ((i * 17) % 34), 6, 4);
    }
    // Bingkai batu keliling kawasan
    ctx.fillStyle = '#6e5a4e';
    ctx.fillRect(x0, -3, w, 4);
    ctx.fillRect(x0, h - 1, w, 4);
    ctx.fillRect(x0 - 2, 0, 4, h);
    ctx.fillRect(x0 + w - 2, 0, 4, h);
    ctx.restore();
  }

  // Sarang jerami besar dengan tiga telur naga bercahaya.
  function drawDragonNest(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(-52, 18, 104, 14);
    // Jerami sarang berlapis
    ctx.fillStyle = '#8a6a35';
    ctx.fillRect(-54, -6, 108, 28);
    ctx.fillRect(-46, -14, 92, 10);
    ctx.fillStyle = '#b08b4a';
    ctx.fillRect(-48, -10, 96, 20);
    ctx.fillStyle = '#c9a45c';
    for (let i = 0; i < 14; i++) {
      const sx = -46 + ((i * 29) % 88);
      const sy = -8 + ((i * 17) % 24);
      ctx.fillRect(sx, sy, 12, 3);
    }
    ctx.fillStyle = '#6e5327';
    ctx.fillRect(-54, 16, 108, 6);
    // Tiga telur naga bercahaya berdenyut
    const eggs = [[-24, -16, '#7af5de'], [0, -24, '#ffb3c8'], [24, -16, '#cdb4f6']];
    eggs.forEach(([ex, ey, color], i) => {
      const pulse = 0.55 + Math.sin(time * 2.6 + i * 2.1) * 0.2;
      ctx.fillStyle = color;
      ctx.globalAlpha = pulse * 0.45;
      ctx.fillRect(ex - 16, ey - 16, 32, 36);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillRect(ex - 10, ey - 8, 20, 24);
      ctx.fillRect(ex - 7, ey - 14, 14, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(ex - 6, ey - 10, 5, 9);
      ctx.fillStyle = 'rgba(90, 60, 120, 0.55)';
      ctx.fillRect(ex + 2, ey + 2, 5, 5);
      ctx.fillRect(ex - 8, ey + 7, 4, 4);
    });
    ctx.restore();
  }

  // Obor api kecil untuk Sarang Naga.
  function drawDragonTorch(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-9, 8, 18, 6);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-3, -16, 6, 26);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-7, -20, 14, 6);
    const flicker = Math.sin(time * 9 + prop.x) * 2;
    ctx.fillStyle = '#ff7b2f';
    ctx.fillRect(-7, -34 + flicker, 14, 15);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(-4, -31 + flicker, 8, 11);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-2, -27 + flicker, 4, 7);
    ctx.restore();
  }

  // Kristal ungu bercahaya untuk Sarang Naga.
  function drawDragonCrystal(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const glow = 0.5 + Math.sin(time * 3 + prop.y * 0.05) * 0.18;
    ctx.fillStyle = `rgba(190, 150, 255, ${glow * 0.35})`;
    ctx.fillRect(-18, -34, 36, 42);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-14, 6, 28, 7);
    const shards = [[-11, -18, 9], [-2, -32, 11], [8, -14, 8]];
    for (const [sx, sy, w] of shards) {
      ctx.fillStyle = '#8b5cf6';
      ctx.fillRect(sx, sy, w, -sy + 8);
      ctx.fillRect(sx + 2, sy - 6, w - 4, 7);
      ctx.fillStyle = '#c4b5fd';
      ctx.fillRect(sx + 2, sy - 4, 3, -sy + 4);
    }
    ctx.restore();
  }

  // Papan nama kayu "SARANG NAGA".
  function drawDragonNestSign(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-16, 10, 32, 6);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-3, -8, 6, 20);
    ctx.fillStyle = '#3b2110';
    ctx.fillRect(-52, -30, 104, 24);
    ctx.fillStyle = '#522e17';
    ctx.fillRect(-49, -27, 98, 18);
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 2;
    ctx.strokeRect(-51, -29, 102, 22);
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px VT323, monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('KAWASAN NAGA', 0, -14);
    ctx.restore();
  }

  function drawDragonArena(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(-48, 16, 96, 18);
    ctx.fillStyle = '#4a3d38';
    ctx.fillRect(-48, -28, 96, 56);
    ctx.fillStyle = '#7a6255';
    ctx.fillRect(-43, -23, 86, 46);
    ctx.fillStyle = '#291716';
    ctx.fillRect(-35, -15, 70, 30);

    const glow = 0.58 + Math.sin(time * 5) * 0.17;
    ctx.fillStyle = `rgba(255, 92, 31, ${glow})`;
    ctx.fillRect(-30, -10, 60, 20);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(-22, -7, 44, 14);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-12, -4, 24, 8);

    ctx.fillStyle = '#d98b3d';
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      const x = Math.round(Math.cos(a) * 42);
      const y = Math.round(Math.sin(a) * 27);
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    ctx.restore();
  }

  // --- Lapangan Kurcaci (tanah besar kiri bawah Rumah Penempa Besi,
  // kolom 2-11 baris 15-23): kebun, pasar, lapangan latihan, bengkel ---

  // Alas kawasan: empat kuadran berpola jelas + jalan salib krem.
  // Berjangkar di tengah sisi utara kawasan (x=7 tile, y=15 tile).
  function drawDwarfGround(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const T = 48;
    // Tanah padat dasar seluruh kawasan
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 10; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#a98a5f' : '#a08055';
        ctx.fillRect(-5 * T + c * T, r * T, T, T);
      }
    }
    // Kuadran barat laut: kebun sayur — petak tanah cokelat berbaris rapi
    ctx.fillStyle = '#5d4031';
    ctx.fillRect(-5 * T + 8, 8, 4 * T - 16, 4 * T - 16);
    for (let bed = 0; bed < 4; bed++) {
      const by = 16 + bed * 44;
      ctx.fillStyle = '#6e4c33';
      ctx.fillRect(-5 * T + 16, by, 4 * T - 32, 32);
      ctx.fillStyle = '#7d5839';
      ctx.fillRect(-5 * T + 16, by, 4 * T - 32, 5);
      // Barisan tanaman: daun hijau + buah oranye/merah berselang
      for (let i = 0; i < 8; i++) {
        const px = -5 * T + 28 + i * 20;
        ctx.fillStyle = '#3e8a49';
        ctx.fillRect(px, by + 10, 12, 8);
        ctx.fillRect(px + 3, by + 6, 6, 5);
        ctx.fillStyle = (i + bed) % 2 === 0 ? '#f2852f' : '#e04b4b';
        ctx.fillRect(px + 4, by + 20, 5, 5);
      }
    }
    // Kuadran timur laut: plaza pasar — batu bulat (cobble) berpola
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#9a8a72' : '#8f7f66';
        ctx.fillRect(T + c * T, r * T, T, T);
        ctx.fillStyle = '#7d6e57';
        ctx.fillRect(T + c * T + 8, r * T + 10, 12, 7);
        ctx.fillRect(T + c * T + 28, r * T + 30, 12, 7);
        ctx.fillStyle = '#b3a184';
        ctx.fillRect(T + c * T + 10, r * T + 11, 7, 3);
        ctx.fillRect(T + c * T + 30, r * T + 31, 7, 3);
      }
    }
    // Karpet belang di bawah kedua stand pasar
    for (const [rx, col] of [[62, '#b23a48'], [144, '#2f7d7a']]) {
      ctx.fillStyle = col;
      ctx.fillRect(rx, 52, 82, 58);
      ctx.fillStyle = '#e9dcbc';
      ctx.fillRect(rx, 52, 82, 5);
      ctx.fillRect(rx, 105, 82, 5);
      ctx.fillRect(rx + 36, 52, 10, 58);
    }
    // Kuadran barat daya: lapangan latihan — pasir padat + lingkaran arena
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#c2a878' : '#b89e6e';
        ctx.fillRect(-5 * T + c * T, 5 * T + r * T, T, T);
      }
    }
    ctx.fillStyle = '#a68c5c';
    for (let i = 0; i < 40; i++) {
      const a = (Math.PI * 2 * i) / 40;
      const px = Math.round(-3 * T + Math.cos(a) * 82);
      const py = Math.round(7 * T + Math.sin(a) * 58);
      ctx.fillRect(px - 4, py - 3, 8, 6);
    }
    ctx.fillStyle = '#8a734c';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect(-5 * T + 14 + ((i * 61) % (4 * T - 28)), 5 * T + 12 + ((i * 47) % (4 * T - 24)), 7, 4);
    }
    // Kuadran tenggara: bengkel terbuka — kerikil abu + dek papan kayu
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#7d7468' : '#726a5f';
        ctx.fillRect(T + c * T, 5 * T + r * T, T, T);
        ctx.fillStyle = '#8f8678';
        ctx.fillRect(T + c * T + 9 + ((r * 13 + c * 7) % 18), 5 * T + r * T + 12, 8, 5);
        ctx.fillRect(T + c * T + 26, 5 * T + r * T + 32, 7, 4);
      }
    }
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(T + 10, 5 * T + 12, 4 * T - 20, 62);
    ctx.fillStyle = '#8a5a33';
    for (let px = T + 12; px < 5 * T - 14; px += 24) {
      ctx.fillRect(px, 5 * T + 14, 20, 58);
    }
    ctx.fillStyle = '#57351b';
    ctx.fillRect(T + 10, 5 * T + 40, 4 * T - 20, 4);
    // Jalan salib krem berubin batu
    ctx.fillStyle = '#e3d3ac';
    ctx.fillRect(-T, 0, 2 * T, 9 * T);
    ctx.fillRect(-5 * T, 4 * T, 10 * T, T);
    ctx.fillStyle = '#cbb98d';
    for (let y = 0; y <= 9 * T; y += T) ctx.fillRect(-T, y, 2 * T, 3);
    for (let x = -5 * T; x <= 5 * T; x += T) ctx.fillRect(x, 4 * T, 3, T);
    ctx.fillStyle = '#b7a67f';
    ctx.fillRect(-T - 3, 0, 3, 9 * T);
    ctx.fillRect(T, 0, 3, 9 * T);
    ctx.fillRect(-5 * T, 4 * T - 3, 10 * T, 3);
    ctx.fillRect(-5 * T, 5 * T, 10 * T, 3);
    ctx.fillStyle = '#d3bf96';
    for (let i = 0; i < 44; i++) {
      ctx.fillRect(-40 + ((i * 37) % 76), (i * 53) % (9 * T - 8), 4, 3);
      ctx.fillRect(-5 * T + ((i * 61) % (10 * T - 8)), 4 * T + 7 + ((i * 29) % (T - 14)), 4, 3);
    }
    // Bingkai batu keliling kawasan
    ctx.fillStyle = '#9aa3ab';
    ctx.fillRect(-5 * T, -3, 10 * T, 4);
    ctx.fillRect(-5 * T, 9 * T - 1, 10 * T, 4);
    ctx.fillRect(-5 * T - 2, 0, 4, 9 * T);
    ctx.fillRect(5 * T - 2, 0, 4, 9 * T);
    ctx.restore();
  }

  // Sumur batu dengan atap kayu dan ember di persimpangan jalan salib.
  function drawDwarfWell(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-36, 16, 72, 12);
    // Dinding sumur batu
    ctx.fillStyle = '#747c85';
    ctx.fillRect(-34, -8, 68, 28);
    ctx.fillStyle = '#9ba3ab';
    ctx.fillRect(-34, -8, 68, 6);
    ctx.fillRect(-34, 6, 68, 4);
    ctx.fillStyle = '#5c636b';
    for (const bx of [-22, -4, 14]) ctx.fillRect(bx, -2, 4, 20);
    // Air di dalam sumur
    ctx.fillStyle = '#256fa8';
    ctx.fillRect(-28, -14, 56, 9);
    const sparkle = Math.floor(time * 3) % 3;
    ctx.fillStyle = '#73c4f5';
    ctx.fillRect(-20 + sparkle * 12, -12, 14, 3);
    // Tiang + atap segitiga bertingkat
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-32, -46, 7, 40);
    ctx.fillRect(25, -46, 7, 40);
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(-42, -52, 84, 9);
    ctx.fillRect(-30, -60, 60, 8);
    ctx.fillRect(-17, -67, 34, 7);
    ctx.fillStyle = '#a34a38';
    ctx.fillRect(-42, -52, 84, 3);
    ctx.fillRect(-30, -60, 60, 3);
    // Palang + tali + ember
    ctx.fillStyle = '#57351b';
    ctx.fillRect(-28, -42, 56, 6);
    ctx.fillStyle = '#d5b889';
    ctx.fillRect(-2, -36, 4, 16);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-9, -21, 18, 13);
    ctx.fillStyle = '#a36c40';
    ctx.fillRect(-9, -21, 18, 4);
    ctx.fillStyle = '#3b92cf';
    ctx.fillRect(-6, -19, 12, 3);
    ctx.restore();
  }

  // Stand pasar kurcaci: meja kayu, dagangan, atap belang.
  function drawMarketStall(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const stripe = prop.variant === 1 ? '#2f7d7a' : '#b23a48';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-40, 14, 80, 11);
    // Tiang stand
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-38, -44, 6, 60);
    ctx.fillRect(32, -44, 6, 60);
    // Meja + dagangan (roti, botol, kain)
    ctx.fillStyle = '#57351b';
    ctx.fillRect(-40, -6, 80, 24);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-40, -10, 80, 7);
    ctx.fillStyle = '#d9a441';
    for (const bx of [-32, -18, -4]) ctx.fillRect(bx, -20, 12, 9);
    ctx.fillStyle = '#f2c14e';
    for (const bx of [-30, -16, -2]) ctx.fillRect(bx, -19, 7, 3);
    ctx.fillStyle = '#7bc4ff';
    ctx.fillRect(12, -24, 6, 13);
    ctx.fillStyle = '#f26b8a';
    ctx.fillRect(21, -22, 6, 11);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(29, -20, 8, 9);
    // Atap belang miring bertingkat + rumbai
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripe : '#f2e4c4';
      ctx.fillRect(-46 + i * 16, -58, 16, 12);
      ctx.fillRect(-46 + i * 16, -46, 16, 5);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(-46, -49, 96, 3);
    ctx.fillStyle = '#e8b948';
    for (let i = 0; i < 8; i++) ctx.fillRect(-42 + i * 12, -41, 5, 5);
    ctx.restore();
  }

  // Orang-orangan sawah kebun Senshi.
  function drawScarecrow(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const sway = Math.round(Math.sin(time * 2.2 + prop.x) * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-16, 10, 32, 7);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-3, -34, 6, 46);
    ctx.fillRect(-24, -26 + sway, 48, 5);
    // Baju tambal sulam
    ctx.fillStyle = '#3f6d8e';
    ctx.fillRect(-13, -28, 26, 30);
    ctx.fillStyle = '#b23a48';
    ctx.fillRect(-13, -14, 12, 12);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(2, -24, 9, 9);
    // Jerami di lengan dan leher
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(-27, -24 + sway, 8, 10);
    ctx.fillRect(19, -24 + sway, 8, 10);
    ctx.fillRect(-8, -34, 16, 7);
    // Kepala labu + topi jerami
    ctx.fillStyle = '#f2852f';
    ctx.fillRect(-10, -50, 20, 17);
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(-6, -44, 4, 4);
    ctx.fillRect(3, -44, 4, 4);
    ctx.fillRect(-5, -37, 11, 3);
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(-17, -54, 34, 6);
    ctx.fillRect(-10, -62, 20, 8);
    ctx.restore();
  }

  // Tumpukan peti kayu berpalang.
  function drawCrateStack(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-26, 12, 52, 8);
    const crate = (x, y, s) => {
      ctx.fillStyle = '#8a5a33';
      ctx.fillRect(x, y, s, s);
      ctx.fillStyle = '#a36c40';
      ctx.fillRect(x, y, s, 5);
      ctx.strokeStyle = '#57351b';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + s - 2, y + s - 2);
      ctx.moveTo(x + s - 2, y + 2);
      ctx.lineTo(x + 2, y + s - 2);
      ctx.stroke();
    };
    crate(-26, -14, 28);
    crate(0, -12, 26);
    crate(-14, -38, 26);
    ctx.restore();
  }

  // Kelompok tong kayu berlingkar besi.
  function drawBarrelCluster(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-27, 12, 54, 8);
    const barrel = (x, y) => {
      ctx.fillStyle = '#7a4e2a';
      ctx.fillRect(x, y, 24, 30);
      ctx.fillRect(x - 2, y + 6, 28, 18);
      ctx.fillStyle = '#96683c';
      ctx.fillRect(x + 3, y, 6, 30);
      ctx.fillStyle = '#3c3f45';
      ctx.fillRect(x - 2, y + 5, 28, 4);
      ctx.fillRect(x - 2, y + 21, 28, 4);
      ctx.fillStyle = '#a97a4a';
      ctx.fillRect(x + 2, y - 3, 20, 5);
    };
    barrel(-26, -16);
    barrel(2, -14);
    barrel(-12, -34);
    ctx.restore();
  }

  // Boneka target latihan berlapis jerami dengan perisai sasaran.
  function drawTrainingDummy(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-17, 12, 34, 7);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-3, -30, 6, 44);
    ctx.fillRect(-18, -24, 36, 5);
    // Badan jerami terikat tali
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(-13, -30, 26, 34);
    ctx.fillStyle = '#b08b4a';
    for (let i = 0; i < 5; i++) ctx.fillRect(-13, -26 + i * 7, 26, 3);
    ctx.fillStyle = '#8a6a35';
    ctx.fillRect(-13, -12, 26, 4);
    // Kepala jerami
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(-9, -46, 18, 15);
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(-5, -40, 3, 3);
    ctx.fillRect(3, -40, 3, 3);
    // Perisai sasaran di dada
    ctx.fillStyle = '#f2e4c4';
    ctx.fillRect(-11, -26, 22, 20);
    ctx.fillStyle = '#b23a48';
    ctx.fillRect(-8, -23, 16, 14);
    ctx.fillStyle = '#f2e4c4';
    ctx.fillRect(-5, -20, 10, 8);
    ctx.fillStyle = '#b23a48';
    ctx.fillRect(-2, -18, 4, 4);
    ctx.restore();
  }

  // Rak senjata: pedang, kapak, dan perisai kurcaci.
  function drawWeaponRack(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-30, 12, 60, 8);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-28, -34, 6, 48);
    ctx.fillRect(22, -34, 6, 48);
    ctx.fillRect(-30, -30, 60, 6);
    ctx.fillRect(-30, 2, 60, 6);
    // Pedang
    ctx.fillStyle = '#d5d8dc';
    ctx.fillRect(-19, -26, 5, 26);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(-22, -4, 11, 4);
    ctx.fillStyle = '#57351b';
    ctx.fillRect(-18, 0, 3, 8);
    // Kapak
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-6, -24, 4, 32);
    ctx.fillStyle = '#9ba3ab';
    ctx.fillRect(-14, -28, 12, 12);
    ctx.fillRect(-16, -25, 4, 7);
    // Perisai bundar
    ctx.fillStyle = '#7a4e2a';
    ctx.fillRect(6, -24, 22, 26);
    ctx.fillRect(9, -27, 16, 4);
    ctx.fillRect(9, 1, 16, 4);
    ctx.fillStyle = '#b23a48';
    ctx.fillRect(14, -24, 6, 26);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(13, -15, 8, 8);
    ctx.restore();
  }

  // Bal jerami gulung terikat tali.
  function drawHayBale(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-26, 12, 52, 8);
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(-26, -18, 52, 32);
    ctx.fillRect(-20, -24, 40, 8);
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(-22, -14, 44, 8);
    ctx.fillStyle = '#b08b4a';
    for (let i = 0; i < 6; i++) ctx.fillRect(-22 + ((i * 17) % 40), -8 + (i % 3) * 7, 12, 3);
    ctx.fillStyle = '#8a6a35';
    ctx.fillRect(-14, -24, 4, 38);
    ctx.fillRect(10, -24, 4, 38);
    ctx.restore();
  }

  // Meja kerja bengkel: papan, landasan kecil, perkakas, lampu minyak.
  function drawWorkbench(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-38, 14, 76, 10);
    ctx.fillStyle = '#57351b';
    ctx.fillRect(-34, -4, 8, 20);
    ctx.fillRect(26, -4, 8, 20);
    ctx.fillRect(-38, -14, 76, 11);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-38, -14, 76, 4);
    // Landasan kecil
    ctx.fillStyle = '#3c3f45';
    ctx.fillRect(-30, -24, 22, 7);
    ctx.fillRect(-24, -18, 10, 5);
    ctx.fillStyle = '#9ba3ab';
    ctx.fillRect(-30, -24, 22, 3);
    // Palu + bilah pedang di meja
    ctx.fillStyle = '#d5d8dc';
    ctx.fillRect(-2, -18, 26, 4);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(22, -19, 4, 6);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(4, -26, 14, 4);
    ctx.fillStyle = '#596168';
    ctx.fillRect(14, -30, 9, 9);
    // Lampu minyak menyala
    const flicker = Math.sin(time * 9 + prop.x) * 1.5;
    ctx.fillStyle = '#8a6a35';
    ctx.fillRect(30, -24, 8, 10);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(31, -31 + flicker, 6, 7);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(32, -29 + flicker, 4, 4);
    ctx.restore();
  }

  // Tumpukan kayu gelondongan berujung lingkaran tahun.
  function drawLogPile(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-36, 14, 72, 10);
    const log = (x, y) => {
      ctx.fillStyle = '#6e4c33';
      ctx.fillRect(x, y, 62, 15);
      ctx.fillStyle = '#7d5839';
      ctx.fillRect(x, y, 62, 5);
      ctx.fillStyle = '#d5b889';
      ctx.fillRect(x + 52, y + 1, 12, 13);
      ctx.fillStyle = '#b08b4a';
      ctx.fillRect(x + 55, y + 4, 6, 7);
      ctx.fillStyle = '#8a6a35';
      ctx.fillRect(x + 57, y + 6, 3, 3);
    };
    log(-34, 0);
    log(-30, -14);
    log(-26, -28);
    ctx.restore();
  }

  // Tumpukan bijih besi berkilau di gerobak tambang kecil.
  function drawOrePile(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-34, 14, 68, 10);
    const rocks = [[-30, -6, 26, 20], [-8, -12, 28, 26], [16, -6, 24, 20], [-16, -26, 30, 18]];
    for (const [x, y, w, h] of rocks) {
      ctx.fillStyle = '#5c636b';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#7f878f';
      ctx.fillRect(x + 3, y + 3, w - 10, 6);
      ctx.fillStyle = '#c97b3f';
      ctx.fillRect(x + 6, y + 9, 6, 5);
      ctx.fillRect(x + w - 12, y + h - 9, 5, 4);
      const glint = Math.floor(time * 2 + x) % 3 === 0;
      if (glint) {
        ctx.fillStyle = '#ffe9b0';
        ctx.fillRect(x + 10, y + 5, 3, 3);
      }
    }
    ctx.restore();
  }

  // Gerobak dorong kayu bermuatan karung dan peti.
  function drawHandCart(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.fillRect(-38, 16, 76, 10);
    // Pegangan dorong
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(24, -2, 20, 5);
    ctx.fillRect(24, 8, 20, 5);
    // Bak gerobak
    ctx.fillStyle = '#7a4e2a';
    ctx.fillRect(-36, -16, 62, 26);
    ctx.fillStyle = '#96683c';
    ctx.fillRect(-36, -16, 62, 6);
    ctx.fillStyle = '#57351b';
    for (const px of [-28, -12, 4, 18]) ctx.fillRect(px, -14, 4, 22);
    // Muatan karung + peti kecil
    ctx.fillStyle = '#cbb98d';
    ctx.fillRect(-30, -30, 24, 16);
    ctx.fillRect(-26, -35, 16, 7);
    ctx.fillStyle = '#b7a67f';
    ctx.fillRect(-30, -22, 24, 4);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-2, -32, 24, 18);
    ctx.strokeStyle = '#57351b';
    ctx.lineWidth = 3;
    ctx.strokeRect(-1, -31, 22, 16);
    // Roda besar berjeruji
    ctx.fillStyle = '#57351b';
    ctx.fillRect(-18, 8, 26, 22);
    ctx.fillRect(-22, 12, 34, 14);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-14, 12, 18, 14);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(-8, 16, 6, 6);
    ctx.restore();
  }

  // Tiang bendera kurcaci (merah-emas) berkibar.
  function drawBannerPole(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    const wave = Math.round(Math.sin(time * 4 + prop.y) * 3);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-10, 10, 20, 6);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-3, -58, 6, 70);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(-5, -64, 10, 8);
    // Bendera segitiga bertingkat
    ctx.fillStyle = '#b23a48';
    ctx.fillRect(3, -56, 30 + wave, 12);
    ctx.fillRect(3, -44, 22 + wave, 8);
    ctx.fillRect(3, -36, 13 + wave, 7);
    ctx.fillStyle = '#e8b948';
    ctx.fillRect(8, -52, 8, 8);
    ctx.restore();
  }

  // Papan nama kayu "LAPANGAN KURCACI" di gerbang utara.
  function drawDwarfSign(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(-18, 12, 36, 6);
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(-3, -10, 6, 24);
    ctx.fillStyle = '#3b2110';
    ctx.fillRect(-66, -34, 132, 26);
    ctx.fillStyle = '#522e17';
    ctx.fillRect(-63, -31, 126, 20);
    ctx.strokeStyle = '#e8b948';
    ctx.lineWidth = 2;
    ctx.strokeRect(-65, -33, 130, 24);
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px VT323, monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('LAPANGAN KURCACI', 0, -17);
    ctx.restore();
  }

  // Segmen pagar kayu kawasan (bisa diputar untuk sisi barat/timur).
  function drawWoodFence(prop, time) {
    ctx.save();
    ctx.translate(Math.round(prop.x), Math.round(prop.y));
    if (prop.rot) ctx.rotate(prop.rot);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-20, 8, 40, 6);
    // Palang mendatar dua tingkat
    ctx.fillStyle = '#7a4e2a';
    ctx.fillRect(-20, -18, 40, 6);
    ctx.fillRect(-20, -4, 40, 6);
    ctx.fillStyle = '#96683c';
    ctx.fillRect(-20, -18, 40, 2);
    ctx.fillRect(-20, -4, 40, 2);
    // Tiang runcing
    for (const px of [-18, -3, 12]) {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(px, -26, 7, 38);
      ctx.fillRect(px + 1, -31, 5, 6);
      ctx.fillStyle = '#8a5a33';
      ctx.fillRect(px, -26, 3, 38);
    }
    ctx.restore();
  }

  function drawProp(prop, time) {
    if (prop.type === 'stove') {
      drawStove(prop, time);
      return;
    }
    if (prop.type === 'forgeStation') {
      drawForgeStation(prop, time);
      return;
    }
    if (prop.type === 'elfGarden') {
      drawElfGarden(prop, time);
      return;
    }
    if (prop.type === 'elfLantern') {
      drawElfLantern(prop, time);
      return;
    }
    if (prop.type === 'elfMushroom') {
      drawElfMushroom(prop, time);
      return;
    }
    if (prop.type === 'forgeGardenGround') {
      drawForgeGardenGround(prop, time);
      return;
    }
    if (prop.type === 'gardenHedge') {
      drawGardenHedge(prop, time);
      return;
    }
    if (prop.type === 'gardenFountain') {
      drawGardenFountain(prop, time);
      return;
    }
    if (prop.type === 'gardenBench') {
      drawGardenBench(prop, time);
      return;
    }
    if (prop.type === 'gardenTopiary') {
      drawGardenTopiary(prop, time);
      return;
    }
    if (prop.type === 'gardenArch') {
      drawGardenArch(prop, time);
      return;
    }
    if (prop.type === 'dragonGround') {
      drawDragonGround(prop, time);
      return;
    }
    if (prop.type === 'dragonNest') {
      drawDragonNest(prop, time);
      return;
    }
    if (prop.type === 'dragonTorch') {
      drawDragonTorch(prop, time);
      return;
    }
    if (prop.type === 'dragonCrystal') {
      drawDragonCrystal(prop, time);
      return;
    }
    if (prop.type === 'dragonNestSign') {
      drawDragonNestSign(prop, time);
      return;
    }
    if (prop.type === 'dragonArena') {
      drawDragonArena(prop, time);
      return;
    }
    const dwarfDraw = {
      dwarfGround: drawDwarfGround,
      dwarfWell: drawDwarfWell,
      marketStall: drawMarketStall,
      scarecrow: drawScarecrow,
      crateStack: drawCrateStack,
      barrelCluster: drawBarrelCluster,
      trainingDummy: drawTrainingDummy,
      weaponRack: drawWeaponRack,
      hayBale: drawHayBale,
      workbench: drawWorkbench,
      logPile: drawLogPile,
      orePile: drawOrePile,
      handCart: drawHandCart,
      bannerPole: drawBannerPole,
      dwarfSign: drawDwarfSign,
      woodFence: drawWoodFence,
    }[prop.type];
    if (dwarfDraw) {
      dwarfDraw(prop, time);
      return;
    }

    let spr;
    let scale = 3;
    if (prop.type === 'campfire') {
      const f = Math.floor(time * 6) % 2;
      spr = SpriteSystem.envSprites[`campfire_${f}`];
    } else {
      spr = SpriteSystem.envSprites[prop.type];
    }
    if (!spr) return;

    const w = spr.width * scale;
    const h = spr.height * scale;
    const x = Math.round(prop.x - w / 2);
    const y = Math.round(prop.y - h + 12);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(Math.round(prop.x - w * 0.32), Math.round(prop.y - 4), Math.round(w * 0.64), 12);

    ctx.drawImage(spr, x, y, w, h);

    // Stylish beveled wooden signboard mounted RIGHT ABOVE THE DOOR of Rumah Penempa Besi
    if (prop.type === 'forgeHouse') {
      const signW = 180;
      const signH = 40;
      const sx = Math.round(prop.x - signW / 2);
      const sy = Math.round(y + 84);

      // Subtle drop shadow onto wall
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(sx + 3, sy + 4, signW, signH);

      // Warm dark wood plaque with beveled gold frame
      ctx.fillStyle = '#3b2110';
      ctx.fillRect(sx, sy, signW, signH);
      ctx.fillStyle = '#522e17';
      ctx.fillRect(sx + 3, sy + 3, signW - 6, signH - 6);
      ctx.strokeStyle = '#e8b948';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx + 1, sy + 1, signW - 2, signH - 2);

      // Golden corner rivets
      ctx.fillStyle = '#ffe580';
      ctx.fillRect(sx + 5, sy + 5, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + 5, 3, 3);
      ctx.fillRect(sx + 5, sy + signH - 8, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + signH - 8, 3, 3);

      // Crisp centered text
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px VT323, monospace';
      ctx.fillStyle = '#ffe580';
      ctx.fillText('RUMAH PENEMPA BESI', Math.round(prop.x), sy + 18);
      ctx.font = '16px VT323, monospace';
      ctx.fillStyle = '#f2e4c4';
      ctx.fillText('Profile User', Math.round(prop.x), sy + 33);
    }

    // Stylish beveled Elven signboard mounted RIGHT ABOVE THE DOOR of Altar Suci Elf
    if (prop.type === 'elfSanctuary') {
      const signW = 184;
      const signH = 40;
      const sx = Math.round(prop.x - signW / 2);
      const sy = Math.round(y + 82);

      // Subtle drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.40)';
      ctx.fillRect(sx + 3, sy + 4, signW, signH);

      // Deep emerald plaque with glowing cyan-gold border
      ctx.fillStyle = '#12332c';
      ctx.fillRect(sx, sy, signW, signH);
      ctx.fillStyle = '#1a4a3f';
      ctx.fillRect(sx + 3, sy + 3, signW - 6, signH - 6);
      ctx.strokeStyle = '#7af5de';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx + 1, sy + 1, signW - 2, signH - 2);

      // Gold corner gems
      ctx.fillStyle = '#ffe580';
      ctx.fillRect(sx + 5, sy + 5, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + 5, 3, 3);
      ctx.fillRect(sx + 5, sy + signH - 8, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + signH - 8, 3, 3);

      // Crisp centered text
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px VT323, monospace';
      ctx.fillStyle = '#b8fff0';
      ctx.fillText('ALTAR SUCI ELF', Math.round(prop.x), sy + 18);
      ctx.font = '16px VT323, monospace';
      ctx.fillStyle = '#ffe999';
      ctx.fillText('Galeri Proyek', Math.round(prop.x), sy + 33);
    }

    // Stylish beveled signboard mounted RIGHT ABOVE THE DOOR of Gubuk Catfolk
    if (prop.type === 'catfolkHut') {
      const signW = 184;
      const signH = 40;
      const sx = Math.round(prop.x - signW / 2);
      const sy = Math.round(y + 84);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(sx + 3, sy + 4, signW, signH);
      ctx.fillStyle = '#471e3b';
      ctx.fillRect(sx, sy, signW, signH);
      ctx.fillStyle = '#632b52';
      ctx.fillRect(sx + 3, sy + 3, signW - 6, signH - 6);
      ctx.strokeStyle = '#f29eb0';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx + 1, sy + 1, signW - 2, signH - 2);

      ctx.fillStyle = '#ffe580';
      ctx.fillRect(sx + 5, sy + 5, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + 5, 3, 3);
      ctx.fillRect(sx + 5, sy + signH - 8, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + signH - 8, 3, 3);

      ctx.textAlign = 'center';
      ctx.font = 'bold 20px VT323, monospace';
      ctx.fillStyle = '#ffd1e3';
      ctx.fillText('GUBUK CATFOLK', Math.round(prop.x), sy + 18);
      ctx.font = '16px VT323, monospace';
      ctx.fillStyle = '#ffe999';
      ctx.fillText('Skill & Pengalaman', Math.round(prop.x), sy + 33);
    }

    // Stylish beveled signboard mounted RIGHT ABOVE THE DOOR of Kuil Api Naga
    if (prop.type === 'dragonShrine') {
      const signW = 184;
      const signH = 40;
      const sx = Math.round(prop.x - signW / 2);
      const sy = Math.round(y + 82);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(sx + 3, sy + 4, signW, signH);
      ctx.fillStyle = '#331214';
      ctx.fillRect(sx, sy, signW, signH);
      ctx.fillStyle = '#4f1b1e';
      ctx.fillRect(sx + 3, sy + 3, signW - 6, signH - 6);
      ctx.strokeStyle = '#ff8c38';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx + 1, sy + 1, signW - 2, signH - 2);

      ctx.fillStyle = '#ffe580';
      ctx.fillRect(sx + 5, sy + 5, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + 5, 3, 3);
      ctx.fillRect(sx + 5, sy + signH - 8, 3, 3);
      ctx.fillRect(sx + signW - 8, sy + signH - 8, 3, 3);

      ctx.textAlign = 'center';
      ctx.font = 'bold 20px VT323, monospace';
      ctx.fillStyle = '#ffd166';
      ctx.fillText('KUIL API NAGA', Math.round(prop.x), sy + 18);
      ctx.font = '16px VT323, monospace';
      ctx.fillStyle = '#ffcfb3';
      ctx.fillText('Kontak & Kolaborasi', Math.round(prop.x), sy + 33);
    }
  }

  function drawSpeechBubbles() {
    ctx.font = '24px VT323, monospace';
    ctx.textAlign = 'center';

    for (const npc of NPCSystem.npcs) {
      if (!npc.bubbleText) continue;
      if (activeDialogueNpc && activeDialogueNpc.id === npc.id) continue;

      const text = npc.bubbleText;
      const paddingX = 12;
      const boxW = Math.max(72, Math.round(ctx.measureText(text).width + paddingX * 2));
      const boxH = 34;
      const bx = Math.round(npc.x - boxW / 2);
      const by = Math.round(npc.y - 112);

      // Pixel bubble box
      ctx.fillStyle = 'rgba(255, 253, 242, 0.96)';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = '#253829';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, boxW, boxH);

      // Little pointer tail
      ctx.fillStyle = 'rgba(255, 253, 242, 0.96)';
      ctx.fillRect(Math.round(npc.x - 5), by + boxH, 10, 6);
      ctx.fillStyle = '#253829';
      ctx.fillRect(Math.round(npc.x - 5), by + boxH + 6, 10, 2);

      // Text
      ctx.fillStyle = '#18241b';
      ctx.fillText(text, Math.round(npc.x), by + 23);
    }
  }

  function drawLightingAndParticles(time) {
    const mode = TIME_MODES[timeModeIdx];

    // Warm glow around campfires & runestones (especially visible at dusk/night)
    const glowAlpha = mode.id === 'night' ? 0.38 : mode.id === 'dusk' ? 0.22 : 0.08;
    for (const prop of WorldMap.props) {
      if (!['campfire', 'runestone', 'stove', 'forgeStation', 'dragonArena'].includes(prop.type)) continue;
      const flicker = Math.sin(time * 8 + prop.x) * 6;
      const r = (prop.type === 'campfire' || prop.type === 'stove' || prop.type === 'forgeStation' ? 110 : 75) + flicker;
      const grad = ctx.createRadialGradient(prop.x, prop.y - 10, 8, prop.x, prop.y - 10, r);
      grad.addColorStop(0, `rgba(255, 175, 64, ${glowAlpha})`);
      grad.addColorStop(1, 'rgba(255, 175, 64, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(prop.x, prop.y - 10, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating forest pollen / fireflies
    for (const p of particles) {
      if (p.x < camera.x - 20 || p.x > camera.x + camera.w + 20 || p.y < camera.y - 20 || p.y > camera.y + camera.h + 20) continue;
      const pulse = 0.45 + 0.55 * Math.sin(p.phase * 1.5);
      if (mode.id === 'night') {
        ctx.fillStyle = `rgba(180, 255, 130, ${pulse})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size + 1, p.size + 1);
      } else {
        ctx.fillStyle = `rgba(255, 248, 200, ${pulse * 0.55})`;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }

    // Screen-wide time-of-day atmospheric tint
    if (mode.tint) {
      ctx.fillStyle = mode.tint;
      ctx.fillRect(camera.x, camera.y, camera.w, camera.h);
    }
  }

  function drawMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const sx = mw / WorldMap.COLS;
    const sy = mh / WorldMap.ROWS;

    mctx.clearRect(0, 0, mw, mh);

    for (let r = 0; r < WorldMap.ROWS; r++) {
      for (let c = 0; c < WorldMap.COLS; c++) {
        const t = WorldMap.tiles[r][c];
        if (t === WorldMap.T_GRASS) mctx.fillStyle = '#2d6336';
        else if (t === WorldMap.T_PATH) mctx.fillStyle = '#a88454';
        else if (t === WorldMap.T_STONE) mctx.fillStyle = '#7b838c';
        else if (t === WorldMap.T_WATER) mctx.fillStyle = '#2877b5';
        else if (t === WorldMap.T_BRIDGE) mctx.fillStyle = '#8f5d32';
        mctx.fillRect(Math.floor(c * sx), Math.floor(r * sy), Math.ceil(sx), Math.ceil(sy));
      }
    }

    // NPCs on minimap (color-coded by race)
    for (const npc of NPCSystem.npcs) {
      const nx = (npc.x / WorldMap.WIDTH) * mw;
      const ny = (npc.y / WorldMap.HEIGHT) * mh;
      mctx.fillStyle = NPCSystem.RACE_COLORS[npc.race] || '#fff';
      mctx.fillRect(Math.round(nx - 2), Math.round(ny - 2), 4, 4);
    }

    // Player on minimap
    const px = (player.x / WorldMap.WIDTH) * mw;
    const py = (player.y / WorldMap.HEIGHT) * mh;
    mctx.fillStyle = '#ffffff';
    mctx.fillRect(Math.round(px - 3), Math.round(py - 3), 6, 6);
    mctx.fillStyle = '#f4c857';
    mctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
  }

  function drawPixelFish(x, y, dirSign = 1, scale = 1) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(dirSign * scale, scale);
    ctx.fillStyle = '#ff9f43';
    ctx.fillRect(-9, -4, 15, 8);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-6, -2, 9, 4);
    ctx.fillStyle = '#e65a3c';
    ctx.fillRect(6, -6, 5, 12); // tail fin
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -2, 3, 3); // eye
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-6, -2, 1, 2);
    ctx.restore();
  }

  function drawCampfireSitActivity(time) {
    if (!sittingStump || !sitCampfire || sitAnimProgress < 1) return;
    const toward = sitCampfire.x >= player.x ? 1 : -1;
    const handX = Math.round(player.x + toward * 16);
    const handY = Math.round(player.y - 34 + Math.sin(time * 2.4) * 2);

    if (fishCount > 0) {
      // Roast a fish on a wooden skewer over the campfire!
      const tipX = Math.round((handX + sitCampfire.x) * 0.5 + toward * 14);
      const tipY = Math.round(sitCampfire.y - 16 + Math.sin(time * 3.2) * 2);
      ctx.strokeStyle = '#7a4b26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      drawPixelFish(tipX, tipY, toward, 0.85);
    } else {
      // Cozy warming hands toward the fire (subtle warm firelight pulse on hands)
      const pulse = 0.25 + 0.15 * Math.sin(time * 6);
      const grad = ctx.createRadialGradient(handX + toward * 8, handY, 2, handX + toward * 8, handY, 22);
      grad.addColorStop(0, `rgba(255, 175, 70, ${pulse})`);
      grad.addColorStop(1, 'rgba(255, 175, 70, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(handX + toward * 8, handY, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFishGiftTransfer() {
    if (!fishGiftAnim.active) return;
    const t = 1 - Math.max(0, fishGiftAnim.timer / fishGiftAnim.duration);
    const fx = fishGiftAnim.fromX + (fishGiftAnim.toX - fishGiftAnim.fromX) * t;
    const fy = fishGiftAnim.fromY + (fishGiftAnim.toY - fishGiftAnim.fromY) * t - Math.sin(t * Math.PI) * 34;
    const dirSign = fishGiftAnim.toX >= fishGiftAnim.fromX ? 1 : -1;
    drawPixelFish(fx, fy, dirSign, 1.05);
  }

  function drawFishingRod(time) {
    // Draw water splash droplets even right after fishing ends
    for (const s of fishing.splashes) {
      ctx.fillStyle = `rgba(220, 248, 255, ${Math.min(1, s.life * 2)})`;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 4, 4);
    }

    if (!fishing.active) return;

    const towardRight = fishing.targetX >= player.x ? 1 : -1;
    const handX = Math.round(player.x + towardRight * 18);
    const handY = Math.round(player.y - 28);

    const dirX = fishing.targetX - handX;
    const dirY = fishing.targetY - handY;
    const len = Math.max(1, Math.hypot(dirX, dirY));
    const nx = dirX / len;
    const ny = dirY / len;

    // Animated rod tip & bend depending on fishing phase!
    let tipX = handX + nx * 38;
    let tipY = handY + ny * 22 - 20;
    let bendY = 0;

    if (fishing.phase === 'windup') {
      // Rod swings BACK behind shoulder!
      const p = 1 - Math.max(0, fishing.phaseTimer / 0.24);
      tipX = handX - towardRight * (18 + p * 18);
      tipY = handY - 30 - p * 10;
    } else if (fishing.phase === 'cast') {
      // Rod whips FORWARD!
      const p = 1 - Math.max(0, fishing.phaseTimer / 0.36);
      const whip = Math.min(1, p * 2.5);
      tipX = handX + (-towardRight * 34 * (1 - whip)) + (nx * 42 * whip);
      tipY = handY - 36 * (1 - whip) + (ny * 20 - 18) * whip;
    } else if (fishing.phase === 'bite') {
      // Rod BENDS downward & vibrates from fish pulling!
      const tug = Math.sin(time * 30) * 4;
      tipX = handX + nx * 42 + tug * 0.5;
      tipY = handY + ny * 26 - 6 + tug;
      bendY = -12; // arched bend!
    } else if (fishing.phase === 'reel') {
      // Rod yanks UPWARD!
      tipX = handX - towardRight * 12;
      tipY = handY - 46;
    }

    // Draw wooden fishing rod (curved when biting!)
    ctx.strokeStyle = '#6e4120';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    if (bendY !== 0) {
      ctx.quadraticCurveTo((handX + tipX) / 2, (handY + tipY) / 2 + bendY, tipX, tipY);
    } else {
      ctx.lineTo(tipX, tipY);
    }
    ctx.stroke();

    // Determine bobber / leaping fish position per phase
    if (fishing.phase === 'windup') {
      // Bobber dangles near raised rod tip
      const bx = tipX;
      const by = tipY + 14;
      ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (fishing.phase === 'cast') {
      // Bobber flies in a parabolic arc from rod tip into the river!
      const t = 1 - Math.max(0, fishing.phaseTimer / 0.36);
      const bx = tipX + (fishing.targetX - tipX) * t;
      const by = tipY + (fishing.targetY - tipY) * t - Math.sin(t * Math.PI) * 58;
      ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + bx) / 2, Math.min(tipY, by) - 10, bx, by);
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (fishing.phase === 'reel') {
      // Caught pixel fish leaps in a high arc from water to player!
      const t = 1 - Math.max(0, fishing.phaseTimer / 0.52);
      const fx = fishing.targetX + (handX - fishing.targetX) * t;
      const fy = fishing.targetY + (handY - fishing.targetY) * t - Math.sin(t * Math.PI) * 74;

      ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // Draw crisp leaping pixel fish!
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(Math.sin(t * Math.PI * 3) * 0.4);
      ctx.fillStyle = '#ff9f43';
      ctx.fillRect(-9, -4, 16, 8);
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(6, -6, 5, 12); // tail fin
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-6, -2, 3, 3); // eye
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(-6, -2, 1, 2);
      ctx.restore();
      return;
    }

    // Waiting or Bite phase: bobber floating in water
    const bob = fishing.phase === 'bite'
      ? Math.sin(time * 28) * 5.5
      : Math.sin(time * 4) * 2.5;
    const bx = fishing.targetX;
    const by = fishing.targetY + bob;

    ctx.strokeStyle = 'rgba(235, 245, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    if (fishing.phase === 'bite') {
      ctx.lineTo(bx, by); // taut line!
    } else {
      ctx.quadraticCurveTo((tipX + bx) / 2, Math.max(tipY, by) + 10, bx, by);
    }
    ctx.stroke();

    // Water ripples around bobber
    const ripSpeed = fishing.phase === 'bite' ? 3.5 : 1.0;
    const rip = (time * ripSpeed) % 1;
    ctx.strokeStyle = `rgba(210, 245, 255, ${1 - rip})`;
    ctx.lineWidth = fishing.phase === 'bite' ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.ellipse(bx, fishing.targetY + 2, 6 + rip * (fishing.phase === 'bite' ? 22 : 12), 3 + rip * 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Red-and-white fishing bobber
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(bx, by - 2, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx, by - 2, 5, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#241a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by - 2, 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawNpcFishingRod(npc, time) {
    if (npc.activity !== 'fishing') return;
    const water = WorldMap.findNearbyWater(npc.x, npc.y);
    if (!water) return;

    const towardRight = water.x >= npc.x ? 1 : -1;
    const handX = Math.round(npc.x + towardRight * 18);
    const handY = Math.round(npc.y - 28);
    const bobberY = water.y - 10 + Math.sin(time * 3.2) * 3;

    ctx.strokeStyle = '#74502e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(water.x, bobberY);
    ctx.stroke();

    ctx.fillStyle = '#ff5d5d';
    ctx.fillRect(Math.round(water.x - 4), Math.round(bobberY - 4), 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(water.x - 2), Math.round(bobberY - 2), 4, 4);
  }

  function drawForgeInterior(time) {
    const rw = FORGE_ROOM.w;
    const rh = FORGE_ROOM.h;

    // Dark cozy outer void around the forge room
    ctx.fillStyle = '#0e0b0a';
    ctx.fillRect(camera.x, camera.y, camera.w, camera.h);

    // Stone floor tiles
    const ts = 48;
    for (let y = FORGE_ROOM.wallTop; y < rh; y += ts) {
      for (let x = 0; x < rw; x += ts) {
        const alt = ((x / ts) + (y / ts)) % 2 === 0;
        ctx.fillStyle = alt ? '#474340' : '#3e3a38';
        ctx.fillRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
        ctx.strokeStyle = '#2d2a28';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
      }
    }

    // Back timber & brick wall
    ctx.fillStyle = '#5c402c';
    ctx.fillRect(0, 0, rw, FORGE_ROOM.wallTop);
    ctx.fillStyle = '#3d2819';
    ctx.fillRect(0, FORGE_ROOM.wallTop - 10, rw, 10);
    // Wall beams
    ctx.fillStyle = '#472f1e';
    for (let x = 0; x < rw; x += 96) {
      ctx.fillRect(x, 0, 12, FORGE_ROOM.wallTop);
    }

    // Cozy woven carpet in the center
    ctx.fillStyle = '#7d2a2a';
    ctx.fillRect(210, 180, 260, 145);
    ctx.strokeStyle = '#e0a93b';
    ctx.lineWidth = 4;
    ctx.strokeRect(218, 188, 244, 129);

    // Glowing Brick Forge Furnace (Top-Left)
    ctx.fillStyle = '#4f545c';
    ctx.fillRect(92, 30, 108, 92);
    ctx.fillStyle = '#34383d';
    ctx.fillRect(114, 62, 64, 52);
    const fl = Math.sin(time * 10) * 4;
    ctx.fillStyle = '#e85d1a';
    ctx.fillRect(122, 74 - fl * 0.4, 48, 36 + fl * 0.4);
    ctx.fillStyle = '#ffb732';
    ctx.fillRect(132, 82 + fl * 0.3, 28, 26 - fl * 0.3);
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(140, 92, 12, 14);

    // Hanging Wall Banner ("KARYA RAFLI")
    ctx.fillStyle = '#2e4d38';
    ctx.fillRect(365, 16, 110, 58);
    ctx.strokeStyle = '#f4c857';
    ctx.lineWidth = 3;
    ctx.strokeRect(365, 16, 110, 58);
    ctx.font = '18px VT323, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe999';
    ctx.fillText('BUKU PROYEK', 420, 42);
    ctx.fillStyle = '#b9e3c6';
    ctx.fillText('RAFLI ARJUNA', 420, 62);

    // Exit Wooden Door Mat at bottom center
    ctx.fillStyle = '#875732';
    ctx.fillRect(FORGE_ROOM.exitX - 38, rh - 26, 76, 22);
    ctx.strokeStyle = '#f4c857';
    ctx.lineWidth = 2;
    ctx.strokeRect(FORGE_ROOM.exitX - 38, rh - 26, 76, 22);
    ctx.font = '18px VT323, monospace';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText('▼ KELUAR', FORGE_ROOM.exitX, rh - 10);

    // Outer wooden room border
    ctx.strokeStyle = '#8c5a32';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, rw, rh);

    // Y-sorted interior objects: Anvil, Book Pedestal, Player
    const items = [
      {
        y: FORGE_ROOM.anvilY,
        draw: () => drawProp({ type: 'anvil', x: FORGE_ROOM.anvilX, y: FORGE_ROOM.anvilY }, time),
      },
      {
        y: FORGE_ROOM.bookY,
        draw: () => {
          // Warm golden highlight glow under Book Pedestal
          const glow = 0.25 + 0.15 * Math.sin(time * 3.5);
          const g = ctx.createRadialGradient(FORGE_ROOM.bookX, FORGE_ROOM.bookY - 26, 6, FORGE_ROOM.bookX, FORGE_ROOM.bookY - 26, 56);
          g.addColorStop(0, `rgba(255, 214, 92, ${glow})`);
          g.addColorStop(1, 'rgba(255, 214, 92, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(FORGE_ROOM.bookX, FORGE_ROOM.bookY - 26, 56, 0, Math.PI * 2);
          ctx.fill();

          drawProp({ type: 'bookPedestal', x: FORGE_ROOM.bookX, y: FORGE_ROOM.bookY }, time);

          // Crisp label above book pedestal
          ctx.font = '20px VT323, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(18, 24, 18, 0.85)';
          ctx.fillRect(FORGE_ROOM.bookX - 52, FORGE_ROOM.bookY - 96, 104, 22);
          ctx.fillStyle = '#ffe066';
          ctx.fillText('BUKU PROYEK', FORGE_ROOM.bookX, FORGE_ROOM.bookY - 80);
        },
      },
      {
        y: player.y,
        draw: () => drawCharacterEntity(player, true, time),
      },
    ];

    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // Warm ambient furnace firelight over room
    const fg = ctx.createRadialGradient(146, 100, 12, 146, 100, 220);
    fg.addColorStop(0, 'rgba(255, 145, 45, 0.28)');
    fg.addColorStop(1, 'rgba(255, 145, 45, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(146, 100, 220, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawElfInterior(time) {
    const rw = ELF_ROOM.w;
    const rh = ELF_ROOM.h;

    // Deep enchanted forest-night outer backdrop
    ctx.fillStyle = '#061411';
    ctx.fillRect(camera.x, camera.y, camera.w, camera.h);

    // Pale silver-marble floor tiles
    const ts = 48;
    for (let y = ELF_ROOM.wallTop; y < rh; y += ts) {
      for (let x = 0; x < rw; x += ts) {
        const alt = ((x / ts) + (y / ts)) % 2 === 0;
        ctx.fillStyle = alt ? '#d5e0d8' : '#c6d4ca';
        ctx.fillRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
        ctx.strokeStyle = '#a3b8ab';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
      }
    }

    // Twin Serene Reflecting Water Pools flanking the central aisle!
    for (const px of [52, 514]) {
      ctx.fillStyle = '#257985';
      ctx.fillRect(px, 145, 74, 190);
      ctx.strokeStyle = '#e8efe9';
      ctx.lineWidth = 4;
      ctx.strokeRect(px, 145, 74, 190);
      // Shimmering water ripples & glowing lotus flowers
      const wv = Math.sin(time * 2.5 + px) * 4;
      ctx.fillStyle = '#5eead4';
      ctx.fillRect(px + 14 + wv, 185, 22, 3);
      ctx.fillRect(px + 28 - wv, 265, 26, 3);
      // Lotus pads & pink/cyan blossoms
      ctx.fillStyle = '#2d8a68';
      ctx.fillRect(px + 18, 215, 16, 12);
      ctx.fillRect(px + 42, 285, 16, 12);
      ctx.fillStyle = '#ffd6e7';
      ctx.fillRect(px + 22, 218, 8, 6);
      ctx.fillStyle = '#b8fff0';
      ctx.fillRect(px + 46, 288, 8, 6);
    }

    // Grand Circular Elven Moon-Silver Arcane Altar Floor in Center!
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.4);
    ctx.fillStyle = '#184a40';
    ctx.beginPath();
    ctx.ellipse(320, 235, 165, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(122, 245, 222, ${pulse})`;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Inner sacred rune ring & 8-point elven star lines
    ctx.strokeStyle = 'rgba(240, 200, 89, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(320, 235, 118, 64, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + time * 0.12;
      ctx.beginPath();
      ctx.moveTo(320 + Math.cos(a) * 35, 235 + Math.sin(a) * 19);
      ctx.lineTo(320 + Math.cos(a) * 116, 235 + Math.sin(a) * 63);
      ctx.stroke();
    }

    // Back Sacred World-Tree Wall & Archway
    ctx.fillStyle = '#193b34';
    ctx.fillRect(0, 0, rw, ELF_ROOM.wallTop);
    // Silver-white sacred tree trunk & overarching canopy in back wall center
    ctx.fillStyle = '#dfd9c7';
    ctx.fillRect(284, 18, 72, ELF_ROOM.wallTop - 18);
    ctx.fillStyle = '#f2ede0';
    ctx.fillRect(296, 18, 22, ELF_ROOM.wallTop - 18);
    // Canopy leaves draping across top wall
    ctx.fillStyle = '#246e5d';
    ctx.fillRect(0, 0, rw, 26);
    ctx.fillStyle = '#389e86';
    for (let vx = 18; vx < rw; vx += 44) {
      ctx.fillRect(vx, 14, 24, 18 + ((vx * 7) % 16));
    }
    // Hanging emerald vines & glowing crystal sconces
    for (const cx of [148, 492]) {
      ctx.fillStyle = '#e8ede9';
      ctx.fillRect(cx - 12, 0, 24, ELF_ROOM.wallTop);
      ctx.fillStyle = '#d9b14c';
      ctx.fillRect(cx - 14, ELF_ROOM.wallTop - 14, 28, 6);
      // Glowing cyan crystal sconce
      ctx.fillStyle = '#7af5de';
      ctx.fillRect(cx - 5, 36, 10, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 2, 40, 4, 8);
    }

    // Wall Emblem Plaque
    ctx.fillStyle = 'rgba(14, 42, 36, 0.94)';
    ctx.fillRect(216, 24, 208, 52);
    ctx.strokeStyle = '#7af5de';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(216, 24, 208, 52);
    ctx.font = 'bold 21px VT323, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b8fff0';
    ctx.fillText('ALTAR SUCI ELF', 320, 46);
    ctx.font = '16px VT323, monospace';
    ctx.fillStyle = '#ffe999';
    ctx.fillText('GALERI PROYEK RAFLI', 320, 65);

    // Exit Mat at bottom center
    ctx.fillStyle = '#246355';
    ctx.fillRect(ELF_ROOM.exitX - 44, rh - 26, 88, 22);
    ctx.strokeStyle = '#7af5de';
    ctx.lineWidth = 2;
    ctx.strokeRect(ELF_ROOM.exitX - 44, rh - 26, 88, 22);
    ctx.font = '18px VT323, monospace';
    ctx.fillStyle = '#e8fff9';
    ctx.fillText('▼ KELUAR', ELF_ROOM.exitX, rh - 10);

    // Outer marble-emerald border
    ctx.strokeStyle = '#66ccb3';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, rw, rh);

    // Y-sorted: 3 Project Book Pedestals + Player
    const items = ELF_ROOM.pedestals.map((ped) => ({
      y: ped.y,
      draw: () => {
        const glow = 0.28 + 0.16 * Math.sin(time * 3 + ped.x);
        const g = ctx.createRadialGradient(ped.x, ped.y - 26, 6, ped.x, ped.y - 26, 56);
        g.addColorStop(0, `rgba(122, 245, 222, ${glow})`);
        g.addColorStop(1, 'rgba(122, 245, 222, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ped.x, ped.y - 26, 56, 0, Math.PI * 2);
        ctx.fill();

        // Marble altar base ring under pedestal
        ctx.fillStyle = '#e6ede8';
        ctx.beginPath();
        ctx.ellipse(ped.x, ped.y + 4, 28, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d9b14c';
        ctx.lineWidth = 2;
        ctx.stroke();

        drawProp({ type: 'bookPedestal', x: ped.x, y: ped.y }, time);

        ctx.font = '20px VT323, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(14, 34, 30, 0.90)';
        ctx.fillRect(ped.x - 42, ped.y - 96, 84, 22);
        ctx.fillStyle = '#b8fff0';
        ctx.fillText(ped.label, ped.x, ped.y - 80);
      },
    }));

    items.push({
      y: player.y,
      draw: () => drawCharacterEntity(player, true, time),
    });

    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
  }

  function drawCatfolkInterior(time) {
    const rw = CATFOLK_ROOM.w, rh = CATFOLK_ROOM.h;
    ctx.fillStyle = '#120e0b';
    ctx.fillRect(camera.x, camera.y, camera.w, camera.h);

    // Warm riverside fishing-cabin wooden plank floor
    for (let y = CATFOLK_ROOM.wallTop; y < rh; y += 24) {
      ctx.fillStyle = (Math.floor(y / 24) % 2 === 0) ? '#8f633d' : '#805734';
      ctx.fillRect(0, y, rw, Math.min(24, rh - y));
      ctx.fillStyle = '#5c3b20';
      ctx.fillRect(0, y, rw, 2);
    }

    // Back rustic wood wall
    ctx.fillStyle = '#59361f';
    ctx.fillRect(0, 0, rw, CATFOLK_ROOM.wallTop);
    ctx.fillStyle = '#3b2212';
    ctx.fillRect(0, CATFOLK_ROOM.wallTop - 10, rw, 10);

    // Wide Open Riverside Window looking out onto shimmering river water!
    ctx.fillStyle = '#256fa8';
    ctx.fillRect(58, 16, 134, 58);
    const rv = Math.sin(time * 2.5) * 6;
    ctx.fillStyle = '#5bb5eb';
    ctx.fillRect(74 + rv, 34, 36, 4);
    ctx.fillRect(118 - rv, 52, 42, 4);
    ctx.strokeStyle = '#3b2212';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 16, 134, 58);
    ctx.fillStyle = '#3b2212';
    ctx.fillRect(123, 16, 4, 58);

    // Wall Fishing Rod Rack & Hanging Dried Fish on right wall!
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(450, 20, 120, 10);
    // Hanging fish silhouette
    drawPixelFish(478, 46, 1, 1.0);
    drawPixelFish(516, 48, -1, 0.9);
    drawPixelFish(550, 45, 1, 0.95);
    // Leaning Fishing Rods in top-left corner
    ctx.strokeStyle = '#c48f52';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(42, 160);
    ctx.lineTo(28, 86);
    ctx.moveTo(56, 166);
    ctx.lineTo(44, 92);
    ctx.stroke();

    // Wicker Fish Baskets & Wooden Supply Crates (left & right sides!)
    for (const [bx, by] of [[68, 250], [72, 300], [520, 260]]) {
      ctx.fillStyle = '#a87a43';
      ctx.fillRect(bx, by, 38, 34);
      ctx.strokeStyle = '#5c3c1b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, 38, 34);
      ctx.fillStyle = '#7d5629';
      ctx.fillRect(bx + 2, by + 10, 34, 3);
      ctx.fillRect(bx + 2, by + 22, 34, 3);
    }
    // Fish peeking out of basket!
    drawPixelFish(88, 250, 1, 0.85);
    drawPixelFish(538, 260, -1, 0.85);

    // Cozy Woven Fishing-Cabin Rug in Center
    ctx.fillStyle = '#2d5c6b';
    ctx.fillRect(176, 160, 272, 152);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3;
    ctx.strokeRect(184, 168, 256, 136);

    // Wall Plaque
    ctx.fillStyle = '#3d1931';
    ctx.fillRect(210, 18, 204, 54);
    ctx.strokeStyle = '#f29eb0';
    ctx.lineWidth = 3;
    ctx.strokeRect(210, 18, 204, 54);
    ctx.textAlign = 'center';
    ctx.font = 'bold 21px VT323, monospace';
    ctx.fillStyle = '#ffd1e3';
    ctx.fillText('GUBUK PEMANCING', 312, 41);
    ctx.font = '16px VT323, monospace';
    ctx.fillStyle = '#ffe999';
    ctx.fillText('SKILL & PENGALAMAN', 312, 61);

    // Exit Mat
    ctx.fillStyle = '#7a4526';
    ctx.fillRect(CATFOLK_ROOM.exitX - 42, rh - 26, 84, 22);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2;
    ctx.strokeRect(CATFOLK_ROOM.exitX - 42, rh - 26, 84, 22);
    ctx.font = '18px VT323, monospace';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText('▼ KELUAR', CATFOLK_ROOM.exitX, rh - 10);

    ctx.strokeStyle = '#b07b42';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, rw, rh);

    const items = [
      {
        y: CATFOLK_ROOM.boardY,
        draw: () => {
          const glow = 0.24 + 0.14 * Math.sin(time * 3);
          const g = ctx.createRadialGradient(CATFOLK_ROOM.boardX, CATFOLK_ROOM.boardY - 26, 6, CATFOLK_ROOM.boardX, CATFOLK_ROOM.boardY - 26, 56);
          g.addColorStop(0, `rgba(255, 218, 120, ${glow})`);
          g.addColorStop(1, 'rgba(255, 218, 120, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(CATFOLK_ROOM.boardX, CATFOLK_ROOM.boardY - 26, 56, 0, Math.PI * 2);
          ctx.fill();

          drawProp({ type: 'bookPedestal', x: CATFOLK_ROOM.boardX, y: CATFOLK_ROOM.boardY }, time);

          ctx.font = '20px VT323, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(30, 18, 12, 0.90)';
          ctx.fillRect(CATFOLK_ROOM.boardX - 72, CATFOLK_ROOM.boardY - 96, 144, 22);
          ctx.fillStyle = '#ffe999';
          ctx.fillText('SKILL & PENGALAMAN', CATFOLK_ROOM.boardX, CATFOLK_ROOM.boardY - 80);
        },
      },
      { y: player.y, draw: () => drawCharacterEntity(player, true, time) },
    ];
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
  }

  function drawDragonInterior(time) {
    const rw = DRAGON_ROOM.w, rh = DRAGON_ROOM.h;
    ctx.fillStyle = '#0a0607';
    ctx.fillRect(camera.x, camera.y, camera.w, camera.h);

    // Dark obsidian stone tiles
    const ts = 48;
    for (let y = DRAGON_ROOM.wallTop; y < rh; y += ts) {
      for (let x = 0; x < rw; x += ts) {
        const alt = ((x / ts) + (y / ts)) % 2 === 0;
        ctx.fillStyle = alt ? '#2e2d38' : '#25242e';
        ctx.fillRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
        ctx.strokeStyle = '#18171f';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, Math.min(ts, rw - x), Math.min(ts, rh - y));
      }
    }

    // Flowing Glowing Magma / Lava Channels along Left & Right Walls!
    const lavaPulse = Math.sin(time * 3.2) * 5;
    for (const lx of [14, rw - 62]) {
      ctx.fillStyle = '#c43714';
      ctx.fillRect(lx, DRAGON_ROOM.wallTop + 12, 48, rh - DRAGON_ROOM.wallTop - 28);
      ctx.fillStyle = '#ff7b24';
      ctx.fillRect(lx + 8, DRAGON_ROOM.wallTop + 18, 32, rh - DRAGON_ROOM.wallTop - 40);
      ctx.fillStyle = '#ffe066';
      for (let ly = DRAGON_ROOM.wallTop + 34; ly < rh - 40; ly += 54) {
        ctx.fillRect(lx + 14 + Math.sin(time * 2 + ly) * 4, ly + lavaPulse * 0.5, 18, 8);
      }
      ctx.strokeStyle = '#474654';
      ctx.lineWidth = 4;
      ctx.strokeRect(lx, DRAGON_ROOM.wallTop + 12, 48, rh - DRAGON_ROOM.wallTop - 28);
    }

    // Grand Crimson-Gold Dragon Ceremonial Floor & Winged Crest
    ctx.fillStyle = '#5c1419';
    ctx.fillRect(140, 140, 360, 200);
    ctx.strokeStyle = '#f4c857';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(148, 148, 344, 184);

    // Glowing Golden Dragon Flame Ring on floor
    ctx.strokeStyle = `rgba(255, 165, 56, ${0.55 + 0.3 * Math.sin(time * 4)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(320, 235, 115, 62, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Crimson-Obsidian Back Wall + 4 Carved Dragon Pillars & Flaming Braziers
    ctx.fillStyle = '#3d1519';
    ctx.fillRect(0, 0, rw, DRAGON_ROOM.wallTop);
    ctx.fillStyle = '#240b0e';
    ctx.fillRect(0, DRAGON_ROOM.wallTop - 10, rw, 10);
    const fl = Math.sin(time * 11) * 4;
    for (const bx of [100, 190, 450, 540]) {
      // Obsidian pillar
      ctx.fillStyle = '#3c3d4a';
      ctx.fillRect(bx - 14, 0, 28, DRAGON_ROOM.wallTop);
      ctx.fillStyle = '#ff7b3b';
      ctx.fillRect(bx - 2, 16, 4, 24);
      // Flaming dragon brazier
      ctx.fillStyle = '#e85a1c';
      ctx.fillRect(bx - 10, 46 - fl * 0.4, 20, 24 + fl * 0.4);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(bx - 5, 54, 10, 14);
    }

    // Wall Banner
    ctx.fillStyle = '#260c0e';
    ctx.fillRect(216, 18, 208, 54);
    ctx.strokeStyle = '#ff8c38';
    ctx.lineWidth = 3;
    ctx.strokeRect(216, 18, 208, 54);
    ctx.textAlign = 'center';
    ctx.font = 'bold 21px VT323, monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('KUIL API NAGA', 320, 41);
    ctx.font = '16px VT323, monospace';
    ctx.fillStyle = '#ffcfb3';
    ctx.fillText('KONTAK & KOLABORASI', 320, 61);

    // Golden Dragon Treasure Piles in corners
    for (const [gx, gy] of [[104, 326], [500, 326]]) {
      ctx.fillStyle = '#d99b26';
      ctx.fillRect(gx, gy, 36, 18);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(gx + 6, gy - 6, 24, 14);
      ctx.fillStyle = '#ff595e';
      ctx.fillRect(gx + 14, gy - 2, 7, 7); // ruby gem
    }

    // Exit Mat
    ctx.fillStyle = '#5c2124';
    ctx.fillRect(DRAGON_ROOM.exitX - 44, rh - 26, 88, 22);
    ctx.strokeStyle = '#ff8c38';
    ctx.lineWidth = 2;
    ctx.strokeRect(DRAGON_ROOM.exitX - 44, rh - 26, 88, 22);
    ctx.font = '18px VT323, monospace';
    ctx.fillStyle = '#ffe999';
    ctx.fillText('▼ KELUAR', DRAGON_ROOM.exitX, rh - 10);

    ctx.strokeStyle = '#ff8c38';
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, rw, rh);

    // Y-sorted: Twin Ancient Runestones, Twin Campfire Braziers, Portal Kontak Pedestal & Player!
    const items = [
      { y: 175, draw: () => drawProp({ type: 'runestone', x: 185, y: 175 }, time) },
      { y: 175, draw: () => drawProp({ type: 'runestone', x: 455, y: 175 }, time) },
      { y: 270, draw: () => drawProp({ type: 'campfire', x: 185, y: 270 }, time) },
      { y: 270, draw: () => drawProp({ type: 'campfire', x: 455, y: 270 }, time) },
      {
        y: DRAGON_ROOM.altarY,
        draw: () => {
          const glow = 0.30 + 0.16 * Math.sin(time * 3.5);
          const g = ctx.createRadialGradient(DRAGON_ROOM.altarX, DRAGON_ROOM.altarY - 26, 6, DRAGON_ROOM.altarX, DRAGON_ROOM.altarY - 26, 62);
          g.addColorStop(0, `rgba(255, 140, 56, ${glow})`);
          g.addColorStop(1, 'rgba(255, 140, 56, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(DRAGON_ROOM.altarX, DRAGON_ROOM.altarY - 26, 62, 0, Math.PI * 2);
          ctx.fill();

          drawProp({ type: 'bookPedestal', x: DRAGON_ROOM.altarX, y: DRAGON_ROOM.altarY }, time);

          ctx.font = '20px VT323, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(32, 12, 12, 0.92)';
          ctx.fillRect(DRAGON_ROOM.altarX - 64, DRAGON_ROOM.altarY - 96, 128, 22);
          ctx.fillStyle = '#ffd166';
          ctx.fillText('PORTAL KONTAK', DRAGON_ROOM.altarX, DRAGON_ROOM.altarY - 80);
        },
      },
      { y: player.y, draw: () => drawCharacterEntity(player, true, time) },
    ];
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    // Warm dragon-fire ambient glow over temple
    const fg = ctx.createRadialGradient(320, 200, 20, 320, 200, 290);
    fg.addColorStop(0, 'rgba(255, 125, 40, 0.16)');
    fg.addColorStop(1, 'rgba(255, 125, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(320, 200, 290, 0, Math.PI * 2);
    ctx.fill();
  }

  function render(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(dpr * currentZoom, dpr * currentZoom);
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    if (currentScene === 'forge') {
      drawForgeInterior(time);
      ctx.restore();
      return;
    }
    if (currentScene === 'elf') {
      drawElfInterior(time);
      ctx.restore();
      return;
    }
    if (currentScene === 'catfolk') {
      drawCatfolkInterior(time);
      ctx.restore();
      return;
    }
    if (currentScene === 'dragon') {
      drawDragonInterior(time);
      ctx.restore();
      return;
    }

    // 1. Ground tiles & flowers
    WorldMap.drawGround(ctx, camera.x, camera.y, camera.w, camera.h, time);

    // 2. Collect all Y-sorted renderables (props, NPCs, player)
    const renderables = [];

    for (const prop of WorldMap.props) {
      if (
        prop.x < camera.x - 120 || prop.x > camera.x + camera.w + 120 ||
        prop.y < camera.y - 160 || prop.y > camera.y + camera.h + 120
      ) continue;
      renderables.push({ y: prop.y, draw: () => drawProp(prop, time) });
    }

    for (const npc of NPCSystem.npcs) {
      renderables.push({ y: npc.y, draw: () => drawCharacterEntity(npc, false, time) });
    }

    renderables.push({ y: player.y, draw: () => drawCharacterEntity(player, true, time) });

    renderables.sort((a, b) => a.y - b.y);
    for (const item of renderables) {
      item.draw();
    }
    for (const npc of NPCSystem.npcs) {
      drawNpcFishingRod(npc, time);
    }

    // 2.5 Fishing rod, campfire roasting & fish gift transfer
    drawFishingRod(time);
    drawCampfireSitActivity(time);
    drawFishGiftTransfer();

    // 3. Ambient lighting, fireflies & day/night tint
    drawLightingAndParticles(time);

    // 4. Floating NPC speech bubbles (always crisp above lighting)
    drawSpeechBubbles();

    ctx.restore();

    // 5. Minimap & Live Animated Dialogue Portrait
    drawMinimap();
    if (activeDialogueNpc) {
      SpriteSystem.drawPortrait(
        portraitCanvas,
        activeDialogueNpc.race,
        activeDialogueNpc.colors,
        activeDialogueNpc.id,
        activeDialogueMood,
        isDialogueTyping,
        time
      );
    }
  }

  // --- Main Animation Loop ---
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsed = now / 1000;

    updatePlayer(dt);
    if (currentScene === 'forest') {
      updateFishing(dt);
      NPCSystem.update(dt, player, activeDialogueNpc);
      updateParticles(dt);
    }
    updateCamera(dt);
    render(elapsed);

    requestAnimationFrame(loop);
  }

  // Kick off with a welcoming spontaneous bubble from Himmel
  setTimeout(() => {
    const himmel = NPCSystem.npcs.find((n) => n.id === 'himmel');
    if (himmel) NPCSystem.showBubble(himmel, 'Selamat datang di Rimba Anime! ✨', 4.5);
  }, 900);

  if (typeof ProjectBook !== 'undefined') ProjectBook.init();
  if (typeof PortfolioPanels !== 'undefined') PortfolioPanels.init();
  requestAnimationFrame(loop);
})();
