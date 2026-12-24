// ============================================================================
// Branching Dialogue Trees & Real-World Actions for All 10 Anime NPCs
// ============================================================================

const DialogueTrees = (() => {
  const T = WorldMap.TILE_SIZE;
  const CAMPFIRE_SPOT = { x: 18.0 * T, y: 14.6 * T };
  const RIVER_SPOT = { x: 28.5 * T, y: 12.8 * T };

  // Each choice can have:
  //   label, reply, mood, close, nextChoices: [...], action: { type, ... }
  // Action types:
  //   { type: 'walkToNpc', targetId, fast?: boolean, bubble?: string }
  //   { type: 'walkToSpot', x, y, fast?: boolean, bubble?: string }
  //   { type: 'followPlayer', duration?: number, bubble?: string }
  //   { type: 'setNight', bubble?: string }
  const TREES = {
    fern: [
      {
        label: 'Frieren ada di Hutan Suci sebelah utara!',
        reply: 'Haah... sudah kuduga. Pasti dia lupa waktu lagi sambil membaca buku sihir aneh. Harus kujemput atau tidak ya...',
        mood: 'flustered',
        nextChoices: [
          {
            label: 'Sebaiknya langsung jemput Frieren sekarang!',
            reply: 'Benar juga! Kalau dibiarkan nanti sampai malam dia tidak pulang. Terima kasih, aku jalan ke tempat Frieren-sama sekarang!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'frieren', bubble: 'Frieren-sama, ayo pulang!' },
          },
          {
            label: 'Eh, tadi kulihat dia bawa peti harta aneh lho...',
            reply: 'APA?! PETI ANEH?! PASTI MIMIC!! Maaf aku harus lari ke tempat Frieren-sama SEKARANG JUGA!!',
            mood: 'flustered',
            close: true,
            action: { type: 'walkToNpc', targetId: 'frieren', fast: true, bubble: 'FRIEREN-SAMA JANGAN DIBUKA!!' },
          },
          {
            label: 'Biarkan saja dulu, kamu istirahat saja di api unggun',
            reply: 'Hmm... sekali-kali membiarkannya santai tidak apa-apa ya. Kalau begitu aku mau menghangatkan diri di api unggun tengah dulu.',
            mood: 'blush',
            close: true,
            action: { type: 'walkToSpot', x: CAMPFIRE_SPOT.x, y: CAMPFIRE_SPOT.y, bubble: 'Istirahat sebentar di api unggun~' },
          },
        ],
      },
      {
        label: 'Kamu terlihat sangat hebat memakai tongkat sihir itu!',
        reply: 'T-terima kasih... aku hanya berlatih setiap hari agar bisa menjaga Frieren-sama dengan baik.',
        mood: 'blush',
        nextChoices: [
          {
            label: 'Mau jalan-jalan keliling hutan bersamaku sebentar?',
            reply: 'Eh? Baiklah, kebetulan aku sedang senggang. Aku ikut di belakangmu ya!',
            mood: 'happy',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Baik, aku ikut jalan bersamamu!' },
          },
          {
            label: 'Frieren pasti bangga punya murid sepertimu',
            reply: 'Hehe... semoga saja begitu. Terima kasih sudah menyemangatiku!',
            mood: 'happy',
            close: true,
          },
        ],
      },
      {
        label: 'Semangat mengurus Frieren ya, Fern!',
        reply: 'Iya, terima kasih. Hati-hati di jalan.',
        mood: 'calm',
        close: true,
      },
    ],

    frieren: [
      {
        label: 'Himmel ada di alun-alun tengah lho!',
        reply: '...Begitu ya. Himmel selalu suka berdiri di tengah alun-alun sambil berpose keren.',
        mood: 'blush',
        nextChoices: [
          {
            label: 'Ayo samperin Himmel sekarang!',
            reply: 'Hmm... boleh juga. Lagipula sudah lama aku tidak mengobrol santai dengannya. Aku jalan ke tempat Himmel ya.',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'himmel', bubble: 'Himmel, aku datang.' },
          },
          {
            label: 'Fern juga sedang mencarimu dari tadi!',
            reply: 'Gawat... kalau Fern sudah mulai cemberut, aku bisa diceramahi sejam. Lebih baik aku menghampirinya duluan.',
            mood: 'flustered',
            close: true,
            action: { type: 'walkToNpc', targetId: 'fern', bubble: 'Fern, aku di sini kok...' },
          },
          {
            label: 'Nanti saja, kamu santai dulu di sini',
            reply: 'Benar juga. 10 menit atau 10 tahun sama saja kan. Aku lanjut jalan santai dulu.',
            mood: 'calm',
            close: true,
          },
        ],
      },
      {
        label: 'Kamu sedang mencari sihir apa di hutan ini?',
        reply: 'Kudengar ada sihir kuno untuk membuat teh selalu hangat dan sihir menangkap ikan besar tanpa umpan.',
        mood: 'happy',
        nextChoices: [
          {
            label: 'Sihir memancing?! Ayo coba lihat ke sungai timur!',
            reply: 'Ide bagus. Aku penasaran bagaimana bentuk sungai di timur. Aku jalan ke sana ya.',
            mood: 'happy',
            close: true,
            action: { type: 'walkToSpot', x: RIVER_SPOT.x, y: RIVER_SPOT.y, bubble: 'Mari cek sungai timur...' },
          },
          {
            label: 'Ikut aku jalan-jalan cari grimoire yuk!',
            reply: 'Ooh, mencari grimoire? Aku ikut di belakangmu. Kalau ada peti, biar aku yang buka ya.',
            mood: 'excited',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Ayo cari grimoire!' },
          },
        ],
      },
      {
        label: 'Aku lanjut jalan-jalan dulu ya, Frieren',
        reply: 'Baiklah. Sampai ketemu lagi di jalan setapak.',
        mood: 'calm',
        close: true,
      },
    ],

    marcille: [
      {
        label: 'Senshi sedang menyiapkan sup jamur di perkemahan barat!',
        reply: 'APA?! JAMUR LAGI?! Jangan-jangan jamur merah berbintik yang aneh itu!!',
        mood: 'flustered',
        nextChoices: [
          {
            label: 'Cepat hentikan Senshi sebelum supnya matang!',
            reply: 'TIDAK BISA DIBIARKAN!! Aku harus lari ke tempat Senshi sekarang juga!!',
            mood: 'flustered',
            close: true,
            action: { type: 'walkToNpc', targetId: 'senshi', fast: true, bubble: 'SENSHI!! JANGAN MASAK JAMUR ITU!!' },
          },
          {
            label: 'Tenang, tadi kulihat dia pakai ikan sungai segar kok!',
            reply: 'Eh, ikan sungai biasa?! Kalau begitu... boleh deh aku mampir mencicipi sedikit!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'senshi', bubble: 'Senshi! Aku mau cicip sup ikannya!' },
          },
          {
            label: 'Biarin saja, mending jalan bareng aku!',
            reply: 'Setuju! Lebih aman jalan santai sama kamu daripada disuruh makan monster!',
            mood: 'excited',
            close: true,
            action: { type: 'followPlayer', duration: 26, bubble: 'Ayo jalan-jalan santai!' },
          },
        ],
      },
      {
        label: 'Bagaimana pendapatmu tentang Frieren?',
        reply: 'Dia senior Elf yang luar biasa! Aku ingin sekali belajar sihir kuno darinya!',
        mood: 'excited',
        nextChoices: [
          {
            label: 'Langsung saja temui Frieren dan ajak ngobrol!',
            reply: 'Bener juga ya! Mumpung dia lagi di hutan ini, aku mau samperin Frieren sekarang!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'frieren', bubble: 'Frieren-san! Ajari aku sihir!' },
          },
          {
            label: 'Hati-hati, dia suka bangun siang lho',
            reply: 'Haha, tidak apa-apa! Aku juga kadang begadang baca buku sihir kok!',
            mood: 'happy',
            close: true,
          },
        ],
      },
      {
        label: 'Sampai jumpa, Marcille!',
        reply: 'Dadah! Hati-hati di hutan ya!',
        mood: 'happy',
        close: true,
      },
    ],

    senshi: [
      {
        label: 'Kamu sedang masak apa hari ini, Senshi?',
        reply: 'Sup jamur hutan segar dengan rempah liar! Tapi aku dengar ada naga di selatan yang juga jago masak...',
        mood: 'proud',
        nextChoices: [
          {
            label: 'Ayo tantang Tohru adu masak di selatan!',
            reply: 'BWAHAHA! Ide brilian! Aku harus melihat teknik memasak api naga miliknya! Aku berangkat ke tempat Tohru!',
            mood: 'excited',
            close: true,
            action: { type: 'walkToNpc', targetId: 'tohru', bubble: 'Tohru! Ayo adu masak!' },
          },
          {
            label: 'Ayo masak bareng di api unggun tengah saja!',
            reply: 'Setuju! Api unggun alun-alun lebih besar, semua ras bisa ikut makan hangat-hangat!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToSpot', x: CAMPFIRE_SPOT.x, y: CAMPFIRE_SPOT.y, bubble: 'Saatnya masak di alun-alun!' },
          },
          {
            label: 'Izutsumi di sungai timur lagi lapar tuh!',
            reply: 'Hoo! Anak kucing itu pasti belum makan sayur hari ini! Aku bawakan bekal ke tempat Izutsumi!',
            mood: 'proud',
            close: true,
            action: { type: 'walkToNpc', targetId: 'izutsumi', bubble: 'Izutsumi! Makan dulu!' },
          },
        ],
      },
      {
        label: 'Mau ikut aku jalan mencari bahan masakan?',
        reply: 'Tentu saja! Seorang koki sejati selalu siap berburu bahan segar!',
        mood: 'excited',
        close: true,
        action: { type: 'followPlayer', duration: 28, bubble: 'Ayo cari bahan segar!' },
      },
      {
        label: 'Sampai nanti, Senshi!',
        reply: 'Jangan sampai telat makan ya, anak muda!',
        mood: 'happy',
        close: true,
      },
    ],

    eisen: [
      {
        label: 'Bagaimana rasanya bertualang bersama Himmel & Frieren?',
        reply: 'Itu sepuluh tahun paling berharga dalam hidupku. Kadang aku masih rindu berkumpul bersama mereka.',
        mood: 'calm',
        nextChoices: [
          {
            label: 'Himmel ada di dekat sini, ayo sapa dia!',
            reply: 'Hmm, benar juga. Tidak ada salahnya minum teh bersama pahlawan lama. Aku jalan ke tempat Himmel.',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'himmel', bubble: 'Himmel, lama tak berbincang.' },
          },
          {
            label: 'Frieren juga sedang keliling hutan lho!',
            reply: 'Begitu ya. Semoga dia tidak tersesat. Aku akan mengecek keadaannya.',
            mood: 'calm',
            close: true,
            action: { type: 'walkToNpc', targetId: 'frieren', bubble: 'Frieren, bagaimana kabarmu?' },
          },
          {
            label: 'Ayo patroli hutan bersamaku, Tuan Eisen!',
            reply: 'Haha, dengan senang hati. Aku akan menjaga punggungmu, petualang muda.',
            mood: 'proud',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Aku ikut mengawalmu.' },
          },
        ],
      },
      {
        label: 'Hormatku, Tuan Eisen!',
        reply: 'Teruslah melangkah dengan gagah, anak muda.',
        mood: 'proud',
        close: true,
      },
    ],

    himmel: [
      {
        label: 'Ada rencana apa hari ini, Himmel?',
        reply: 'Aku sedang berkeliling memastikan semua ras merasa nyaman. Tapi sebenarnya aku ingin bertemu seseorang juga...',
        mood: 'happy',
        nextChoices: [
          {
            label: 'Mau ketemu Frieren kan? Ayo samperin dia!',
            reply: 'Haha, ketahuan ya! Baiklah, aku mau menyapa Frieren dan membawakannya bunga hutan!',
            mood: 'blush',
            close: true,
            action: { type: 'walkToNpc', targetId: 'frieren', bubble: 'Frieren, aku datang menyapa!' },
          },
          {
            label: 'Ayo berpetualang keliling hutan bersamaku!',
            reply: 'Dengan senang hati! Ayo kita ciptakan kenangan seru hari ini, sahabat!',
            mood: 'excited',
            close: true,
            action: { type: 'followPlayer', duration: 30, bubble: 'Ayo berpetualang bersama!' },
          },
          {
            label: 'Coba mampir ke sungai timur, pemandangannya bagus!',
            reply: 'Wah, rekomendasi yang bagus! Aku jalan ke jembatan timur sekarang!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToSpot', x: RIVER_SPOT.x, y: RIVER_SPOT.y, bubble: 'Menuju sungai timur!' },
          },
        ],
      },
      {
        label: 'Di mana lokasi zona tiap ras di hutan ini?',
        reply: 'Utara: Hutan Elf, Barat: Perkemahan Kurcaci, Timur: Sungai Catfolk, Selatan: Batu Naga. Tapi sekarang semua NPC bebas jalan ke mana saja!',
        mood: 'proud',
        close: true,
      },
      {
        label: 'Sampai jumpa, Himmel!',
        reply: 'Semoga harimu selalu cerah, sahabat!',
        mood: 'happy',
        close: true,
      },
    ],

    izutsumi: [
      {
        label: 'Lagi cari ikan atau mau tidur siang, Izutsumi?',
        reply: 'Hmph! Sebenarnya aku lapar, tapi aku malas disuruh makan sayur sama Senshi...',
        mood: 'proud',
        nextChoices: [
          {
            label: 'Ikut aku ke sungai, kita lihat ikan bareng!',
            reply: 'Hmph... kalau cuma lihat ikan dan tidak ada sayur, boleh deh aku ikut!',
            mood: 'happy',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Jangan jalan pelan-pelan ya!' },
          },
          {
            label: 'Felix tadi mencarimu mau main kejar-kejaran!',
            reply: 'Tch, kucing berisik itu lagi! ...Ya sudah, aku samperin dia biar cepat selesai!',
            mood: 'blush',
            close: true,
            action: { type: 'walkToNpc', targetId: 'felix', fast: true, bubble: 'Felix! Awas ya!' },
          },
          {
            label: 'Api unggun tengah hangat banget buat tidur siang lho',
            reply: 'Oh ya? Hangat? ...Oke, aku cek ke sana sekarang!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToSpot', x: CAMPFIRE_SPOT.x, y: CAMPFIRE_SPOT.y, bubble: 'Cari tempat hangat ah~' },
          },
        ],
      },
      {
        label: 'Syal merahmu keren banget, Izutsumi!',
        reply: 'H-hmph! Tentu saja keren! Jangan terlalu lama menatapnya!',
        mood: 'blush',
        close: true,
      },
    ],

    felix: [
      {
        label: 'Lagi santai di tepi sungai, Felix?',
        reply: 'Nyaa~! Iya! Tapi sebenarnya Felix lagi pengen main bareng teman-teman lain di hutan nih!',
        mood: 'excited',
        nextChoices: [
          {
            label: 'Ayo jalan bareng aku keliling hutan!',
            reply: 'Yey nyaa~! Felix ikut di belakangmu ya! Ayo kita sapa semua orang!',
            mood: 'excited',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Yey, jalan bareng nyaa~!' },
          },
          {
            label: 'Coba ajak Kanna main, dia pasti senang!',
            reply: 'Wah ide bagus nyaa~! Kanna-chan imut banget, Felix mau samperin dia sekarang!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'kanna', bubble: 'Kanna-chan! Ayo main nyaa~!' },
          },
          {
            label: 'Goda Izutsumi lagi sana, hehe',
            reply: 'Ehehe, siap nyaa~! Tunggu reaksi telinganya nanti!',
            mood: 'blush',
            close: true,
            action: { type: 'walkToNpc', targetId: 'izutsumi', fast: true, bubble: 'Izutsumi~! Felix datang!' },
          },
        ],
      },
      {
        label: 'Pita di telingamu lucu sekali!',
        reply: 'Ehehe, makasih nyaa~! Kamu manis banget sih!',
        mood: 'blush',
        close: true,
      },
    ],

    tohru: [
      {
        label: 'Lagi sibuk apa hari ini, Tohru?',
        reply: 'Aku baru selesai bersih-bersih batu rune! Sekarang bingung mau mengawasi Kanna atau adu masak sama Kurcaci itu...',
        mood: 'proud',
        nextChoices: [
          {
            label: 'Ayo tantang Senshi adu masak sekarang!',
            reply: 'Fufufu~ Tantangan diterima! Akan kubuktikan masakan Dragon Maid tak terkalahkan!',
            mood: 'excited',
            close: true,
            action: { type: 'walkToNpc', targetId: 'senshi', fast: true, bubble: 'Senshi! Ayo tanding masak!' },
          },
          {
            label: 'Tadi kulihat Kanna mau makan kupu-kupu lho!',
            reply: 'HAAH?! KANNA JANGAN MAKAN SERANGGA SEMBARANGAN!! Aku ke sana sekarang!!',
            mood: 'flustered',
            close: true,
            action: { type: 'walkToNpc', targetId: 'kanna', fast: true, bubble: 'Kanna!! Jangan dimakan!!' },
          },
          {
            label: 'Ikut aku keliling hutan cari bahan masakan yuk!',
            reply: 'Ooh, boleh! Siapa tahu ketemu bahan enak untuk Kobayashi-san! Aku ikut!',
            mood: 'happy',
            close: true,
            action: { type: 'followPlayer', duration: 28, bubble: 'Ayo cari bahan masakan!' },
          },
        ],
      },
      {
        label: 'Sampai jumpa, Tohru!',
        reply: 'Dadah! Jangan lupa mampir ke selatan lagi ya!',
        mood: 'happy',
        close: true,
      },
    ],

    kanna: [
      {
        label: 'Kanna mau ngapain hari ini?',
        reply: '...Aku ingin melihat kunang-kunang malam, atau jalan-jalan melihat ikan di sungai.',
        mood: 'calm',
        nextChoices: [
          {
            label: 'Ayo ubah ke Malam sekarang biar lihat kunang-kunang!',
            reply: 'Oooh!! Malam hari! Kunang-kunangnya keluar semua... aku suka sekali.',
            mood: 'excited',
            close: true,
            action: { type: 'setNight', bubble: 'Oooh... kunang-kunangnya bersinar...' },
          },
          {
            label: 'Ayo jalan-jalan ikut di belakangku!',
            reply: '*angguk pelan* ...Iya. Aku ikut kamu.',
            mood: 'blush',
            close: true,
            action: { type: 'followPlayer', duration: 30, bubble: 'Jalan-jalan...' },
          },
          {
            label: 'Mau mampir main sama Felix di sungai?',
            reply: 'Iya... telinga Felix lembut. Aku jalan ke tempat Felix.',
            mood: 'happy',
            close: true,
            action: { type: 'walkToNpc', targetId: 'felix', bubble: 'Felix... ayo main.' },
          },
        ],
      },
      {
        label: 'Main yang seru ya, Kanna!',
        reply: 'Iya... dadah~',
        mood: 'calm',
        close: true,
      },
    ],
  };

  function getDynamicGreeting(npc, mem) {
    const times = (mem.timesTalked[npc.id] || 0);
    if (times === 0) return npc.greeting;

    const pool = [];

    // React to player's recent activities!
    if (mem.lastTalkedNpc && mem.lastTalkedNpc.id !== npc.id) {
      pool.push(`Eh, ketemu lagi! Tadi kamu baru saja mengobrol dengan ${mem.lastTalkedNpc.name} ya? Seru tidak obrolannya?`);
      pool.push(`Halo lagi! Kulihat tadi kamu sempat menyapa ${mem.lastTalkedNpc.name}. Ada kabar menarik?`);
    }
    if (mem.totalFishCaught > 0) {
      pool.push(`Halo lagi, sang pemancing rimba! Sudah dapat ${mem.totalFishCaught} ikan dari sungai timur ya? Hebat sekali!`);
      pool.push(`Wah, ketemu lagi! Bagaimana hasil memancingmu di sungai timur hari ini?`);
    }
    if (mem.hasSatByFire) {
      pool.push(`Halo! Tadi aku lihat kamu duduk santai di dekat api unggun. Hangat banget ya suasananya!`);
    }
    if (npc.fishGiven > 0) {
      pool.push(`Halo sahabat! Ikan yang kamu kasih tadi masih teringat rasanya, terima kasih banyak ya!`);
    }
    if (mem.timeMode === 'night') {
      pool.push(`Selamat malam! Kunang-kunang di hutan malam ini bersinar terang sekali ya.`);
    } else if (mem.timeMode === 'dusk') {
      pool.push(`Sore yang indah! Cahaya jingga di antara pepohonan bikin hutan ini makin adem.`);
    }
    if (npc.roamMode === 'followPlayer') {
      pool.push(`Aku masih ikut di belakangmu nih! Mau jalan-jalan ke mana lagi kita?`);
    }

    // Extra fresh returning greetings
    pool.push(`Hai lagi! Senang berpapasan denganmu di ${mem.currentZone}. Mau ngobrol soal apa?`);
    pool.push(`Eh, kamu lagi! Aku juga baru saja berkeliling melihat suasana hutan.`);

    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getChoicesFor(npcId, mem = null, npc = null) {
    const base = [...(TREES[npcId] || [])];
    if (!mem || !npc) return base;

    const extras = [];

    // If NPC is currently following player, offer to let them stop following!
    if (npc.roamMode === 'followPlayer') {
      extras.push({
        label: 'Makasih sudah menemani, kamu boleh istirahat sekarang',
        reply: 'Oke! Seru banget jalan-jalan bareng kamu! Aku keliling santai lagi ya!',
        mood: 'happy',
        close: true,
        action: { type: 'stopFollow', bubble: 'Sampai jalan bareng lagi!' },
      });
    }

    // Situational choice if player just talked to another NPC
    if (mem.lastTalkedNpc && mem.lastTalkedNpc.id !== npc.id) {
      const other = mem.lastTalkedNpc;
      extras.push({
        label: `Tadi aku baru ngobrol dengan ${other.name} lho!`,
        reply: `Oh ya? ${other.name} memang selalu seru diajak bicara! Mungkin sebentar lagi aku mampir menyapa ${other.name} juga.`,
        mood: 'happy',
        nextChoices: [
          {
            label: `Ayo langsung saja temui ${other.name} sekarang!`,
            reply: `Boleh juga! Aku jalan ke tempat ${other.name} sekarang ya!`,
            mood: 'excited',
            close: true,
            action: { type: 'walkToNpc', targetId: other.id, bubble: `${other.name}, aku datang menyapa!` },
          },
          {
            label: 'Nanti saja, kita lanjut ngobrol di sini',
            reply: 'Siap! Santai saja, tidak perlu buru-buru.',
            mood: 'calm',
            close: true,
          },
        ],
      });
    }

    // Situational choice if player has sat by the campfire
    if (mem.hasSatByFire) {
      extras.push({
        label: 'Api unggun di alun-alun hangat banget buat santai!',
        reply: 'Setuju banget! Kadang paling enak memang duduk di tunggul kayu sambil mendengar suara api unggun.',
        mood: 'calm',
        nextChoices: [
          {
            label: 'Ayo kumpul di api unggun tengah sekarang!',
            reply: 'Gas! Aku jalan ke api unggun tengah dulu ya, sampai ketemu di sana!',
            mood: 'happy',
            close: true,
            action: { type: 'walkToSpot', x: CAMPFIRE_SPOT.x, y: CAMPFIRE_SPOT.y, bubble: 'Menuju api unggun tengah!' },
          },
          {
            label: 'Benar banget, bikin betah',
            reply: 'Hehe, jangan lupa istirahat di sana kalau lelah berjalan ya!',
            mood: 'happy',
            close: true,
          },
        ],
      });
    }

    // Situational choice if player has caught fish
    if (mem.totalFishCaught > 0) {
      extras.push({
        label: `Aku sudah berhasil memancing ${mem.totalFishCaught} ikan di sungai!`,
        reply: `Wah, ${mem.totalFishCaught} ikan?! Hebat banget! Sungai timur memang spot memancing terbaik di hutan ini.`,
        mood: 'excited',
        nextChoices: [
          {
            label: 'Mau ikut lihat aku memancing di sungai timur?',
            reply: 'Mau dong! Aku jalan ke tepi sungai timur sekarang, ayo menyusul!',
            mood: 'excited',
            close: true,
            action: { type: 'walkToSpot', x: RIVER_SPOT.x, y: RIVER_SPOT.y, bubble: 'Ayo ke sungai timur!' },
          },
          {
            label: 'Hehe, lumayan buat latihan sabar',
            reply: 'Betul sekali! Kapan-kapan ajari aku cara menarik pancingnya ya!',
            mood: 'happy',
            close: true,
          },
        ],
      });
    }

    return [...extras, ...base];
  }

  return { getChoicesFor, getDynamicGreeting, CAMPFIRE_SPOT };
})();
