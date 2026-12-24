// ============================================================================
// Autonomous 5-Race Anime NPCs (Auto-Walk 4-Dir, Speech Bubbles, Dialogue)
// ============================================================================

const NPCSystem = (() => {
  const T = WorldMap.TILE_SIZE;

  const RACE_LABELS = {
    elf: 'Elf',
    dwarf: 'Kurcaci',
    human: 'Human',
    catfolk: 'Setengah Kucing',
    dragonkin: 'Setengah Naga',
  };

  const RACE_COLORS = {
    elf: '#46c77d',
    dwarf: '#e68c4c',
    human: '#60a5fa',
    catfolk: '#e879c4',
    dragonkin: '#f87171',
  };

  const NPC_CONFIGS = [
    // --- RAS ELF (2): Frieren & Marcille ---
    {
      id: 'frieren',
      name: 'Frieren',
      race: 'elf',
      title: 'Penyihir Elf • Sousou no Frieren',
      homeX: 16.5 * T,
      homeY: 5.5 * T,
      wanderRadius: 5 * T,
      speed: 54,
      colors: {
        hair: '#eef2f7', hairShade: '#c3cedb', hairTip: '#eef2f7',
        outfit: '#f5f7fa', outfitShade: '#cfd8e3', accent: '#e6b83c',
        boots: '#3d2c24', eye: '#3cb371', eyeDark: '#1b5e39',
        hairStyle: 'twintails', isRobe: true, hasStaff: true, staffGem: '#e63946',
      },
      ambientLines: [
        'Hmm... mungkin ada grimoire langka di balik pohon?',
        'Baru bangun siang, Fern pasti ngomel lagi...',
        '10 tahun cuma sebentar kok.',
        'Sihir membuat bunga mekar... indah juga ya.',
      ],
      greeting: 'Oh, halo. Aku Frieren. Kamu tidak sedang membawa peti harta karun kan? Kalau ada, aku mau cek... bukan mimic kok, kayaknya.',
      choices: [
        {
          label: 'Kamu sedang mencari sihir apa di hutan ini?',
          reply: 'Kudengar ada sihir kuno untuk membuat teh selalu hangat dan sihir membersihkan lumut di batu. Sangat berguna untuk perjalanan panjang!',
          emote: '✨',
          mood: 'happy',
        },
        {
          label: 'Himmel ada di alun-alun tengah lho!',
          reply: '...Begitu ya. Himmel selalu suka berdiri di tengah alun-alun sambil berpose keren. Nanti aku mampir ke sana.',
          emote: '💙',
          mood: 'blush',
        },
        {
          label: 'Aku lanjut jalan-jalan dulu ya, Frieren',
          reply: 'Baiklah. Jangan lupa istirahat kalau capek. Sampai ketemu lagi.',
          close: true,
        },
      ],
    },
    {
      id: 'marcille',
      name: 'Marcille',
      race: 'elf',
      title: 'Penyihir Akademi • Dungeon Meshi',
      homeX: 19.8 * T,
      homeY: 6.2 * T,
      wanderRadius: 5 * T,
      speed: 64,
      colors: {
        hair: '#f5d469', hairShade: '#cca337', hairTip: '#f5d469',
        outfit: '#3469b0', outfitShade: '#204578', accent: '#ffffff',
        boots: '#523421', eye: '#4da866', eyeDark: '#236335',
        hairStyle: 'long', isRobe: true, hasStaff: true, staffGem: '#74d3ff',
      },
      ambientLines: [
        'JANGAN bilang Senshi mau masak jamur aneh lagi!!',
        'Aduh, jubahku jangan sampai kena lumpur!',
        'Mana sihir di hutan ini murni sekali~',
      ],
      greeting: 'Eh, halo! Aku Marcille! Tolong bilang padaku kamu cuma jalan-jalan santai dan tidak berniat memakan monster hutan kan?!',
      choices: [
        {
          label: 'Tenang, di hutan ini tidak ada monster kok!',
          reply: 'Syukurlah!! Setelah berpetualang bareng Senshi dan Izutsumi, akhirnya aku bisa menikmati hutan damai tanpa disuruh makan slime!',
          emote: '😆',
          mood: 'excited',
        },
        {
          label: 'Bagaimana pendapatmu tentang Frieren?',
          reply: 'Dia senior Elf yang luar biasa! Tapi... kenapa dia santai banget waktu hampir dimakan mimic ya?!',
          emote: '💦',
          mood: 'flustered',
        },
        {
          label: 'Sampai jumpa, Marcille!',
          reply: 'Dadah! Kalau ketemu Senshi, bilang jangan masak jamur merah itu ya!',
          close: true,
        },
      ],
    },

    // --- RAS KURCACI / DWARF (2): Senshi & Eisen ---
    {
      id: 'senshi',
      name: 'Senshi',
      race: 'dwarf',
      title: 'Koki Kurcaci • Dungeon Meshi',
      homeX: 8.8 * T,
      homeY: 11.8 * T,
      wanderRadius: 4.5 * T,
      speed: 52,
      colors: {
        hair: '#242020', hairShade: '#121010',
        outfit: '#4c5e42', outfitShade: '#303d29', accent: '#d9a438',
        helmet: '#9aa4b0', helmetShade: '#697380',
        boots: '#3d2618', eye: '#211c1c', eyeDark: '#0f0d0d',
      },
      ambientLines: [
        'Makan teratur & tidur cukup itu kunci petualang!',
        'Hmm, jamur di hutan ini cocok buat sup hangat!',
        'Api unggunnya pas sekali untuk memanggang!',
        'Wajanku sudah kubersihkan dengan minyak terbaik.',
      ],
      greeting: 'Hoo! Anak muda, sudah makan belum? Aku Senshi! Di hutan sehebat ini, nutrisi seimbang adalah hal paling utama!',
      choices: [
        {
          label: 'Kamu sedang masak apa hari ini, Senshi?',
          reply: 'Sup jamur hutan segar dengan rempah liar dan ikan tangkapan dari sungai timur! Mau semangkuk nanti di api unggun?',
          emote: '🍲',
          mood: 'happy',
        },
        {
          label: 'Marcille melarangmu masak jamur merah lho!',
          reply: 'Hahaha! Marcille selalu khawatir berlebihan. Padahal jamur ini sudah kuuji aman dan bergizi tinggi!',
          emote: '🔥',
          mood: 'proud',
        },
        {
          label: 'Terima kasih, Senshi! Aku lanjut jalan dulu',
          reply: 'Jangan sampai telat makan ya! Mampir lagi kalau lapar!',
          close: true,
        },
      ],
    },
    {
      id: 'eisen',
      name: 'Eisen',
      race: 'dwarf',
      title: 'Prajurit Legendaris • Sousou no Frieren',
      homeX: 6.2 * T,
      homeY: 12.8 * T,
      wanderRadius: 5 * T,
      speed: 50,
      colors: {
        hair: '#6e523d', hairShade: '#473222',
        outfit: '#3d424a', outfitShade: '#26292e', accent: '#e0b341',
        cloak: '#a82c2c', hasCape: true,
        helmet: '#8a929c', helmetShade: '#585f69',
        boots: '#2e1f17', eye: '#262220', eyeDark: '#12100f',
      },
      ambientLines: [
        'Rasa takut bukanlah kelemahan...',
        'Hutan ini mengingatkanku pada perjalanan dulu.',
        'Langkah yang mantap membawa kita jauh.',
      ],
      greeting: 'Salam, petualang muda. Aku Eisen. Senang melihat para Elf, Human, Kucing, dan Naga hidup berdampingan di hutan ini.',
      choices: [
        {
          label: 'Bagaimana rasanya bertualang bersama Himmel & Frieren?',
          reply: 'Itu sepuluh tahun paling berharga dalam hidupku. Himmel selalu membuat semua orang tersenyum, bahkan di saat tersulit.',
          emote: '🛡️',
          mood: 'calm',
        },
        {
          label: 'Apakah kapakmu tidak berat dibawa jalan-jalan?',
          reply: 'Hahaha, bagi seorang Kurcaci, ini ringan seperti ranting pohon saja.',
          emote: '💪',
          mood: 'proud',
        },
        {
          label: 'Hormatku, Tuan Eisen!',
          reply: 'Teruslah melangkah dengan gagah, anak muda.',
          close: true,
        },
      ],
    },

    // --- RAS HUMAN (2): Himmel & Fern ---
    {
      id: 'himmel',
      name: 'Himmel',
      race: 'human',
      title: 'Sang Pahlawan • Sousou no Frieren',
      homeX: 17.5 * T,
      homeY: 12 * T,
      wanderRadius: 5.5 * T,
      speed: 62,
      colors: {
        hair: '#78b8eb', hairShade: '#4a88bd',
        outfit: '#f0f5fa', outfitShade: '#c7d6e6', accent: '#f0c446',
        cloak: '#2a64b8', hasCape: true,
        boots: '#3b4a66', eye: '#3482d9', eyeDark: '#1c4c87',
        hairStyle: 'short',
      },
      ambientLines: [
        'Pahlawan sejati selalu membantu siapa pun yang butuh!',
        'Apa poseku sudah cukup keren buat dijadikan patung?',
        'Frieren pasti sedang melihat bunga di utara.',
        'Selamat datang di Alun-Alun Rimba Anime!',
      ],
      greeting: 'Halo, sahabat! Aku Himmel. Selamat datang di Alun-Alun Hutan Rimba! Jika butuh petunjuk arah ke 5 ras, tanyakan saja padaku!',
      choices: [
        {
          label: 'Di mana lokasi semua karakter anime di hutan ini?',
          reply: 'Ke UTARA ada Frieren & Marcille (Elf). Ke BARAT ada Senshi & Eisen (Kurcaci). Ke TIMUR lewat jembatan ada Izutsumi & Felix (Kucing). Ke SELATAN ada Tohru & Kanna (Naga)!',
          emote: '🗺️',
          mood: 'happy',
        },
        {
          label: 'Kenapa kamu ramah sekali pada semua orang?',
          reply: 'Karena kebaikan kecil yang kita lakukan hari ini akan selalu dikenang di masa depan. Itulah yang akan dilakukan pahlawan Himmel!',
          emote: '✨',
          mood: 'proud',
        },
        {
          label: 'Terima kasih, Himmel! Sampai jumpa!',
          reply: 'Semoga perjalananmu menyenangkan, sahabat!',
          close: true,
        },
      ],
    },
    {
      id: 'fern',
      name: 'Fern',
      race: 'human',
      title: 'Penyihir Muda • Sousou no Frieren',
      homeX: 19.6 * T,
      homeY: 14.4 * T,
      wanderRadius: 5 * T,
      speed: 58,
      colors: {
        hair: '#8a5ca8', hairShade: '#5d3878',
        outfit: '#24242b', outfitShade: '#14141a', accent: '#e8e8f0',
        boots: '#241e26', eye: '#915ec2', eyeDark: '#4f2975',
        hairStyle: 'long', isRobe: true, hasStaff: true, staffGem: '#b78cff',
      },
      ambientLines: [
        'Frieren-sama pasti keluyuran lagi...',
        'Hmm, cemilan manis di dekat api unggun enak juga.',
        'Zoltraak siap dipakai kalau ada yang macam-macam.',
      ],
      greeting: 'Selamat siang. Aku Fern, murid dari Frieren-sama. Apakah kamu melihat seorang Elf berambut putih berkeliaran di sekitar sini?',
      choices: [
        {
          label: 'Frieren ada di Hutan Suci sebelah utara!',
          reply: 'Haah... sudah kuduga. Pasti dia lupa waktu lagi sambil membaca buku sihir aneh. Terima kasih infonya ya.',
          emote: '😤',
          mood: 'flustered',
        },
        {
          label: 'Kamu terlihat sangat hebat memakai tongkat sihir itu!',
          reply: 'T-terima kasih... aku hanya berlatih setiap hari agar bisa menjaga Frieren-sama dengan baik.',
          emote: '💜',
          mood: 'blush',
        },
        {
          label: 'Semangat mengurus Frieren ya, Fern!',
          reply: 'Iya, terima kasih. Hati-hati di jalan.',
          close: true,
        },
      ],
    },

    // --- RAS SETENGAH KUCING / CATFOLK (2): Izutsumi & Felix ---
    {
      id: 'izutsumi',
      name: 'Izutsumi',
      race: 'catfolk',
      title: 'Ninja Kucing • Dungeon Meshi',
      homeX: 27.2 * T,
      homeY: 12.8 * T,
      wanderRadius: 4.8 * T,
      speed: 74,
      colors: {
        skin: '#f5f5f5', skinShade: '#d9d9d9',
        hair: '#242329', hairShade: '#121117',
        earColor: '#242329', earInner: '#f09ca8',
        tailColor: '#242329', tailTip: '#f5f5f5',
        outfit: '#343642', outfitShade: '#202129', accent: '#5a5f73',
        scarf: '#b8323e', boots: '#1c1b21',
        eye: '#f2c94c', eyeDark: '#a67f17',
      },
      ambientLines: [
        'Aku bukan kucing rumahan! Jangan elus-elus!',
        'Hmph, ikannya kelihatan enak...',
        'Mau tidur siang di atas rumput ah.',
        'Senshi jangan taruh sayur di piringku!',
      ],
      greeting: 'Hmph! Siapa kamu? Aku Izutsumi. Jangan berani-berani panggil aku "kucing manis" atau menyentuh ekorku!',
      choices: [
        {
          label: 'Syal merahmu keren banget, Izutsumi!',
          reply: 'H-hmph! Tentu saja keren! ...Tapi kalau kamu punya ikan bakar tanpa sayur, mungkin aku mau ngobrol lebih lama.',
          emote: '🐾',
          mood: 'blush',
        },
        {
          label: 'Kenapa kamu suka di tepi sungai ini?',
          reply: 'Tenang, sejuk, dan tidak ada yang menyuruhku makan jamur. Bebas mau jalan ke mana saja!',
          emote: '😼',
          mood: 'proud',
        },
        {
          label: 'Oke deh, aku tidak mengganggu tidur siangmu',
          reply: 'Bagus. Jangan berisik ya.',
          close: true,
        },
      ],
    },
    {
      id: 'felix',
      name: 'Felix',
      race: 'catfolk',
      title: 'Ksatria Penyembuh • Re:Zero',
      homeX: 27.6 * T,
      homeY: 14.2 * T,
      wanderRadius: 5 * T,
      speed: 70,
      colors: {
        hair: '#e6a65c', hairShade: '#bd7c35',
        earColor: '#e6a65c', earInner: '#f7a1b0', earRibbon: '#3898ff',
        tailColor: '#e6a65c', tailTip: '#bd7c35',
        outfit: '#4982c2', outfitShade: '#2e588a', accent: '#ffffff',
        boots: '#3d2c24', eye: '#e09a2b', eyeDark: '#965d0e',
      },
      ambientLines: [
        'Nyaa~! Hari yang cerah buat jalan-jalan!',
        'Kalau ada yang luka, Felix siap menyembuhkan nyaa~',
        'Jembatan kayunya asyik buat lari-lari!',
      ],
      greeting: 'Nyaa~! Halo petualang! Namaku Felix! Kamu kelihatan bersemangat banget hari ini, meow~!',
      choices: [
        {
          label: 'Pita di telingamu lucu sekali!',
          reply: 'Ehehe, makasih nyaa~! Felix selalu merawat telinga dan pita ini setiap pagi biar tampil maksimal!',
          emote: '💙',
          mood: 'blush',
        },
        {
          label: 'Kamu akrab dengan Izutsumi?',
          reply: 'Izutsumi galak-galak lucu gitu nyaa~! Setiap kali aku ajak main kejar-kejaran di jembatan, dia pura-pura cuek tapi tetap ikut lari!',
          emote: '😸',
          mood: 'excited',
        },
        {
          label: 'Dadah Felix, sampai ketemu lagi!',
          reply: 'Bye-bye nyaa~! Jangan lupa mampir ke selatan buat lihat naga-naga imut juga ya!',
          close: true,
        },
      ],
    },

    // --- RAS SETENGAH NAGA / DRAGONKIN (2): Tohru & Kanna ---
    {
      id: 'tohru',
      name: 'Tohru',
      race: 'dragonkin',
      title: 'Dragon Maid • Kobayashi-san Chi no Maid Dragon',
      homeX: 15.8 * T,
      homeY: 21.7 * T,
      wanderRadius: 4.8 * T,
      speed: 62,
      colors: {
        hair: '#f7db68', hairShade: '#d9ae38', hairTip: '#e05336',
        horn: '#8c6239', hornShade: '#5c3c1e',
        wing: '#3b8c52', wingShade: '#235e34',
        tail: '#439c5b', tailShade: '#286b3a',
        outfit: '#26384d', outfitShade: '#172330', accent: '#ffffff', bow: '#d93b48',
        boots: '#241c24', eye: '#e85d38', eyeDark: '#9c2c14',
        hairStyle: 'twintails', isMaid: true,
      },
      ambientLines: [
        'Kobayashi-san pasti suka kalau aku bawa bunga ini!',
        'Ekor nagaku empuk lho, mau coba—eh jangan deh!',
        'Kanna, jangan makan serangga sembarangan ya!',
        'Sebagai Dragon Maid, aku bisa segalanya!',
      ],
      greeting: 'Halo manusia—eh, petualang! Aku Tohru, seorang Naga sekaligus Maid terbaik! Kamu lihat Kobayashi-san lewat sini nggak?',
      choices: [
        {
          label: 'Sayap dan ekor nagamu keren banget!',
          reply: 'Fufufu~ Tentu saja! Aku naga kelas atas dari faksi Chaos! Tapi di hutan damai ini aku cuma nyalain api unggun dan jaga Kanna kok.',
          emote: '🐉',
          mood: 'proud',
        },
        {
          label: 'Katanya kamu jago masak juga seperti Senshi?',
          reply: 'Oh! Kurcaci di barat itu saingan masakku! Tapi aku tetap yakin masakan buatan Dragon Maid nomor satu!',
          emote: '🔥',
          mood: 'excited',
        },
        {
          label: 'Sampai jumpa, Tohru!',
          reply: 'Dadah! Kalau lihat Kanna sedang mengejar kunang-kunang, tolong awasi sebentar ya!',
          close: true,
        },
      ],
    },
    {
      id: 'kanna',
      name: 'Kanna',
      race: 'dragonkin',
      title: 'Naga Kecil • Kobayashi-san Chi no Maid Dragon',
      homeX: 20.4 * T,
      homeY: 18.8 * T,
      wanderRadius: 5 * T,
      speed: 56,
      colors: {
        hair: '#ece8f7', hairShade: '#c6bede', hairTip: '#b39ddb',
        horn: '#e6dfd3', hornShade: '#b5ab9a',
        tail: '#dce8f7', tailShade: '#8cb3d9',
        outfit: '#f2a2b8', outfitShade: '#cc748d', accent: '#ffffff',
        boots: '#3d3547', eye: '#5c9ce6', eyeDark: '#2b5ca3',
        hairStyle: 'twintails', isRobe: true, isPetite: true, noWings: true,
      },
      ambientLines: [
        'Oooh... kunang-kunangnya bersinar...',
        'Makan... *nom*',
        'Tohru-sama, aku mau jalan-jalan ke alun-alun.',
        'Batu rune-nya hangat...',
      ],
      greeting: '...Halo. Aku Kanna. Hutan ini banyak bunga dan kupu-kupu. Aku suka.',
      choices: [
        {
          label: 'Kanna imut sekali! Suka main di hutan ini?',
          reply: 'Iya... *angguk pelan*. Kalau malam hari, kunang-kunangnya banyak. Coba klik tombol Siang/Malam di atas deh. Oooh~',
          emote: '⭐',
          mood: 'blush',
        },
        {
          label: 'Kamu berteman dengan siapa di sini?',
          reply: 'Aku suka Felix yang punya telinga kucing, dan Senshi yang sering kasih sup hangat. Enak banget.',
          emote: '💖',
          mood: 'happy',
        },
        {
          label: 'Main yang seru ya, Kanna!',
          reply: 'Iya... dadah~',
          close: true,
        },
      ],
    },
  ];

  // Titik tujuan NPC tidak boleh di air/terblokir: cari titik darat
  // terdekat yang bisa dilewati (radius collision NPC 12).
  function nearestWalkable(x, y) {
    if (!WorldMap.isBlocked(x, y, 12)) return { x, y };
    for (let r = 12; r <= T * 3; r += 12) {
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        const nx = x + Math.cos(a) * r;
        const ny = y + Math.sin(a) * r;
        if (!WorldMap.isBlocked(nx, ny, 12)) return { x: nx, y: ny };
      }
    }
    return { x, y };
  }

  // Runtime NPC instances (spawn disanitasi agar tidak ada NPC yang
  // mulai di dalam air bila titik rumahnya kelak berubah).
  const npcs = NPC_CONFIGS.map((cfg) => {
    const home = nearestWalkable(cfg.homeX, cfg.homeY);
    return {
    ...cfg,
    homeX: home.x,
    homeY: home.y,
    x: home.x,
    y: home.y,
    dir: 'down',
    vx: 0,
    vy: 0,
    state: 'idle',
    stateTimer: 1 + Math.random() * 2.5,
    animTimer: 0,
    animFrame: 0,
    bubbleText: '',
    bubbleTimer: 0,
    ambientCooldown: 3 + Math.random() * 6,
    socialCooldown: 4 + Math.random() * 5,
    fishingAskCooldown: 2 + Math.random() * 4,
    roamMode: 'local', // 'local' | 'explore' | 'return' | 'gotoNpc' | 'followPlayer'
    roamTimer: 8 + Math.random() * 14,
    targetX: home.x,
    targetY: home.y,
    targetNpcId: null,
    speedBoostTimer: 0,
    followTimer: 0,
    pendingReplyText: '',
    pendingReplyTimer: 0,
    talkAnimTimer: 0,
    reactTimer: 0,
    reactType: 'none',
    holdingFishTimer: 0,
    fishGiven: 0,
    activity: 'none',
    activityTimer: 0,
    stuckTimer: 0,
    lastCheckX: home.x,
    lastCheckY: home.y,
    activityCooldown: 5 + Math.random() * 8,
    fishGiftQueue: [],
    fishGiftTargetId: null,
    blinkTimer: 2 + Math.random() * 3,
    isBlinking: false,
    emote: '',
    emoteTimer: 0,
    };
  });

  // Spontaneous comments when player walks near with fish / after fishing (NO E/Space needed!)
  const FISHING_PROACTIVE_LINES = {
    frieren: [
      'Oh, kamu habis memancing? Kelihatannya tenang sekali.',
      'Kamu bawa ikan ya? Dulu Eisen juga suka memancing.',
    ],
    marcille: [
      'Wah, kamu dapat ikan segar dari sungai timur?!',
      'Syukurlah itu ikan biasa, bukan monster sungai!',
    ],
    senshi: [
      'Hoo! Bau ikan segar! Baru selesai memancing ya?',
      'Anak muda, ikan tangkapanmu kelihatan gemuk sekali!',
    ],
    eisen: [
      'Tangkapan yang bagus. Memancing melatih kesabaran.',
      'Kamu baru dari sungai timur? Ikannya segar sekali.',
    ],
    himmel: [
      'Hei! Kamu habis memancing ya? Hebat sekali tangkapanmu!',
      'Wah, boleh lihat ikan yang baru kamu tangkap?',
    ],
    fern: [
      'Oh, kamu membawa ikan segar. Memancing di sungai timur ya?',
      'Kelihatannya hasil pancinganmu bagus hari ini.',
    ],
    izutsumi: [
      'Hei... bau ikan segar! Kamu habis mancing di sungai?!',
      'Ooh, itu ikan yang kamu pegang buat aku bukan?!',
    ],
    felix: [
      'Nyaa~! Kamu habis memancing ya? Ikannya berkilau banget!',
      'Meow~ Dapat ikan besar dari jembatan tadi?',
    ],
    tohru: [
      'Ooh! Kamu baru selesai memancing? Ikannya kelihatan segar!',
      'Wah, boleh tidak kapan-kapan kita bakar ikan bareng?',
    ],
    kanna: [
      'Oooh... ikan... kamu habis memancing ya?',
      '*menatap ikan di tanganmu* ...Kelihatannya enak.',
    ],
  };

  // Unique escalating reactions for ALL 10 NPCs (1st fish, 2nd fish, 3rd+ fish!)
  const FISH_GIFT_TIERS = {
    frieren: [
      { reply: 'Oh, ikan untukku? Terima kasih. Nanti kupinta Fern memanggangnya di api unggun.', mood: 'calm', react: 'nod' },
      { reply: 'Lagi? Kamu rajin sekali memancing ya. Mungkin aku harus mencari sihir memancing ikan besar.', mood: 'happy', react: 'hop' },
      { reply: 'Tunggu, tas sihirku sudah penuh ikan sekarang... Fern pasti kaget kalau lihat ini.', mood: 'blush', react: 'shy' },
    ],
    marcille: [
      { reply: 'Wah, ikan sungai normal! Akhirnya makanan enak yang bukan monster! Terima kasih!!', mood: 'excited', react: 'jump' },
      { reply: 'Eh, satu lagi?! Kamu jago banget memancing! Nanti kita bikin sup ikan yang normal ya!', mood: 'happy', react: 'hop' },
      { reply: 'S-stop dulu! Tanganku sudah penuh ikan nih! Nanti Senshi malah bikin eksperimen aneh!', mood: 'flustered', react: 'shake' },
    ],
    senshi: [
      { reply: 'Mantap sekali! Ikan segar ini cocok banget untuk kaldu sup jamur di api unggun!', mood: 'proud', react: 'nod' },
      { reply: 'Luar biasa! Dua ikan segar! Gizi seluruh penduduk hutan hari ini terjamin!', mood: 'excited', react: 'jump' },
      { reply: 'Bwahaha! Cukup, anak muda! Wajanku sampai tidak muat lagi, kamu bakat jadi nelayan rimba!', mood: 'happy', react: 'hop' },
    ],
    eisen: [
      { reply: 'Terima kasih, anak muda. Ikan bakar di hutan selalu mengingatkanku pada perjalanan lama.', mood: 'calm', react: 'nod' },
      { reply: 'Kamu memberiku lagi? Kemurahan hatimu mengingatkanku pada Himmel.', mood: 'proud', react: 'nod' },
      { reply: 'Haha, perut Kurcaci memang kuat, tapi sebanyak ini lebih baik kita bagikan ke yang lain.', mood: 'happy', react: 'hop' },
    ],
    himmel: [
      { reply: 'Untukku? Terima kasih banyak, sahabat! Kebaikanmu sungguh menyentuh hati!', mood: 'happy', react: 'hop' },
      { reply: 'Wah, satu lagi! Kalau begini kita bisa mengadakan pesta bakar ikan di alun-alun!', mood: 'excited', react: 'jump' },
      { reply: 'Haha, kamu luar biasa! Simpan sebagian untuk dirimu sendiri juga ya, sang pemancing ulung!', mood: 'proud', react: 'nod' },
    ],
    fern: [
      { reply: 'Terima kasih banyak. Ikan ini akan kubakar untuk makan malam Frieren-sama.', mood: 'happy', react: 'nod' },
      { reply: 'Eh, kamu memberi satu lagi? ...Kamu baik sekali ya. Terima kasih.', mood: 'blush', react: 'shy' },
      { reply: 'U-um, kalau terlalu banyak nanti Frieren-sama kekenyangan dan tidur sampai besok sore...', mood: 'flustered', react: 'shake' },
    ],
    izutsumi: [
      { reply: 'Ooh! Ikan segar?! Tidak ada sayurnya kan? ...Terima kasih! Enak banget!', mood: 'happy', react: 'jump' },
      { reply: 'Lagi?! Hmph, kamu lumayan paham seleraku juga ya! *nyam nyam*', mood: 'excited', react: 'hop' },
      { reply: 'Uff... aku sudah kenyang banget... tapi jangan ambil sisanya ya, buat nanti sore!', mood: 'blush', react: 'shy' },
    ],
    felix: [
      { reply: 'Nyaa~! Ikan segar dari sungai timur! Terima kasih banyak, Felix senang sekali!', mood: 'excited', react: 'jump' },
      { reply: 'Meow~ Dikasih lagi nyaa~! Kamu mau bikin Felix jadi kucing paling bahagia di hutan ya?', mood: 'blush', react: 'hop' },
      { reply: 'Nyaaa~! Perut Felix sudah bulat kebanyakan ikan! Tapi makasih banyak yaa~!', mood: 'happy', react: 'shy' },
    ],
    tohru: [
      { reply: 'Wah, ikan segar! Nanti kupanggang pakai api naga biar renyah untuk Kobayashi-san!', mood: 'excited', react: 'jump' },
      { reply: 'Fufufu, dapat lagi! Dengan ikan sebanyak ini, aku bisa menang lomba masak melawan Senshi!', mood: 'proud', react: 'hop' },
      { reply: 'Whoa, sebanyak ini?! Baiklah, akan kubuatkan bento ikan spesial untuk seluruh hutan!', mood: 'happy', react: 'jump' },
    ],
    kanna: [
      { reply: 'Ikan... *nom*. Enak. Terima kasih banyak.', mood: 'blush', react: 'hop' },
      { reply: 'Oooh... satu lagi... *nom nom*. Kamu baik sekali.', mood: 'happy', react: 'jump' },
      { reply: '*perut kenyang* ...Sudah penuh. Tapi aku simpan satu buat Tohru-sama.', mood: 'calm', react: 'shy' },
    ],
  };

  function getFishGiftReaction(npc) {
    const tiers = FISH_GIFT_TIERS[npc.id] || FISH_GIFT_TIERS.himmel;
    const idx = Math.min(npc.fishGiven, tiers.length - 1);
    npc.fishGiven += 1;
    const res = tiers[idx];
    npc.reactType = res.react;
    npc.reactTimer = 1.6;
    return res;
  }

  function showBubble(npc, text, duration = 3.8) {
    npc.bubbleText = text;
    npc.bubbleTimer = duration;
  }

  function startFishDelivery(npc) {
    npc.activity = 'none';
    npc.activityTimer = 0;
    npc.fishGiftQueue = npcs
      .filter((other) => other.id !== npc.id)
      .map((other) => other.id);
    npc.fishGiftTargetId = npc.fishGiftQueue.shift() || null;
    npc.roamMode = 'gotoNpc';
    npc.targetNpcId = npc.fishGiftTargetId;
    npc.speedBoostTimer = 4;
    npc.activityCooldown = 24 + Math.random() * 18;

    const target = npcs.find((other) => other.id === npc.fishGiftTargetId);
    if (target) {
      npc.targetX = target.x;
      npc.targetY = target.y;
    }
    showBubble(npc, 'Nyaa~ aku mau bagikan ikan ke semua!', 4.2);
  }

  function showEmote(npc, emote, duration = 2.2) {
    npc.emote = emote;
    npc.emoteTimer = duration;
  }

  function faceTarget(npc, tx, ty) {
    const dx = tx - npc.x;
    const dy = ty - npc.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      npc.dir = dx >= 0 ? 'right' : 'left';
    } else {
      npc.dir = dy >= 0 ? 'down' : 'up';
    }
  }

  // Forest-wide destinations so NPCs can freely roam anywhere & then return home!
  const FOREST_DESTINATIONS = [
    { name: 'Alun-Alun', x: 17.5 * T, y: 12.8 * T },
    { name: 'Api Unggun Tengah', x: 18.8 * T, y: 14.5 * T },
    { name: 'Hutan Elf', x: 17.8 * T, y: 5.5 * T },
    { name: 'Perkemahan Kurcaci', x: 7.5 * T, y: 13.0 * T },
    { name: 'Batu Naga', x: 18.0 * T, y: 20.0 * T },
    { name: 'Jembatan Sungai', x: 25.5 * T, y: 12.8 * T },
    { name: 'Tepi Sungai Timur', x: 29.2 * T, y: 13.2 * T },
    { name: 'Jalan Selatan', x: 17.8 * T, y: 17.5 * T },
    { name: 'Jalan Barat', x: 12.5 * T, y: 12.8 * T },
  ];

  // Pair-specific anime conversations: key = sorted "id1|id2", lines = [ [for id1, for id2], ... ]
  const PAIR_CONVOS = {
    'fern|frieren': [
      ['Frieren-sama, jangan keluyuran terlalu jauh ya.', 'Sebentar lagi kok, Fern. Aku cuma lihat-lihat bunga.'],
      ['Frieren-sama, tadi pagi kamu bangun kesiangan lagi kan?', 'Cuma telat beberapa jam... buat Elf itu sekejap mata.'],
      ['Kalau ketemu peti aneh, tolong jangan dibuka ya.', 'Tapi siapa tahu isinya grimoire langka, Fern...'],
    ],
    'frieren|himmel': [
      ['Himmel, kamu masih suka berpose di alun-alun ya?', 'Haha, tentu saja! Biar semua penduduk hutan semangat!'],
      ['Hutan ini damai sekali ya, Himmel.', 'Iya, Frieren. Senang bisa berjalan santai bersamamu lagi.'],
      ['Bunga-bunga di utara sedang mekar indah lho.', 'Kalau begitu nanti aku ikut melihatnya bersamamu!'],
    ],
    'eisen|frieren': [
      ['Kamu masih kuat jalan jauh, Frieren?', 'Tentu saja, Eisen. Justru kamu yang jangan kecapekan.'],
      ['Himmel kelihatan senang banget hari ini.', 'Dia memang tidak pernah berubah sejak dulu.'],
    ],
    'frieren|marcille': [
      ['Marcille, sihir penyembuhanmu rapi sekali.', 'Benarkah?! Wah, dipuji senior Elf rasanya senang banget!'],
      ['Kamu juga suka mengumpulkan buku sihir kuno?', 'Iya! Tapi jangan yang ada kutukannya ya, Frieren!'],
    ],
    'marcille|senshi': [
      ['Senshi!! Jangan bilang kamu mau masak jamur aneh lagi!', 'Tenang Marcille, ini jamur hutan biasa yang kaya gizi!'],
      ['Supmu tadi pagi sebenarnya enak sih, Senshi...', 'Hahaha! Sudah kubilang, nutrisi seimbang itu nomor satu!'],
    ],
    'izutsumi|senshi': [
      ['Senshi, jangan selipkan sayur di makananku lagi!', 'Sayur bikin tubuhmu lincah dan kuat, Izutsumi!'],
      ['Ada ikan bakar tidak hari ini?', 'Baru mau kupanggang di api unggun! Mampir nanti ya!'],
    ],
    'senshi|tohru': [
      ['Api nagamu cocok banget buat memanggang sup, Tohru!', 'Fufufu, ayo kita adu masakan paling enak di hutan ini!'],
      ['Resep masakan nagamu unik juga ya.', 'Tentu! Semua demi memanjakan Kobayashi-san dan Kanna!'],
    ],
    'eisen|senshi': [
      ['Janggutmu terawat dengan baik, Senshi.', 'Haha! Janggut dan helm yang bersih kebanggaan Kurcaci!'],
      ['Bagaimana masakanmu hari ini?', 'Sup jamur hangat! Mari mampir ke api unggun barat nanti!'],
    ],
    'eisen|himmel': [
      ['Eisen, perjalanan santai di hutan ini menyenangkan ya.', 'Betul, Himmel. Tidak perlu terburu-buru melawan raja iblis.'],
      ['Kapakmu masih mengilap seperti dulu.', 'Prajurit sejati selalu merawat senjatanya.'],
    ],
    'fern|himmel': [
      ['Tuan Himmel, terima kasih sudah menjaga alun-alun.', 'Sama-sama, Fern! Bagaimana kabar Frieren hari ini?'],
      ['Frieren-sama tadi hampir tersesat di dekat sungai...', 'Haha, khas Frieren sekali ya!'],
    ],
    'felix|izutsumi': [
      ['Izutsumi! Ayo main kejar-kejaran di jembatan nyaa~!', 'Hmph, jangan panggil aku seperti kucing rumahan... tapi ayo!'],
      ['Telingamu gerak-gerak lho, kamu lagi senang ya?', 'T-tidak! Cuma ada angin lewat!'],
    ],
    'kanna|tohru': [
      ['Tohru-sama, aku lihat kupu-kupu besar di sana.', 'Wah, bagus Kanna! Tapi jangan dimakan ya, nanti sakit perut!'],
      ['Kanna, kamu tidak capek jalan jauh?', 'Tidak... jalan-jalan di hutan ini seru.'],
    ],
    'felix|kanna': [
      ['Kanna-chan imut banget nyaa~! Mau main di sungai?', 'Iya... air sungainya sejuk. Aku suka.'],
      ['Tandukmu lucu sekali, boleh kupegang sedikit?', 'Boleh... tapi hati-hati nyetrum sedikit.'],
    ],
    'fern|marcille': [
      ['Marcille-san, tongkat sihirmu kelihatan unik.', 'Hehe makasih Fern! Kamu juga hebat sekali mengendalikan mana!'],
      ['Mengurus teman satu tim yang santai itu capek ya...', 'AKU PAHAM BANGET RASANYA, FERN!!'],
    ],
    'izutsumi|marcille': [
      ['Izutsumi, jangan tidur di atas semak bunga lagi!', 'Berisik ah Marcille, di sana empuk tahu!'],
      ['Kamu mau ikut jalan ke alun-alun?', 'Kalau ada makanan enak, aku ikut.'],
    ],
  };

  // Dynamic varied 2-turn conversations for ANY other pair of NPCs!
  const DYNAMIC_CONVOS = [
    (a, b) => [`Eh ${b.name}, lagi jalan-jalan ke arah sini juga?`, `Iya ${a.name}, bosan di tempat terus, mau cari angin segar!`],
    (a, b) => [`${b.name}, kamu sudah mampir ke api unggun tengah hari ini?`, `Sudah! Hangat banget suasana di sana, ${a.name}.`],
    (a, b) => [`Wah ${b.name}, kebetulan ketemu! Hutan hari ini adem banget ya.`, `Setuju, ${a.name}! Enak buat jalan santai keliling rimba.`],
    (a, b) => [`${b.name}, kamu lihat pengembara tadi lewat sambil bawa pancing?`, `Lihat! Kelihatannya dia lagi asyik memancing di sungai timur.`],
    (a, b) => [`Tumben kamu jauh-jauh main ke sini, ${b.name}!`, `Sekali-kali mampir lihat suasana zona lain dong, ${a.name}!`],
    (a, b) => [`Aroma masakan dari perkemahan barat tercium sampai sini ya, ${b.name}.`, `Pasti ulah Senshi tuh! Jadi ikutan lapar deh, ${a.name}.`],
    (a, b) => [`${b.name}, kalau sore nanti kita kumpul di alun-alun yuk?`, `Boleh banget, ${a.name}! Makin ramai makin seru!`],
    (a, b) => [`Hati-hati jalannya agak berbatu di sebelah sana, ${b.name}.`, `Siap, makasih sudah mengingatkan, ${a.name}!`],
    (a, b) => [`${b.name}, sungai di sebelah timur airnya jernih banget hari ini.`, `Iya kan! Tadi aku lihat banyak ikan berenang di bawah jembatan.`],
    (a, b) => [`Senang lihat semua ras akur di hutan ini ya, ${b.name}.`, `Betul, ${a.name}! Dari Elf sampai Naga semuanya ramah.`],
    (a, b) => [`Kamu mau jalan ke mana habis ini, ${b.name}?`, `Mungkin mutar sebentar lalu pulang ke kawasanku, ${a.name}.`],
    (a, b) => [`Halo ${b.name}! Kelihatannya kamu lagi semangat banget hari ini.`, `Haha iya dong, ${a.name}! Rugi kalau cuma diam di satu tempat!`],
  ];

  let lastDynamicIdx = -1;

  function triggerNpcConversation(npcA, npcB, giveFish = false) {
    faceTarget(npcA, npcB.x, npcB.y);
    faceTarget(npcB, npcA.x, npcA.y);

    npcA.state = 'idle';
    npcA.stateTimer = 4.2;
    npcA.talkAnimTimer = 2.2;

    npcB.state = 'idle';
    npcB.stateTimer = 4.6;

    const sorted = [npcA.id, npcB.id].sort();
    const key = `${sorted[0]}|${sorted[1]}`;
    let lineA = '';
    let lineB = '';

    if (giveFish) {
      const reaction = getFishGiftReaction(npcB);
      lineA = `Nyaa~ ini ikan segar untukmu, ${npcB.name}!`;
      lineB = reaction.reply;
      npcA.holdingFishTimer = 3.2;
      npcB.holdingFishTimer = 3.2;
      npcA.reactType = 'hop';
      npcA.reactTimer = 1.4;
    } else if (PAIR_CONVOS[key]) {
      const list = PAIR_CONVOS[key];
      const pick = list[Math.floor(Math.random() * list.length)];
      if (npcA.id === sorted[0]) {
        lineA = pick[0];
        lineB = pick[1];
      } else {
        lineA = pick[1];
        lineB = pick[0];
      }
    } else {
      let idx = Math.floor(Math.random() * DYNAMIC_CONVOS.length);
      if (idx === lastDynamicIdx) idx = (idx + 1) % DYNAMIC_CONVOS.length;
      lastDynamicIdx = idx;
      const [first, second] = DYNAMIC_CONVOS[idx](npcA, npcB);
      lineA = first;
      lineB = second;
    }

    // 2-turn natural conversation: A speaks first, B replies 1.7s later!
    showBubble(npcA, lineA, 3.2);
    npcB.pendingReplyText = lineB;
    npcB.pendingReplyTimer = 1.7;

    npcA.socialCooldown = 14 + Math.random() * 10;
    npcB.socialCooldown = 14 + Math.random() * 10;
  }

  function commandNpcToNpc(npc, targetId, fast = false, bubble = '') {
    npc.roamMode = 'gotoNpc';
    npc.targetNpcId = targetId;
    const t = npcs.find((o) => o.id === targetId);
    if (t) {
      npc.targetX = t.x;
      npc.targetY = t.y;
    }
    npc.roamTimer = 28;
    npc.speedBoostTimer = fast ? 16 : 4;
    npc.followTimer = 0;
    const d = pickWalkDirection(npc);
    npc.dir = d.dir;
    npc.vx = d.vx;
    npc.vy = d.vy;
    npc.state = 'walk';
    npc.stateTimer = 1.6;
    if (bubble) showBubble(npc, bubble, 3.8);
  }

  function commandNpcToSpot(npc, x, y, fast = false, bubble = '') {
    const spot = nearestWalkable(x, y);
    npc.roamMode = 'explore';
    npc.targetNpcId = null;
    npc.targetX = spot.x;
    npc.targetY = spot.y;
    npc.roamTimer = 26;
    npc.speedBoostTimer = fast ? 14 : 4;
    npc.followTimer = 0;
    const d = pickWalkDirection(npc);
    npc.dir = d.dir;
    npc.vx = d.vx;
    npc.vy = d.vy;
    npc.state = 'walk';
    npc.stateTimer = 1.6;
    if (bubble) showBubble(npc, bubble, 3.8);
  }

  function commandNpcFollowPlayer(npc, duration = 30, bubble = '') {
    npc.roamMode = 'followPlayer';
    npc.targetNpcId = null;
    npc.followTimer = duration;
    npc.roamTimer = duration;
    npc.speedBoostTimer = 0;
    npc.state = 'idle';
    npc.stateTimer = 0.1;
    if (bubble) showBubble(npc, bubble, 3.8);
  }

  function pickWalkDirection(npc) {
    const dirs = [
      { dir: 'up', vx: 0, vy: -1 },
      { dir: 'down', vx: 0, vy: 1 },
      { dir: 'left', vx: -1, vy: 0 },
      { dir: 'right', vx: 1, vy: 0 },
    ];

    // Decide effective steering target (bridge-aware if crossing the river!)
    let tx = npc.targetX;
    let ty = npc.targetY;
    const riverX = 25.5 * T;
    const crossingRiver = (npc.x < riverX - T && tx > riverX + T) || (npc.x > riverX + T && tx < riverX - T);
    if (crossingRiver && Math.abs(npc.y - 12.8 * T) > 1.3 * T) {
      // Steer toward the main wooden bridge first so NPCs cross the river cleanly!
      tx = npc.x < riverX ? 23.5 * T : 27.5 * T;
      ty = 12.8 * T;
    }

    const dx = tx - npc.x;
    const dy = ty - npc.y;
    const dist = Math.hypot(dx, dy);

    // If exploring, chasing an NPC, following player, or returning home, steer toward target!
    if ((npc.roamMode === 'explore' || npc.roamMode === 'return' || npc.roamMode === 'gotoNpc' || npc.roamMode === 'followPlayer') && dist > T * 1.1) {
      const preferred = [];
      if (Math.abs(dx) > Math.abs(dy)) {
        preferred.push(dx > 0 ? dirs[3] : dirs[2]);
        preferred.push(dy > 0 ? dirs[1] : dirs[0]);
      } else {
        preferred.push(dy > 0 ? dirs[1] : dirs[0]);
        preferred.push(dx > 0 ? dirs[3] : dirs[2]);
      }
      // Pick first unblocked preferred direction (langkah pertama
      // 3px dan probe 14px sama-sama harus bebas, agar NPC di batas
      // lingkaran collision prop tidak mengulang arah yang macet)
      for (const d of preferred) {
        if (!WorldMap.isBlocked(npc.x + d.vx * 3, npc.y + d.vy * 3, 12) &&
            !WorldMap.isBlocked(npc.x + d.vx * 14, npc.y + d.vy * 14, 12)) {
          return d;
        }
      }
    }

    // Local stroll or obstacle detour: pick a random unblocked direction
    const open = dirs.filter((d) =>
      !WorldMap.isBlocked(npc.x + d.vx * 3, npc.y + d.vy * 3, 12) &&
      !WorldMap.isBlocked(npc.x + d.vx * 14, npc.y + d.vy * 14, 12));
    if (open.length > 0) return open[Math.floor(Math.random() * open.length)];
    // Semua arah terblokir (mis. tepi air): diam di tempat, jangan
    // memilih arah acak yang menabrak air/rintangan.
    return { dir: npc.dir, vx: 0, vy: 0 };
  }

  function update(dt, player, activeDialogueNpc) {
    for (const npc of npcs) {
      if (npc.bubbleTimer > 0) {
        npc.bubbleTimer -= dt;
        if (npc.bubbleTimer <= 0) npc.bubbleText = '';
      }
      if (npc.emoteTimer > 0) {
        npc.emoteTimer -= dt;
        if (npc.emoteTimer <= 0) npc.emote = '';
      }
      if (npc.talkAnimTimer > 0) {
        npc.talkAnimTimer -= dt;
      }
      if (npc.reactTimer > 0) {
        npc.reactTimer -= dt;
        if (npc.reactTimer <= 0) npc.reactType = 'none';
      }
      if (npc.holdingFishTimer > 0) {
        npc.holdingFishTimer -= dt;
      }
      if (npc.fishingAskCooldown > 0) {
        npc.fishingAskCooldown -= dt;
      }

      // Delayed 2nd-turn reply in NPC-to-NPC conversation
      if (npc.pendingReplyTimer > 0) {
        npc.pendingReplyTimer -= dt;
        if (npc.pendingReplyTimer <= 0 && npc.pendingReplyText) {
          showBubble(npc, npc.pendingReplyText, 3.4);
          npc.talkAnimTimer = 2.4;
          npc.pendingReplyText = '';
        }
      }

      if (npc.speedBoostTimer > 0) npc.speedBoostTimer -= dt;

      const workStation = {
        senshi: ['cooking', 'stove', 82],
        eisen: ['forge', 'forgeStation', 82],
        tohru: ['training', 'dragonArena', 92],
      }[npc.id];
      if (workStation) {
        const [workName, propType, propRange] = workStation;
        if (npc.activity === workName) {
          // Bekerja beberapa saat, lalu istirahat jalan-jalan.
          npc.activityTimer -= dt;
          if (npc.activityTimer <= 0) {
            npc.activity = 'none';
            npc.activityCooldown = 14 + Math.random() * 10;
            npc.roamMode = 'local';
            npc.roamTimer = Math.max(npc.roamTimer, 16);
            const spot = nearestWalkable(
              npc.homeX + (Math.random() - 0.5) * npc.wanderRadius,
              npc.homeY + (Math.random() - 0.5) * npc.wanderRadius
            );
            npc.targetX = spot.x;
            npc.targetY = spot.y;
            npc.state = 'idle';
            npc.stateTimer = 0.1;
          }
        } else {
          npc.activityCooldown -= dt;
          if (npc.activityCooldown <= 0) {
            if (WorldMap.findNearbyProp(npc.x, npc.y, propType, propRange)) {
              npc.activity = workName;
              npc.activityTimer = 8 + Math.random() * 6;
            } else if (npc.roamMode === 'local') {
              // Sudah cukup jalan-jalan: kembali ke area kerja.
              npc.roamMode = 'return';
              npc.targetX = npc.homeX;
              npc.targetY = npc.homeY;
              npc.roamTimer = 20;
              npc.activityCooldown = 6;
            } else {
              npc.activityCooldown = 6;
            }
          }
        }
      } else if (npc.race === 'catfolk') {
        if (npc.activity === 'fishing') {
          npc.activityTimer -= dt;
          if (npc.activityTimer <= 0) startFishDelivery(npc);
        } else if (!npc.fishGiftTargetId && npc.fishGiftQueue.length === 0) {
          npc.activityCooldown -= dt;
          if (npc.activityCooldown <= 0 && WorldMap.findNearbyWater(npc.x, npc.y)) {
            npc.activity = 'fishing';
            npc.activityTimer = 12 + Math.random() * 10;
            showBubble(npc, 'Mancing sebentar nyaa~', 3.2);
          }
        }
      }

      // Dynamic target updates for gotoNpc & followPlayer modes!
      if (npc.roamMode === 'gotoNpc' && npc.targetNpcId) {
        const targetNpc = npcs.find((o) => o.id === npc.targetNpcId);
        if (targetNpc) {
          npc.targetX = targetNpc.x;
          npc.targetY = targetNpc.y;
          if (Math.hypot(npc.x - targetNpc.x, npc.y - targetNpc.y) < 78) {
            const giveFish = npc.race === 'catfolk' && npc.fishGiftTargetId === targetNpc.id;
            triggerNpcConversation(npc, targetNpc, giveFish);

            if (giveFish && npc.fishGiftQueue.length > 0) {
              npc.fishGiftTargetId = npc.fishGiftQueue.shift();
              npc.targetNpcId = npc.fishGiftTargetId;
              const nextTarget = npcs.find((other) => other.id === npc.fishGiftTargetId);
              if (nextTarget) {
                npc.targetX = nextTarget.x;
                npc.targetY = nextTarget.y;
                npc.speedBoostTimer = 4;
              }
            } else {
              npc.roamMode = 'local';
              npc.targetNpcId = null;
              npc.fishGiftTargetId = null;
              npc.speedBoostTimer = 0;
              npc.roamTimer = 10;
            }
          }
        }
      } else if (npc.roamMode === 'followPlayer') {
        npc.followTimer -= dt;
        npc.targetX = player.x;
        npc.targetY = player.y;
        const dp = Math.hypot(npc.x - player.x, npc.y - player.y);
        if (npc.followTimer <= 0) {
          npc.roamMode = 'return';
          npc.targetX = npc.homeX;
          npc.targetY = npc.homeY;
          npc.roamTimer = 18;
          showBubble(npc, 'Seru jalan bareng! Aku pulang dulu ya~', 3.4);
        } else if (dp < 66) {
          // Stay politely close behind player without bumping
          npc.state = 'idle';
          npc.animFrame = 0;
          npc.stateTimer = 0.35;
          faceTarget(npc, player.x, player.y);
        }
      }

      // Roaming lifecycle: local stroll -> explore anywhere in forest -> return home!
      npc.roamTimer -= dt;
      if (npc.roamTimer <= 0 && npc.roamMode !== 'followPlayer') {
        if (npc.roamMode === 'local') {
          // Go explore another zone in the forest!
          const dest = FOREST_DESTINATIONS[Math.floor(Math.random() * FOREST_DESTINATIONS.length)];
          npc.roamMode = 'explore';
          const spot = nearestWalkable(
            dest.x + (Math.random() - 0.5) * 90,
            dest.y + (Math.random() - 0.5) * 90
          );
          npc.targetX = spot.x;
          npc.targetY = spot.y;
          npc.roamTimer = 18 + Math.random() * 16;
        } else if (npc.roamMode === 'explore') {
          // After exploring, head back home to their zone!
          npc.roamMode = 'return';
          npc.targetX = npc.homeX;
          npc.targetY = npc.homeY;
          npc.roamTimer = 18 + Math.random() * 12;
        } else {
          // Arrived or done returning -> stroll locally around home
          npc.roamMode = 'local';
          npc.targetX = npc.homeX;
          npc.targetY = npc.homeY;
          npc.roamTimer = 10 + Math.random() * 12;
        }
      }
      if (npc.roamMode === 'return' && Math.hypot(npc.x - npc.homeX, npc.y - npc.homeY) < T * 1.8) {
        npc.roamMode = 'local';
        npc.roamTimer = 10 + Math.random() * 12;
      }

      // Natural idle eye blinking
      npc.blinkTimer -= dt;
      if (npc.blinkTimer <= 0) {
        if (npc.isBlinking) {
          npc.isBlinking = false;
          npc.blinkTimer = 2.4 + Math.random() * 3.2;
        } else {
          npc.isBlinking = true;
          npc.blinkTimer = 0.14;
        }
      }

      if (activeDialogueNpc && activeDialogueNpc.id === npc.id) {
        npc.state = 'talking';
        npc.animFrame = 0;
        faceTarget(npc, player.x, player.y);
        continue;
      } else if (npc.state === 'talking') {
        npc.state = 'idle';
        npc.stateTimer = 1.2;
      }

      // Proactive NPC curiosity about fishing when player walks near (NO E/Space needed!)
      if (!activeDialogueNpc && npc.fishingAskCooldown <= 0 && !npc.bubbleText && player.hasFishedRecently) {
        const distP = Math.hypot(npc.x - player.x, npc.y - player.y);
        if (distP < 135) {
          faceTarget(npc, player.x, player.y);
          npc.state = 'idle';
          npc.stateTimer = 2.6;
          npc.talkAnimTimer = 2.4;
          const lines = FISHING_PROACTIVE_LINES[npc.id] || ['Wah, habis memancing ya?'];
          showBubble(npc, lines[Math.floor(Math.random() * lines.length)], 3.8);
          npc.fishingAskCooldown = 18 + Math.random() * 10;
        }
      }

      npc.ambientCooldown -= dt;
      if (npc.ambientCooldown <= 0) {
        if (!npc.bubbleText && Math.random() < 0.75) {
          const line = npc.ambientLines[Math.floor(Math.random() * npc.ambientLines.length)];
          showBubble(npc, line, 4.2);
        }
        npc.ambientCooldown = 6 + Math.random() * 8;
      }

      // Rich unique NPC-to-NPC conversation when passing nearby!
      npc.socialCooldown -= dt;
      if (npc.socialCooldown <= 0 && !npc.bubbleText && !npc.pendingReplyText) {
        for (const other of npcs) {
          if (other.id === npc.id || other.state === 'talking' || other.bubbleText || other.pendingReplyText) continue;
          const d = Math.hypot(npc.x - other.x, npc.y - other.y);
          if (d < 84) {
            triggerNpcConversation(npc, other);
            break;
          }
        }
      }

      // Pemulihan nyangkut: bila 3 detik hampir tidak berpindah padahal
      // tidak sedang bekerja/berbicara, pilih tujuan & arah baru.
      npc.stuckTimer += dt;
      if (npc.stuckTimer >= 3) {
        const moved = Math.hypot(npc.x - npc.lastCheckX, npc.y - npc.lastCheckY);
        npc.stuckTimer = 0;
        npc.lastCheckX = npc.x;
        npc.lastCheckY = npc.y;
        const freeToMove = npc.activity === 'none' && npc.state !== 'talking' &&
          npc.roamMode !== 'followPlayer' && npc.roamMode !== 'gotoNpc';
        if (freeToMove && moved < 6) {
          const spot = nearestWalkable(
            npc.homeX + (Math.random() - 0.5) * npc.wanderRadius,
            npc.homeY + (Math.random() - 0.5) * npc.wanderRadius
          );
          npc.targetX = spot.x;
          npc.targetY = spot.y;
          if (npc.roamMode === 'local') npc.roamMode = 'explore';
          npc.roamTimer = Math.max(npc.roamTimer, 12);
          const choice = pickWalkDirection(npc);
          npc.dir = choice.dir;
          npc.vx = choice.vx;
          npc.vy = choice.vy;
          npc.state = 'walk';
          npc.stateTimer = 1.2;
        }
      }

      // Autonomous 4-direction walking
      npc.stateTimer -= dt;
      if (npc.activity !== 'none') {
        npc.state = 'idle';
        npc.animFrame = 0;
      } else if (npc.state === 'idle') {
        npc.animFrame = 0;
        if (npc.stateTimer <= 0) {
          const choice = pickWalkDirection(npc);
          npc.dir = choice.dir;
          npc.vx = choice.vx;
          npc.vy = choice.vy;
          npc.state = 'walk';
          npc.stateTimer = 1.2 + Math.random() * 2.4;
        }
      } else if (npc.state === 'walk') {
        const mult = npc.speedBoostTimer > 0 ? 1.85 : (npc.roamMode === 'followPlayer' ? 1.7 : 1.0);
        const nextX = npc.x + npc.vx * npc.speed * mult * dt;
        const nextY = npc.y + npc.vy * npc.speed * mult * dt;

        const isDirected = npc.roamMode === 'gotoNpc' || npc.roamMode === 'followPlayer' || npc.roamMode === 'explore' || npc.roamMode === 'return';
        const hitMap = WorldMap.isBlocked(nextX, nextY, 12);
        const currDistP = Math.hypot(npc.x - player.x, npc.y - player.y);
        const nextDistP = Math.hypot(nextX - player.x, nextY - player.y);
        // Only block against player if walking CLOSER into player (never freeze when walking away!)
        const hitPlayer = nextDistP < 26 && nextDistP < currDistP;
        const hitOtherNpc = !isDirected && npcs.some(
          (o) => o.id !== npc.id && Math.hypot(nextX - o.x, nextY - o.y) < 28
        );

        if (hitMap || hitPlayer || hitOtherNpc) {
          if (isDirected) {
            // Immediately steer around obstacle instead of stopping!
            const alt = pickWalkDirection(npc);
            npc.dir = alt.dir;
            npc.vx = alt.vx;
            npc.vy = alt.vy;
            npc.stateTimer = 0.9;
          } else {
            npc.state = 'idle';
            npc.stateTimer = 0.5 + Math.random() * 1.0;
            npc.animFrame = 0;
          }
        } else {
          npc.x = nextX;
          npc.y = nextY;
          npc.animTimer += dt;
          if (npc.animTimer >= 0.14) {
            npc.animTimer = 0;
            npc.walkStep = ((npc.walkStep || 0) + 1) % 4;
            npc.animFrame = npc.walkStep === 1 ? 1 : npc.walkStep === 3 ? 2 : 0;
          }
          if (npc.stateTimer <= 0) {
            if (isDirected && Math.hypot(npc.x - npc.targetX, npc.y - npc.targetY) > T * 1.2) {
              // Keep re-evaluating steering toward target without pausing!
              const nextD = pickWalkDirection(npc);
              npc.dir = nextD.dir;
              npc.vx = nextD.vx;
              npc.vy = nextD.vy;
              npc.stateTimer = 1.0;
            } else {
              npc.state = 'idle';
              npc.stateTimer = 0.8 + Math.random() * 2.0;
              npc.animFrame = 0;
            }
          }
        }
      }
    }
  }

  return {
    npcs,
    RACE_LABELS,
    RACE_COLORS,
    update,
    showBubble,
    showEmote,
    faceTarget,
    getFishGiftReaction,
    commandNpcToNpc,
    commandNpcToSpot,
    commandNpcFollowPlayer,
  };
})();
