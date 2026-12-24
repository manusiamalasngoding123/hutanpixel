// ============================================================================
// Forest World Map (Top-Down 2D Tilemap, Props, Zones & Collision)
// ============================================================================

const WorldMap = (() => {
  const TILE_SIZE = 48; // 16px pixel art scaled 3x
  const COLS = 36;
  const ROWS = 26;
  const WIDTH = COLS * TILE_SIZE;
  const HEIGHT = ROWS * TILE_SIZE;

  // Tile types
  const T_GRASS = 0;
  const T_PATH = 1;
  const T_WATER = 2;
  const T_BRIDGE = 3;
  const T_STONE = 4;

  // Deterministic pseudo-random helper for consistent forest decoration
  function seededRand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Initialize grid
  const tiles = Array.from({ length: ROWS }, () => Array(COLS).fill(T_GRASS));
  const flowers = []; // decorative walkable flowers/mushrooms
  const props = [];   // Y-sorted objects (trees, rocks, campfire, signs, etc.)

  function setTile(c, r, type) {
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) {
      tiles[r][c] = type;
    }
  }

  function fillRect(c1, r1, w, h, type) {
    for (let r = r1; r < r1 + h; r++) {
      for (let c = c1; c < c1 + w; c++) {
        setTile(c, r, type);
      }
    }
  }

  function buildWorld() {
    // 1. Central Forest Clearing ("Alun-Alun Hutan")
    fillRect(15, 11, 6, 5, T_PATH);
    fillRect(16, 12, 4, 3, T_STONE);

    // 2. Main Crossroad Dirt Paths connecting all 5 zones
    // Horizontal main road (West Dwarf Camp <-> Center <-> East Catfolk River)
    fillRect(5, 12, 26, 2, T_PATH);
    // Vertical road (North Elf Grove <-> Center <-> South Dragonkin Stones)
    fillRect(17, 4, 2, 18, T_PATH);

    // Secondary cozy clearings
    fillRect(15, 4, 6, 3, T_PATH);   // North Elf Grove clearing
    fillRect(4, 8, 7, 7, T_PATH);    // West Dwarf Forge Camp clearing
    fillRect(15, 18, 6, 6, T_PATH);  // South Dragonkin Shrine clearing
    fillRect(28, 8, 5, 7, T_PATH);   // East Catfolk Riverside Hut clearing

    // 3. Eastern Forest River & Pond
    for (let r = 0; r < ROWS; r++) {
      const curve = Math.round(Math.sin(r * 0.25) * 1.4);
      const riverCol = 25 + curve;
      setTile(riverCol, r, T_WATER);
      setTile(riverCol + 1, r, T_WATER);
      if (r >= 6 && r <= 10) {
        setTile(riverCol + 2, r, T_WATER); // small scenic pond bulge
      }
    }

    // Wooden Fishing Pier / Dermaga Papan Kayu extending from Gubuk Catfolk straight into the river!
    for (let c = 25; c <= 29; c++) {
      if (tiles[10][c] === T_WATER || c >= 27) {
        tiles[10][c] = T_BRIDGE;
      }
    }
    setTile(28, 11, T_PATH);
    setTile(29, 11, T_PATH);

    // Wooden Bridge crossing the river on the main east-west road
    for (let c = 23; c <= 28; c++) {
      if (tiles[12][c] === T_WATER) tiles[12][c] = T_BRIDGE;
      if (tiles[13][c] === T_WATER) tiles[13][c] = T_BRIDGE;
    }
    // Second smaller bridge in the south
    for (let c = 23; c <= 28; c++) {
      if (tiles[20][c] === T_WATER) tiles[20][c] = T_BRIDGE;
    }
    fillRect(21, 20, 4, 1, T_PATH);
    fillRect(28, 15, 2, 6, T_PATH);

    // 4. Add Key Landmarks / Props
    // Central Campfire
    props.push({
      type: 'campfire',
      x: 18 * TILE_SIZE,
      y: 13.5 * TILE_SIZE,
      solid: true,
      colR: 18,
    });
    // Signpost at crossroads
    props.push({
      type: 'sign',
      x: 15.4 * TILE_SIZE,
      y: 11.4 * TILE_SIZE,
      solid: true,
      colR: 12,
    });
    // Tree stumps around campfire for seating
    props.push({ type: 'stump', x: 16.5 * TILE_SIZE, y: 13.5 * TILE_SIZE, solid: true, colR: 14 });
    props.push({ type: 'stump', x: 19.5 * TILE_SIZE, y: 13.5 * TILE_SIZE, solid: true, colR: 14 });

    // West Dwarf Camp: Rumah Penempa (Forge House!), Anvil, Stump, Rocks & Campfire
    props.push({
      type: 'forgeHouse',
      x: 7.5 * TILE_SIZE,
      y: 9.8 * TILE_SIZE,
      solid: true,
      colR: 56,
      doorX: 7.5 * TILE_SIZE,
      doorY: 10.9 * TILE_SIZE,
    });
    props.push({ type: 'forgeStation', x: 5.5 * TILE_SIZE, y: 12.2 * TILE_SIZE, solid: true, colR: 22 });
    props.push({ type: 'stove', x: 9.2 * TILE_SIZE, y: 10.8 * TILE_SIZE, solid: true, colR: 20 });
    props.push({ type: 'campfire', x: 9.8 * TILE_SIZE, y: 11.6 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'stump', x: 10.9 * TILE_SIZE, y: 11.8 * TILE_SIZE, solid: true, colR: 14 });
    props.push({ type: 'rock', x: 4.0 * TILE_SIZE, y: 14.5 * TILE_SIZE, solid: true, colR: 18 });
    props.push({ type: 'rock', x: 6.2 * TILE_SIZE, y: 15.5 * TILE_SIZE, solid: true, colR: 18 });
    props.push({ type: 'rock', x: 9.2 * TILE_SIZE, y: 15.4 * TILE_SIZE, solid: true, colR: 18 });

    // South Dragonkin Roost: Kuil Api Naga (Contact Shrine!), Runestones, Campfire & Stump
    props.push({
      type: 'dragonShrine',
      x: 18.0 * TILE_SIZE,
      y: 22.8 * TILE_SIZE,
      solid: true,
      colR: 56,
      doorX: 18.0 * TILE_SIZE,
      doorY: 23.9 * TILE_SIZE,
    });
    props.push({ type: 'runestone', x: 15.0 * TILE_SIZE, y: 20.0 * TILE_SIZE, solid: true, colR: 18 });
    props.push({ type: 'runestone', x: 21.0 * TILE_SIZE, y: 20.0 * TILE_SIZE, solid: true, colR: 18 });
    props.push({ type: 'campfire', x: 19.6 * TILE_SIZE, y: 19.2 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'stump', x: 20.8 * TILE_SIZE, y: 19.2 * TILE_SIZE, solid: true, colR: 14 });

    // East Catfolk Riverside: Gubuk Catfolk (Skills & Experience Hut!)
    props.push({
      type: 'catfolkHut',
      x: 30.5 * TILE_SIZE,
      y: 9.8 * TILE_SIZE,
      solid: true,
      colR: 54,
      doorX: 30.5 * TILE_SIZE,
      doorY: 11.0 * TILE_SIZE,
    });

    // North Elf Grove: Altar Suci Elf (Projects Shrine!) + Sacred Glowing Elven Trees
    props.push({
      type: 'elfSanctuary',
      x: 18.0 * TILE_SIZE,
      y: 4.0 * TILE_SIZE,
      solid: true,
      colR: 56,
      doorX: 18.0 * TILE_SIZE,
      doorY: 5.2 * TILE_SIZE,
    });
    props.push({ type: 'elfGarden', x: 12.7 * TILE_SIZE, y: 5.2 * TILE_SIZE, solid: false });
    props.push({ type: 'elfGarden', x: 14.2 * TILE_SIZE, y: 5.2 * TILE_SIZE, solid: false });
    props.push({ type: 'elfGarden', x: 15.7 * TILE_SIZE, y: 5.2 * TILE_SIZE, solid: false });
    props.push({ type: 'elfGarden', x: 12.7 * TILE_SIZE, y: 6.8 * TILE_SIZE, solid: false });
    props.push({ type: 'elfGarden', x: 14.2 * TILE_SIZE, y: 6.8 * TILE_SIZE, solid: false });
    props.push({ type: 'elfGarden', x: 15.7 * TILE_SIZE, y: 6.8 * TILE_SIZE, solid: false });
    const elfTreeCoords = [
      [22.5, 3.5], [21.8, 7.5],
    ];
    for (const [c, r] of elfTreeCoords) {
      props.push({
        type: 'elfTree',
        x: c * TILE_SIZE,
        y: r * TILE_SIZE,
        solid: true,
        colR: 20,
      });
    }

    // South Dragonkin: training arena on the empty left side of the shrine
    props.push({ type: 'dragonArena', x: 15.2 * TILE_SIZE, y: 22.2 * TILE_SIZE, solid: false });

    // 5. Dense Border Forest + Natural Scattered Trees & Bushes
    const occupiedProp = (cx, cy, minDist) =>
      props.some((p) => Math.hypot(p.x - cx, p.y - cy) < minDist);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = tiles[r][c];
        const isBorder = r <= 1 || r >= ROWS - 2 || c <= 1 || c >= COLS - 2;
        const rnd = seededRand(r * 97 + c * 31);
        const isElfFlowerZone = c >= 11 && c <= 17 && r >= 3 && r <= 9;
        const isDragonArenaZone = c >= 12 && c <= 17 && r >= 19 && r <= 24;
        const isReservedLandmarkZone = isElfFlowerZone || isDragonArenaZone;

        if (tile !== T_GRASS) continue;

        const px = (c + 0.5) * TILE_SIZE;
        const py = (r + 0.5) * TILE_SIZE;

        // Avoid placing trees right next to paths/bridges so walking is breezy
        let nearPath = false;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nt = tiles[r + dr]?.[c + dc];
            if (nt === T_PATH || nt === T_BRIDGE || nt === T_STONE) {
              nearPath = true;
            }
          }
        }

        if (isReservedLandmarkZone) {
          // Keep these landmark zones open for the flower garden and dragon arena.
        } else if (isBorder) {
          if (!occupiedProp(px, py, 36)) {
            const treeType = r < 9 && c >= 10 && c <= 23
              ? 'elfTree'
              : rnd > 0.45 ? 'pine' : 'oak';
            props.push({ type: treeType, x: px, y: py, solid: true, colR: 20 });
          }
        } else if (!nearPath) {
          if (rnd < 0.16 && !occupiedProp(px, py, 64)) {
            const treeType = r < 8 && c >= 10 && c <= 23
              ? 'elfTree'
              : rnd < 0.08 ? 'pine' : 'oak';
            props.push({ type: treeType, x: px, y: py, solid: true, colR: 20 });
          } else if (rnd >= 0.16 && rnd < 0.22 && !occupiedProp(px, py, 44)) {
            props.push({ type: 'bush', x: px, y: py, solid: true, colR: 15 });
          } else if (rnd >= 0.22 && rnd < 0.245 && !occupiedProp(px, py, 44)) {
            props.push({ type: 'rock', x: px, y: py, solid: true, colR: 16 });
          }
        }

        // Wildflowers & grass tufts (walkable)
        const frnd = seededRand(r * 193 + c * 59);
        if (frnd < 0.28) {
          const colors = ['#f7d354', '#f26b8a', '#7bc4ff', '#d59bf6', '#ffffff'];
          flowers.push({
            x: c * TILE_SIZE + 8 + Math.floor(seededRand(r * 17 + c) * 30),
            y: r * TILE_SIZE + 8 + Math.floor(seededRand(c * 23 + r) * 30),
            color: colors[Math.floor(frnd * 100) % colors.length],
            isMushroom: frnd < 0.04,
          });
        }
      }
    }

    // --- Revisi taman elf: HANYA area kiri Altar Suci Elf (petak elfGarden
    // yang sudah ada, kolom 11-17 baris 3-9). Ditambahkan setelah loop pohon
    // agar pohon, jalan, dan area lain persis sama seperti aslinya. ---
    const elfLanternCoords = [[11.9, 4.3], [16.5, 4.3], [11.9, 7.7], [16.5, 7.7]];
    for (const [c, r] of elfLanternCoords) {
      props.push({ type: 'elfLantern', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }
    const elfMushroomCoords = [[11.7, 6.0], [16.7, 6.0]];
    for (const [c, r] of elfMushroomCoords) {
      props.push({ type: 'elfMushroom', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }
    const pastel = ['#f9c5d5', '#cdb4f6', '#b8f1e4', '#fff3b0', '#ffffff'];
    for (let i = 0; i < 14; i++) {
      const c = 11.6 + (i % 7) * 0.85;
      const r = i < 7 ? 3.9 : 8.1;
      flowers.push({
        x: c * TILE_SIZE,
        y: r * TILE_SIZE,
        color: pastel[i % pastel.length],
        isMushroom: false,
      });
    }

    // --- Taman Penempa: area di ATAS Rumah Penempa Besi (rumah di x=7,5
    // y=9,8). Batas taman: kolom tile 3-10, baris tile 2-7 (x 3,0-11,0,
    // y 2,0-8,0), tepat di utara perkemahan kurcaci. Pohon/semak/batu di
    // dalam batas ini dibabat dan diganti taman sungguhan; semua area di
    // luar batas tidak disentuh sama sekali. Penyaringan dilakukan SETELAH
    // loop penempatan pohon agar penempatan di area lain persis sama. ---
    const garden = { x1: 3 * TILE_SIZE, y1: 2 * TILE_SIZE, x2: 11 * TILE_SIZE, y2: 8 * TILE_SIZE };
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i];
      const isWild = ['pine', 'oak', 'elfTree', 'bush', 'rock'].includes(p.type);
      if (isWild && p.x >= garden.x1 && p.x < garden.x2 && p.y >= garden.y1 && p.y < garden.y2) {
        props.splice(i, 1);
      }
    }

    // Jalan setapak taman berbentuk salib (juga tampil di minimap):
    // jalan tegak 2 tile di tengah + jalan mendatar 1 tile.
    fillRect(6, 2, 2, 6, T_STONE);
    fillRect(3, 4, 8, 1, T_STONE);

    // Hamparan rumput taman + pola bunga digambar sebagai alas taman.
    props.push({ type: 'forgeGardenGround', x: 7 * TILE_SIZE, y: 2 * TILE_SIZE, solid: false });

    // Empat petak bunga di kuadran taman.
    for (const [c, r] of [[4.5, 3.0], [9.5, 3.0], [4.5, 6.5], [9.5, 6.5]]) {
      props.push({ type: 'elfGarden', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }

    // Air mancur kecil di persimpangan jalan taman.
    props.push({ type: 'gardenFountain', x: 7 * TILE_SIZE, y: 4.7 * TILE_SIZE, solid: true, colR: 30 });

    // Bangku taman menghadap air mancur.
    props.push({ type: 'gardenBench', x: 5.5 * TILE_SIZE, y: 5.6 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'gardenBench', x: 8.5 * TILE_SIZE, y: 5.6 * TILE_SIZE, solid: true, colR: 16 });

    // Lentera emas di sepanjang jalan tegak.
    for (const [c, r] of [[6.3, 2.6], [7.7, 2.6], [6.3, 6.85], [7.7, 6.85]]) {
      props.push({ type: 'elfLantern', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }

    // Jamur ungu bercahaya di sisi petak bunga selatan.
    for (const [c, r] of [[3.8, 5.7], [10.2, 5.7]]) {
      props.push({ type: 'elfMushroom', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }

    // Semak topiari bulat di empat sudut dalam taman.
    for (const [c, r] of [[3.6, 2.6], [10.4, 2.6], [3.6, 6.8], [10.4, 6.8]]) {
      props.push({ type: 'gardenTopiary', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 14 });
    }

    // Pagar tanaman mengelilingi taman dengan DUA pintu masuk lebar:
    // (1) selatan menghadap Rumah Penempa Besi, (2) timur searah jalan
    // mendatar taman. Pagar selatan digeser ke utara (y=7,25) dan celah
    // gerbangnya dilebarkan agar lorong antara pagar dan lingkaran
    // collision rumah penempa (colR 56 di y=9,8) lega dilewati pemain
    // (radius collision 12): sebelumnya pagar di y=7,85 nyaris menyentuh
    // lingkaran rumah sehingga taman praktis tidak bisa dimasuki.
    const hedge = (c, r) =>
      props.push({ type: 'gardenHedge', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 14 });
    for (let c = 3.3; c <= 10.71; c += 0.8) hedge(c, 2.15); // sisi utara
    for (let r = 2.9; r <= 6.91; r += 0.8) hedge(3.15, r); // sisi barat
    // Sisi timur dengan celah pintu masuk lebar di baris jalan mendatar.
    for (const r of [2.9, 3.7, 5.7, 6.5]) hedge(10.85, r);
    for (let c = 3.3; c <= 4.91; c += 0.8) hedge(c, 7.25); // selatan kiri gerbang
    for (let c = 9.3; c <= 10.71; c += 0.8) hedge(c, 7.25); // selatan kanan gerbang

    // Gerbang lengkung berbunga di kedua pintu masuk (bisa dilewati).
    props.push({ type: 'gardenArch', x: 7 * TILE_SIZE, y: 7.35 * TILE_SIZE, solid: false });
    props.push({ type: 'gardenArch', x: 10.85 * TILE_SIZE, y: 4.7 * TILE_SIZE, solid: false, rot: Math.PI / 2 });

    // --- Kawasan Naga: SELURUH lahan kosong di KIRI Kuil Api Naga
    // (kuil di x=18,0 y=22,8), yaitu zona yang memang dikosongkan
    // kolom 12-17 baris 19-24. Batas aman: alas kawasan kolom 12,0-17,2
    // baris 19,0-24,6; prop solid dijauhkan dari kuil, runestone
    // (15,0/20,0), arena latihan (15,2/22,2), dan rumah NPC Tohru
    // (15,8/21,7) agar karakter dan NPC tetap bisa berkeliling lega.
    // Area di luar lahan kiri kuil tidak disentuh. ---
    // Jalan batu kawasan: tegak di kolom 14 + mendatar di baris 21.
    fillRect(14, 19, 1, 6, T_STONE);
    fillRect(12, 21, 6, 1, T_STONE);
    // Alas tanah basal khas naga menutupi seluruh lahan.
    props.push({ type: 'dragonGround', x: 14.6 * TILE_SIZE, y: 19 * TILE_SIZE, solid: false });

    // Tiga sarang telur naga: barat laut, barat daya, tenggara.
    const nests = [[13.0, 20.1], [13.0, 23.5], [16.1, 23.8]];
    for (const [c, r] of nests) {
      props.push({ type: 'dragonNest', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 30 });
      // Lingkaran batu kecil mengelilingi tiap sarang, celah menghadap jalan.
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        if (c < 14 ? Math.cos(a) > 0.75 : Math.cos(a) < -0.75) continue;
        props.push({
          type: 'rock',
          x: (c + Math.cos(a) * 1.15) * TILE_SIZE,
          y: (r + Math.sin(a) * 0.85) * TILE_SIZE,
          solid: true,
          colR: 11,
        });
      }
    }

    // Lingkaran batu besar area berkumpul mengelilingi arena latihan,
    // dengan celah lebar di empat arah mata angin.
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      if (Math.abs(Math.cos(a)) > 0.92 || Math.abs(Math.sin(a)) > 0.92) continue;
      props.push({
        type: 'rock',
        x: (15.2 + Math.cos(a) * 2.35) * TILE_SIZE,
        y: (22.2 + Math.sin(a) * 1.75) * TILE_SIZE,
        solid: true,
        colR: 12,
      });
    }

    // Obor api di sepanjang jalan batu dan sudut kawasan.
    for (const [c, r] of [[13.65, 19.45], [14.65, 19.45], [13.65, 24.25], [14.65, 24.25],
                          [12.35, 20.65], [12.35, 21.85], [16.75, 20.65], [15.35, 24.3]]) {
      props.push({ type: 'dragonTorch', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 10 });
    }

    // Kristal ungu bercahaya di sudut-sudut kawasan.
    for (const [c, r] of [[12.45, 19.5], [16.8, 19.5], [12.45, 24.25], [16.9, 24.35], [14.15, 22.9]]) {
      props.push({ type: 'dragonCrystal', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 12 });
    }

    // Papan nama kawasan di pintu masuk timur (dari jalan/kuil).
    props.push({ type: 'dragonNestSign', x: 16.85 * TILE_SIZE, y: 21.75 * TILE_SIZE, solid: true, colR: 10 });

    // --- Lapangan Kurcaci: SELURUH tanah besar di KIRI BAWAH (barat daya)
    // Rumah Penempa Besi. Batas lahan: kolom tile 2-11, baris tile 15-23
    // (x 2,0-12,0, y 15,0-24,0) — di antara hutan perbatasan barat
    // (kolom 0-1) dan selatan (baris 24-25), perkemahan kurcaci di utara
    // (baris 8-14), dan Kawasan Naga di timur (kolom 12+). Semua pohon,
    // batu, dan semak liar di dalam batas ini dibabat dan diganti satu
    // kawasan utuh berpola empat kuadran: kebun sayur (barat laut),
    // pasar kurcaci (timur laut), lapangan latihan (barat daya), dan
    // bengkel terbuka/gudang (tenggara), dihubungkan jalan salib dengan
    // sumur batu di persimpangannya. Penyaringan setelah loop pohon agar
    // penempatan di area lain persis sama; di luar batas tidak disentuh. ---
    // Batas babat berhenti di x=11,7 agar batu lingkaran Sarang Naga
    // di x=11,85 (milik Kawasan Naga) tidak ikut terpangkas.
    const yard = { x1: 2 * TILE_SIZE, y1: 15 * TILE_SIZE, x2: 11.7 * TILE_SIZE, y2: 24 * TILE_SIZE };
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i];
      const isWild = ['pine', 'oak', 'elfTree', 'bush', 'rock'].includes(p.type);
      if (isWild && p.x >= yard.x1 && p.x < yard.x2 && p.y >= yard.y1 && p.y < yard.y2) {
        props.splice(i, 1);
      }
    }

    // Jalan salib kawasan (juga tampil di minimap): tegak 2 tile di tengah
    // menyambung perkemahan di utara, mendatar 1 tile ke pintu timur.
    fillRect(6, 15, 2, 9, T_PATH);
    fillRect(2, 19, 10, 1, T_PATH);

    // Alas tanah empat kuadran + jalan salib digambar sebagai satu alas.
    props.push({ type: 'dwarfGround', x: 7 * TILE_SIZE, y: 15 * TILE_SIZE, solid: false });

    // Sumur batu di persimpangan jalan salib.
    props.push({ type: 'dwarfWell', x: 7 * TILE_SIZE, y: 19.5 * TILE_SIZE, solid: true, colR: 27 });
    // Bangku menghadap sumur dari barat dan timur.
    props.push({ type: 'gardenBench', x: 5.55 * TILE_SIZE, y: 19.55 * TILE_SIZE, solid: true, colR: 15 });
    props.push({ type: 'gardenBench', x: 8.45 * TILE_SIZE, y: 19.55 * TILE_SIZE, solid: true, colR: 15 });

    // Kuadran barat laut — Kebun sayur Senshi: orang-orangan sawah,
    // peti hasil panen, dan tong air di sudut-sudut petak.
    props.push({ type: 'scarecrow', x: 4.0 * TILE_SIZE, y: 16.7 * TILE_SIZE, solid: true, colR: 12 });
    props.push({ type: 'crateStack', x: 2.95 * TILE_SIZE, y: 18.25 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'barrelCluster', x: 5.35 * TILE_SIZE, y: 18.25 * TILE_SIZE, solid: true, colR: 15 });

    // Kuadran timur laut — Pasar Kurcaci: dua stand beratap belang
    // menghadap jalan, peti dan tong dagangan, tiang bendera.
    props.push({ type: 'marketStall', x: 9.15 * TILE_SIZE, y: 16.55 * TILE_SIZE, solid: true, colR: 25, variant: 0 });
    props.push({ type: 'marketStall', x: 10.85 * TILE_SIZE, y: 16.55 * TILE_SIZE, solid: true, colR: 25, variant: 1 });
    props.push({ type: 'barrelCluster', x: 8.55 * TILE_SIZE, y: 15.75 * TILE_SIZE, solid: true, colR: 15 });
    props.push({ type: 'crateStack', x: 9.0 * TILE_SIZE, y: 18.25 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'crateStack', x: 11.05 * TILE_SIZE, y: 18.25 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'bannerPole', x: 8.45 * TILE_SIZE, y: 17.6 * TILE_SIZE, solid: true, colR: 9 });
    props.push({ type: 'bannerPole', x: 11.45 * TILE_SIZE, y: 17.6 * TILE_SIZE, solid: true, colR: 9 });

    // Kuadran barat daya — Lapangan latihan: tiga boneka target berderet,
    // rak senjata, bal jerami, dan bangku penonton.
    for (const c of [3.1, 4.25, 5.4]) {
      props.push({ type: 'trainingDummy', x: c * TILE_SIZE, y: 21.05 * TILE_SIZE, solid: true, colR: 13 });
    }
    props.push({ type: 'weaponRack', x: 2.95 * TILE_SIZE, y: 22.7 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'hayBale', x: 5.5 * TILE_SIZE, y: 22.7 * TILE_SIZE, solid: true, colR: 16 });
    props.push({ type: 'gardenBench', x: 4.25 * TILE_SIZE, y: 23.25 * TILE_SIZE, solid: true, colR: 15 });

    // Kuadran tenggara — Bengkel terbuka & gudang: meja kerja, tumpukan
    // kayu gelondongan, tumpukan bijih besi, gerobak dorong, peti.
    props.push({ type: 'workbench', x: 9.25 * TILE_SIZE, y: 21.05 * TILE_SIZE, solid: true, colR: 20 });
    props.push({ type: 'logPile', x: 11.0 * TILE_SIZE, y: 21.1 * TILE_SIZE, solid: true, colR: 20 });
    props.push({ type: 'orePile', x: 9.05 * TILE_SIZE, y: 22.85 * TILE_SIZE, solid: true, colR: 18 });
    props.push({ type: 'handCart', x: 10.95 * TILE_SIZE, y: 22.8 * TILE_SIZE, solid: true, colR: 21 });
    props.push({ type: 'crateStack', x: 8.6 * TILE_SIZE, y: 20.55 * TILE_SIZE, solid: true, colR: 15 });

    // Lentera emas di ujung-ujung jalan salib.
    for (const [c, r] of [[6.3, 15.65], [7.7, 15.65], [6.3, 23.35], [7.7, 23.35],
                          [2.75, 19.25], [11.25, 19.25]]) {
      props.push({ type: 'elfLantern', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: false });
    }

    // Tiang bendera + papan nama di gerbang utara (dari perkemahan).
    props.push({ type: 'bannerPole', x: 5.35 * TILE_SIZE, y: 15.45 * TILE_SIZE, solid: true, colR: 9 });
    props.push({ type: 'bannerPole', x: 8.65 * TILE_SIZE, y: 15.45 * TILE_SIZE, solid: true, colR: 9 });
    props.push({ type: 'dwarfSign', x: 9.85 * TILE_SIZE, y: 15.5 * TILE_SIZE, solid: true, colR: 10 });

    // Pagar kayu mengelilingi kawasan dengan satu gerbang utara lebar
    // dari perkemahan selebar jalan tegak. Sisi timur tertutup penuh
    // karena berbatasan langsung dengan Kawasan Naga.
    const fence = (c, r, rot) =>
      props.push({ type: 'woodFence', x: c * TILE_SIZE, y: r * TILE_SIZE, solid: true, colR: 12, rot });
    for (let c = 2.5; c <= 4.91; c += 0.8) fence(c, 15.18, 0); // utara kiri gerbang
    for (let c = 8.9; c <= 11.31; c += 0.8) fence(c, 15.18, 0); // utara kanan gerbang
    for (let c = 2.5; c <= 11.31; c += 0.8) fence(c, 23.82, 0); // selatan
    for (let r = 15.9; r <= 23.11; r += 0.8) fence(2.18, r, Math.PI / 2); // barat
    for (let r = 15.9; r <= 23.11; r += 0.8) fence(11.82, r, Math.PI / 2); // timur
    // Tiang sudut agar pagar tertutup rapat di empat pojok.
    fence(2.18, 15.18, 0); fence(11.82, 15.18, 0);
    fence(2.18, 23.82, 0); fence(11.82, 23.82, 0);
  }

  buildWorld();

  function getZoneName(x, y) {
    const c = x / TILE_SIZE;
    const r = y / TILE_SIZE;
    if (c >= 25) return 'Tepi Sungai Catfolk';
    if (c <= 11 && r >= 8 && r <= 23) return 'Perkemahan Kurcaci';
    if (r <= 8 && c >= 11 && c <= 24) return 'Hutan Suci Elf';
    if (r >= 18 && c >= 11 && c <= 24) return 'Batu Naga Kuno';
    return 'Alun-Alun Hutan Rimba';
  }

  function isBlocked(x, y, radius = 12) {
    // Map boundaries
    if (x - radius < TILE_SIZE * 1.2 || x + radius > WIDTH - TILE_SIZE * 1.2) return true;
    if (y - radius < TILE_SIZE * 1.2 || y + radius > HEIGHT - TILE_SIZE * 1.2) return true;

    // Air selalu solid untuk pemain dan NPC: titik pusat di tile air
    // langsung terblokir, berapa pun radius collision yang dipakai.
    if (tiles[Math.floor(y / TILE_SIZE)]?.[Math.floor(x / TILE_SIZE)] === T_WATER) return true;

    // Check water tiles at 4 corners of hitbox
    const points = [
      [x - radius, y - radius],
      [x + radius, y - radius],
      [x - radius, y + radius],
      [x + radius, y + radius],
    ];
    for (const [px, py] of points) {
      const c = Math.floor(px / TILE_SIZE);
      const r = Math.floor(py / TILE_SIZE);
      if (tiles[r]?.[c] === T_WATER) return true;
    }

    // Check solid props
    for (const p of props) {
      if (!p.solid) continue;
      const dist = Math.hypot(x - p.x, y - p.y);
      if (dist < radius + p.colR) return true;
    }
    return false;
  }

  function drawGround(ctx, camX, camY, viewW, viewH, time) {
    const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
    const endCol = Math.min(COLS - 1, Math.ceil((camX + viewW) / TILE_SIZE) + 1);
    const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
    const endRow = Math.min(ROWS - 1, Math.ceil((camY + viewH) / TILE_SIZE) + 1);

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        const t = tiles[r][c];
        const checker = (r + c) % 2 === 0;

        if (t === T_GRASS) {
          ctx.fillStyle = checker ? '#3d7d44' : '#38753f';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          // Subtle pixel grass blades
          ctx.fillStyle = '#4c9452';
          if ((r * 7 + c * 13) % 3 === 0) {
            ctx.fillRect(x + 9, y + 12, 3, 6);
            ctx.fillRect(x + 15, y + 15, 3, 3);
          }
          if ((r * 11 + c * 5) % 4 === 0) {
            ctx.fillRect(x + 30, y + 27, 3, 6);
            ctx.fillRect(x + 36, y + 30, 3, 3);
          }
        } else if (t === T_PATH) {
          ctx.fillStyle = checker ? '#b89463' : '#b08b5a';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          // Pebbles
          ctx.fillStyle = '#997547';
          ctx.fillRect(x + ((c * 13) % 30) + 6, y + ((r * 17) % 30) + 6, 4, 4);
          ctx.fillStyle = '#cfb082';
          ctx.fillRect(x + ((r * 19) % 32) + 4, y + ((c * 11) % 32) + 4, 3, 3);
        } else if (t === T_STONE) {
          ctx.fillStyle = checker ? '#7f878f' : '#747c85';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#5c636b';
          ctx.fillRect(x, y, TILE_SIZE, 2);
          ctx.fillRect(x, y, 2, TILE_SIZE);
          ctx.fillStyle = '#9ba3ab';
          ctx.fillRect(x + 6, y + 6, 8, 4);
        } else if (t === T_WATER) {
          ctx.fillStyle = '#256fa8';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          // Animated water shimmer
          const wave = Math.floor(time * 2.5 + c * 0.7 + r * 0.5) % 3;
          ctx.fillStyle = '#3b92cf';
          ctx.fillRect(x + 6 + wave * 4, y + 12, 16, 4);
          ctx.fillStyle = '#73c4f5';
          ctx.fillRect(x + 20 - wave * 3, y + 30, 12, 3);
        } else if (t === T_BRIDGE) {
          ctx.fillStyle = '#256fa8';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          // Wooden planks
          ctx.fillStyle = '#875732';
          ctx.fillRect(x, y + 3, TILE_SIZE, TILE_SIZE - 6);
          ctx.fillStyle = '#a36c40';
          for (let px = 2; px < TILE_SIZE; px += 12) {
            ctx.fillRect(x + px, y + 5, 9, TILE_SIZE - 10);
          }
          // Bridge rails top/bottom
          ctx.fillStyle = '#57351b';
          ctx.fillRect(x, y + 2, TILE_SIZE, 4);
          ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 4);
        }
      }
    }

    // Draw wildflowers & mushrooms
    for (const f of flowers) {
      if (f.x < camX - 16 || f.x > camX + viewW + 16 || f.y < camY - 16 || f.y > camY + viewH + 16) continue;
      if (f.isMushroom) {
        ctx.fillStyle = '#ede4d3';
        ctx.fillRect(f.x + 2, f.y + 4, 4, 5);
        ctx.fillStyle = '#d94141';
        ctx.fillRect(f.x, f.y, 8, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(f.x + 2, f.y + 1, 2, 2);
      } else {
        ctx.fillStyle = '#28592d';
        ctx.fillRect(f.x + 2, f.y + 3, 2, 4);
        ctx.fillStyle = f.color;
        ctx.fillRect(f.x, f.y, 6, 4);
        ctx.fillStyle = '#fff6b3';
        ctx.fillRect(f.x + 2, f.y + 1, 2, 2);
      }
    }
  }

  function findNearbyWater(x, y) {
    const pc = Math.floor(x / TILE_SIZE);
    const pr = Math.floor(y / TILE_SIZE);
    let best = null;
    let bestD = Infinity;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const r = pr + dr;
        const c = pc + dc;
        if (tiles[r]?.[c] === T_WATER) {
          const wx = (c + 0.5) * TILE_SIZE;
          const wy = (r + 0.5) * TILE_SIZE;
          const d = Math.hypot(wx - x, wy - y);
          if (d < bestD && d < TILE_SIZE * 1.45) {
            bestD = d;
            best = { x: wx, y: wy };
          }
        }
      }
    }
    return best;
  }

  function findNearbyStump(x, y) {
    let best = null;
    let bestD = 54;
    for (const p of props) {
      if (p.type !== 'stump') continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }

    }
    return best;
  }

  function findNearbyProp(x, y, type, radius = 54) {
    let best = null;
    let bestD = radius;
    for (const p of props) {
      if (p.type !== type) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  function findNearbyForgeDoor(x, y) {
    const house = props.find((p) => p.type === 'forgeHouse');
    if (!house) return null;
    const d = Math.hypot(x - house.doorX, y - house.doorY);
    return d < 54 ? house : null;
  }

  function findNearbyElfDoor(x, y) {
    const shrine = props.find((p) => p.type === 'elfSanctuary');
    if (!shrine) return null;
    const d = Math.hypot(x - shrine.doorX, y - shrine.doorY);
    return d < 58 ? shrine : null;
  }

  function findNearbyCatfolkDoor(x, y) {
    const hut = props.find((p) => p.type === 'catfolkHut');
    if (!hut) return null;
    return Math.hypot(x - hut.doorX, y - hut.doorY) < 58 ? hut : null;
  }

  function findNearbyDragonDoor(x, y) {
    const shrine = props.find((p) => p.type === 'dragonShrine');
    if (!shrine) return null;
    // Allow approaching the Dragon Shrine from front or slightly above
    const d1 = Math.hypot(x - shrine.doorX, y - shrine.doorY);
    const d2 = Math.hypot(x - shrine.x, y - (shrine.y - 40));
    return (d1 < 64 || d2 < 68) ? shrine : null;
  }

  return {
    TILE_SIZE,
    COLS,
    ROWS,
    WIDTH,
    HEIGHT,
    T_GRASS,
    T_PATH,
    T_WATER,
    T_BRIDGE,
    T_STONE,
    tiles,
    props,
    getZoneName,
    isBlocked,
    findNearbyWater,
    findNearbyStump,
    findNearbyProp,
    findNearbyForgeDoor,
    findNearbyElfDoor,
    findNearbyCatfolkDoor,
    findNearbyDragonDoor,
    drawGround,
  };
})();
