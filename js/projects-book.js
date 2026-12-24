// ============================================================================
// Muhamad Rafli Arjuna Pratama — Interactive 3D Flip Project Book Controller
// ============================================================================

const ProjectBook = (() => {
  // Complete snapshot of all 24 repositories from github.com/Rafliarjunapratama
  const GITHUB_REPOS = [
    { name: 'yukianimecodex', url: 'https://github.com/Rafliarjunapratama/yukianimecodex', vis: 'Public', lang: 'TypeScript', cat: 'jsts', stars: 12, forks: 1, license: 'MIT', updated: '3 minggu lalu', note: 'VS Code Ext: Codex Switcher + 2D VTuber AI' },
    { name: 'aplikasikeuangan', url: 'https://github.com/Rafliarjunapratama/aplikasikeuangan', vis: 'Public', lang: 'Dart', cat: 'flutter', stars: 7, forks: 4, license: '', updated: 'Nov 2025', note: 'KeuanganKu: NFC Flazz & OCR Struk AI' },
    { name: 'otakudesu', url: 'https://github.com/Rafliarjunapratama/otakudesu', vis: 'Public', lang: 'JavaScript', cat: 'jsts', stars: 4, forks: 0, license: '', updated: 'Agu 2025', note: 'REST API Scraper Anime (Live Vercel)' },
    { name: 'merunime', url: 'https://github.com/Rafliarjunapratama/merunime', vis: 'Public', lang: 'JavaScript', cat: 'jsts', stars: 3, forks: 0, license: '', updated: 'Agu 2025', note: 'App Streaming Anime & Komik' },
    { name: 'hunter_judol', url: 'https://github.com/Rafliarjunapratama/hunter_judol', vis: 'Private', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: '2 minggu lalu', note: 'Hackathon 303: Investigasi Judi Online' },
    { name: 'otakudesuapiversionlaravel', url: 'https://github.com/Rafliarjunapratama/otakudesuapiversionlaravel', vis: 'Public', lang: 'Blade/PHP', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Feb 2026', note: 'Versi Full-Stack Laravel Otakudesu API' },
    { name: 'ArjunaEnginePixel', url: 'https://github.com/Rafliarjunapratama/ArjunaEnginePixel', vis: 'Public', lang: 'JavaScript', cat: 'jsts', stars: 0, forks: 0, license: '', updated: 'Apr 2026', note: 'Proyek Web Pixel Engine (Live Vercel)' },
    { name: 'bustayo', url: 'https://github.com/Rafliarjunapratama/bustayo', vis: 'Public', lang: 'HTML', cat: 'web', stars: 0, forks: 0, license: 'MIT', updated: 'Jan 2025', note: 'Tracking & Info Rute Bus Tayo Tangerang' },
    { name: 'robloxscript', url: 'https://github.com/Rafliarjunapratama/robloxscript', vis: 'Public', lang: 'Lua', cat: 'game', stars: 0, forks: 0, license: '', updated: 'Mar 2026', note: 'Koleksi Skrip Game Roblox (Lua)' },
    { name: 'pianotilespython', url: 'https://github.com/Rafliarjunapratama/pianotilespython', vis: 'Public', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Nov 2025', note: 'Game Ritme Piano Tiles dengan Python' },
    { name: 'griding_attack_ninja_pain', url: 'https://github.com/Rafliarjunapratama/griding_attack_ninja_pain', vis: 'Public', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Jan 2025', note: 'Game Aksi Python' },
    { name: 'restoran', url: 'https://github.com/Rafliarjunapratama/restoran', vis: 'Public', lang: 'Dart', cat: 'flutter', stars: 0, forks: 0, license: '', updated: 'Feb 2026', note: 'Aplikasi Restoran berbasis Flutter' },
    { name: 'antaryuk', url: 'https://github.com/Rafliarjunapratama/antaryuk', vis: 'Private', lang: 'Dart', cat: 'flutter', stars: 0, forks: 0, license: '', updated: 'Mei 2025', note: 'Aplikasi Pengantaran (Private)' },
    { name: 'Flutter_crud', url: 'https://github.com/Rafliarjunapratama/Flutter_crud', vis: 'Public', lang: 'Dart', cat: 'flutter', stars: 0, forks: 0, license: '', updated: 'Des 2024', note: 'Implementasi CRUD Mobile Flutter' },
    { name: 'Muhamadrafliarjunapratama.github.io', url: 'https://github.com/Rafliarjunapratama/Muhamadrafliarjunapratama.github.io', vis: 'Public', lang: 'HTML', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Nov 2026', note: 'Website Portofolio GitHub Pages' },
    { name: 'Portfolio-website-template', url: 'https://github.com/Rafliarjunapratama/Portfolio-website-template---Edit-your-portfolio-and-get-your-website-live', vis: 'Public', lang: 'CSS', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Jan 2025', note: 'Template Portofolio Web (Figma)' },
    { name: 'absensicengkareng1', url: 'https://github.com/Rafliarjunapratama/absensicengkareng1', vis: 'Public', lang: 'Web', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Apr 2026', note: 'Proyek Sistem Absensi Cengkareng' },
    { name: 'hargaml', url: 'https://github.com/Rafliarjunapratama/hargaml', vis: 'Public', lang: 'HTML', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Mar 2026', note: 'Web Cek Harga Mobile Legends' },
    { name: 'dosennomoran', url: 'https://github.com/Rafliarjunapratama/dosennomoran', vis: 'Private', lang: 'CSS', cat: 'web', stars: 0, forks: 0, license: '', updated: 'Jan 2026', note: 'Proyek Web Dosen (Private)' },
    { name: 'belajaracodex', url: 'https://github.com/Rafliarjunapratama/belajaracodex', vis: 'Public', lang: 'Docs', cat: 'jsts', stars: 0, forks: 0, license: '', updated: 'Mar 2026', note: 'Eksperimen & Catatan Belajar Codex' },
    { name: 'ipcaculator', url: 'https://github.com/Rafliarjunapratama/ipcaculator', vis: 'Public', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Okt 2023', note: 'Kalkulator Jaringan / IP Address v1' },
    { name: 'converter-desimal-hexsa-oktal-binary', url: 'https://github.com/Rafliarjunapratama/converter-desimal-hexsa-oktal-binary', vis: 'Public', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Jul 2023', note: 'Konverter Bilangan Desimal/Hex/Oktal/Biner' },
    { name: 'Caculator-C-', url: 'https://github.com/Rafliarjunapratama/Caculator-C-', vis: 'Public', lang: 'C', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Jul 2023', note: 'Aplikasi Kalkulator Bahasa C' },
    { name: 'caculator-array-', url: 'https://github.com/Rafliarjunapratama/caculator-array-', vis: 'Public', lang: 'Python', cat: 'python', stars: 0, forks: 0, license: '', updated: 'Apr 2023', note: 'Kalkulator Array Python (Tkinter GUI)' },
  ];

  const BOOK_PAGES = [
    {
      chapter: 'PROLOG • PROFIL',
      badge: 'FOUNDER KELAS TECHNO',
      accent: '#d97706',
      bannerBg: 'linear-gradient(135deg, #1b3628 0%, #2d593e 55%, #8c4d27 100%)',
      bannerImg: 'assets/portfolio/me.jpg',
      bannerIcon: '⚒️',
      bannerTag: 'Tangerang, Banten • 24 Repositori GitHub',
      title: 'Muhamad Rafli Arjuna Pratama',
      subtitle: 'Programmer & Robotics Engineer • Founder Kelas Techno',
      description:
        'Programmer dan Robotics Engineer yang menyukai tantangan unik dan proyek di luar kebiasaan. Telah membangun 24 repositori GitHub (21 Publik, 3 Privat) mulai dari Ekstensi VS Code AI VTuber, Aplikasi Flutter, API Web Scraping, Game Pixel, hingga Robotika Arduino & Keamanan Siber.',
      highlights: [
        'Kuliah Ilmu Komputer — Universitas Bina Sarana Informatika (2022–Sekarang)',
        '24 Repositori GitHub • 26★ Total Bintang (yukianimecodex 12★, KeuanganKu 7★)',
        'Founder Channel YouTube Teknologi "Kelas Techno" & Kontributor Security Patching',
      ],
      tags: ['Python 95%', 'TypeScript', 'Dart/Flutter', 'JS/Node.js', 'PHP/Laravel', 'Arduino'],
      links: [
        { label: 'Lihat Proyek Unggulan →', action: 'next' },
        { label: 'GitHub ↗', href: 'https://github.com/Rafliarjunapratama' },
      ],
    },
    {
      chapter: 'BAB I • AI & VS CODE EXTENSION',
      badge: '★ 12 • FLAGSHIP PROJECT',
      accent: '#ec4899',
      bannerBg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #be185d 100%)',
      bannerIcon: '🎭',
      bannerTag: 'yukianimecodex • TypeScript • MIT License',
      title: 'YukiAnimeCodex — VTuber AI Coding Companion',
      subtitle: 'Ekstensi VS Code: Codex Account Switcher + Live 2D VTuber',
      description:
        'Proyek dengan bintang terbanyak di GitHub (12★, 1 fork). Ekstensi VS Code yang menggabungkan pengelola multi-akun OpenAI Codex CLI dan dashboard kuota harian/mingguan dengan karakter 2D VTuber Yuki Suou sebagai teman ngoding interaktif.',
      highlights: [
        'Multi-account Codex Switcher & pantauan kuota live langsung di VS Code',
        'Rig 2D VTuber reaktif (lip-sync, eye tracking, tema latar) & suara Neural TTS ID/JP',
        'Dibekali 39 Agent Skills (Core, UI/UX, Animation, Backend API, Cyber Security)',
      ],
      tags: ['TypeScript 91.5%', 'VS Code API', 'Codex CLI', 'Edge TTS', 'AI Agent'],
      links: [
        { label: 'Lihat di GitHub ↗', href: 'https://github.com/Rafliarjunapratama/yukianimecodex' },
        { label: 'Proyek Berikutnya →', action: 'next' },
      ],
    },
    {
      chapter: 'BAB II • FLUTTER & MOBILE APP',
      badge: '★ 7 • 4 FORKS',
      accent: '#0d9488',
      bannerBg: 'linear-gradient(135deg, #042f2e 0%, #0f766e 60%, #2dd4bf 100%)',
      bannerIcon: '💳',
      bannerTag: 'aplikasikeuangan • Flutter 3+ & Dart 3+',
      title: 'KeuanganKu — NFC & OCR Finance App',
      subtitle: 'Aplikasi Manajemen Keuangan Pribadi Lintas Platform',
      description:
        'Aplikasi mobile Flutter dengan bintang tertinggi kedua di GitHub (7★, 4 forks). Memudahkan pencatatan keuangan harian lengkap dengan pemindaian saldo kartu NFC Flazz BCA dan OCR struk belanja berbasis AI.',
      highlights: [
        'Tap-to-scan saldo kartu e-money NFC Flazz BCA & deteksi otomatis',
        'Pemindai struk OCR (Google ML Kit) untuk baca merchant, tanggal & total otomatis',
        'Grafik statistik Pie & Bar interaktif, 13+ kategori pintar & proyek Flutter lain (restoran, Flutter_crud)',
      ],
      tags: ['Flutter 3+', 'Dart 3+', 'NFC Kit', 'ML Kit OCR', 'fl_chart'],
      links: [
        { label: 'KeuanganKu di GitHub ↗', href: 'https://github.com/Rafliarjunapratama/aplikasikeuangan' },
        { label: 'Proyek Berikutnya →', action: 'next' },
      ],
    },
    {
      chapter: 'BAB III • STREAMING & REST API',
      badge: '★ 7 GABUNGAN • OPEN SOURCE',
      accent: '#2f8a57',
      bannerBg: 'linear-gradient(135deg, #143627 0%, #246b45 60%, #46a86c 100%)',
      bannerImg: 'assets/portfolio/merunime.jpg',
      bannerIcon: '📱',
      bannerTag: 'merunime (3★) + otakudesu API (4★) + Laravel',
      title: 'Merunime & Otakudesu REST API',
      subtitle: 'Ekosistem Streaming Anime, Komik & Backend Scraper API',
      description:
        'Ekosistem aplikasi streaming anime & baca komik gratis beserta REST API backend-nya. Dibangun untuk pembelajaran web scraping, integrasi API, hingga versi web full-stack Laravel & Blade.',
      highlights: [
        'merunime (3★) — frontend streaming anime & daftar rilis yang ringan',
        'otakudesu (4★) — REST API Node.js + Express + Puppeteer (live di Vercel)',
        'otakudesuapiversionlaravel — versi web full-stack Laravel, Blade & Vite',
      ],
      tags: ['JavaScript', 'Node.js', 'Express', 'Puppeteer', 'Laravel/Blade'],
      links: [
        { label: 'Merunime ↗', href: 'https://github.com/Rafliarjunapratama/merunime' },
        { label: 'Otakudesu API ↗', href: 'https://github.com/Rafliarjunapratama/otakudesu' },
        { label: 'Live Demo ↗', href: 'https://otakudesu-ashy.vercel.app/' },
      ],
    },
    {
      chapter: 'BAB IV • APP DESKTOP & AI',
      badge: 'VOICE AI',
      accent: '#2563eb',
      bannerBg: 'linear-gradient(135deg, #172554 0%, #1d4ed8 60%, #38bdf8 100%)',
      bannerImg: 'assets/portfolio/rimuru.jpg',
      bannerIcon: '🤖',
      bannerTag: 'Desktop Interactive Voice Assistant',
      title: 'Rimuru Voice AI',
      subtitle: 'Asisten AI Suara Interaktif Bergaya Anime',
      description:
        'Rimuru Voice AI adalah aplikasi desktop kecerdasan buatan yang dapat diajak berbicara dan berinteraksi dua arah layaknya manusia, terinspirasi dari karakter Rimuru.',
      highlights: [
        'Pengenalan suara & respons percakapan alami secara real-time',
        'Dibangun dengan ekosistem Python untuk automasi & interaksi AI',
        'Proyek eksplorasi AI kreatif sesuai imajinasi pengembang',
      ],
      tags: ['Python', 'Voice AI', 'Desktop App', 'Speech Recognition'],
      links: [
        { label: 'Proyek Berikutnya →', action: 'next' },
      ],
    },
    {
      chapter: 'BAB V • WEB APP & DEPLOYMENT',
      badge: 'WEB TRACKING & PORTFOLIO',
      accent: '#0891b2',
      bannerBg: 'linear-gradient(135deg, #0f172a 0%, #0e7490 60%, #38bdf8 100%)',
      bannerImg: 'assets/portfolio/bustayo.png',
      bannerIcon: '🚌',
      bannerTag: 'bustayo • ArjunaEnginePixel • hargaml',
      title: 'Aplikasi Tracking Bustayo & Proyek Web',
      subtitle: 'Sistem Pelacakan Transportasi & Koleksi Web App',
      description:
        'Aplikasi berbasis web untuk pelacakan rute Bus Tayo (Tangerang Ayo), disertai berbagai eksperimen web lain seperti ArjunaEnginePixel (live di Vercel), hargaml, dan absensicengkareng1.',
      highlights: [
        'bustayo (MIT License) — informasi rute & tracking Bus Tayo Tangerang',
        'ArjunaEnginePixel — proyek web interaktif berbasis JS/HTML/CSS di Vercel',
        'hargaml & absensicengkareng1 — utilitas web & pencatatan presensi',
      ],
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Vercel', 'Web Tracking'],
      links: [
        { label: 'Bustayo GitHub ↗', href: 'https://github.com/Rafliarjunapratama/bustayo' },
        { label: 'ArjunaEnginePixel ↗', href: 'https://arjuna-engine-pixel.vercel.app/' },
      ],
    },
    {
      chapter: 'BAB VI • GAME DEVELOPMENT',
      badge: 'PYGAME, LUA & PIXEL ART',
      accent: '#9333ea',
      bannerBg: 'linear-gradient(135deg, #2e1065 0%, #6b21a8 60%, #ec4899 100%)',
      bannerImg: 'assets/portfolio/galge.jpg',
      bannerIcon: '🎮',
      bannerTag: 'Galge Pixel • pianotilespython • robloxscript',
      title: 'Galge Pixel, Piano Tiles & Game Scripts',
      subtitle: 'Pengembangan Game Pixel Art, Rhythm Game & Roblox Lua',
      description:
        'Kumpulan karya game orisinal: "Galge Game Pixel Mihuru" (Pygame), "pianotilespython", "griding_attack_ninja_pain", skrip Roblox Lua ("robloxscript"), dan ARJUNA PIXEL yang sedang kamu mainkan!',
      highlights: [
        'pianotilespython & griding_attack_ninja_pain — game Python dari nol',
        'robloxscript — koleksi skrip game berbasis bahasa Lua untuk Roblox',
        'Galge Game Pixel Mihuru & ARJUNA PIXEL — game cerita & portofolio 2D RPG',
      ],
      tags: ['Python', 'Pygame', 'Lua', 'Roblox', 'HTML5 Canvas', 'Pixel Art'],
      links: [
        { label: 'Piano Tiles ↗', href: 'https://github.com/Rafliarjunapratama/pianotilespython' },
        { label: 'Roblox Script ↗', href: 'https://github.com/Rafliarjunapratama/robloxscript' },
      ],
    },
    {
      chapter: 'BAB VII • CYBER SECURITY & TOOLS',
      badge: 'HACKATHON 303 & CLI/GUI',
      accent: '#15803d',
      bannerBg: 'linear-gradient(135deg, #142b1c 0%, #166534 60%, #4ade80 100%)',
      bannerImg: 'assets/portfolio/calc.jpg',
      bannerIcon: '🛡️',
      bannerTag: 'hunter_judol (Private) & Utilitas Python/C',
      title: 'Hunter Judol, Security Patching & Kalkulator',
      subtitle: 'Investigasi Otomatis, Keamanan Web & Tooling Klasik',
      description:
        'Membangun "hunter_judol" (Edisi Hackathon 303 IMPHNEN, repo privat) untuk investigasi situs judi online ilegal secara otomatis, ditambah kontribusi patching CMS Portal Digital Desa serta deretan utilitas Python & C.',
      highlights: [
        'hunter_judol (Privat) — Python, Playwright, multi-source dorking, Netra AI & PDF dossier',
        'Security Bug Patching CMS Portal Digital Desa & Peserta Cyber Jawara (2022–2023)',
        'Tooling klasik: ipcaculator, caculator-array-, converter-desimal-hexsa-oktal-binary & Caculator-C-',
      ],
      tags: ['Python', 'Playwright', 'Cyber Security', 'C', 'Tkinter', 'Arduino'],
      links: [
        { label: 'IP Calculator ↗', href: 'https://github.com/Rafliarjunapratama/ipcaculator' },
        { label: 'Lihat Semua 24 Repo →', action: 'next' },
      ],
    },
    {
      type: 'catalog',
      chapter: 'BAB VIII • KATALOG GITHUB (1/2)',
      title: 'Repositori Unggulan & Terbaru (1–12)',
      repoSlice: [0, 12],
      accent: '#2563eb',
    },
    {
      type: 'catalog',
      chapter: 'BAB IX • KATALOG GITHUB (2/2)',
      title: 'Repositori Lainnya & Arsip (13–24)',
      repoSlice: [12, 24],
      accent: '#0d9488',
    },
    {
      chapter: 'EPILOG • KONTAK',
      badge: 'SIAP FREELANCE & KOLABORASI',
      accent: '#b45309',
      bannerBg: 'linear-gradient(135deg, #3b1d12 0%, #8c3b1b 55%, #d97706 100%)',
      bannerIcon: '📜',
      bannerTag: 'Tangerang, Karangtengah, Banten',
      title: 'Hubungi Muhamad Rafli Arjuna Pratama',
      subtitle: 'Programmer • Robotics Engineer • Founder Kelas Techno',
      description:
        'Terima kasih sudah membaca Buku Karya di ARJUNA PIXEL! Seluruh proyek di atas dirangkum dari 24 repositori GitHub Rafli. Saya siap menerima pekerjaan freelance, proyek web/mobile/desktop, AI, robotika Arduino, maupun kolaborasi teknologi.',
      highlights: [
        'Email: kubuatppk@gmail.com',
        'WhatsApp / HP: +62 856-9330-8949',
        'GitHub: github.com/Rafliarjunapratama (21 Publik, 3 Privat)',
      ],
      tags: ['Freelance Ready', 'Flutter & Web', 'AI & VS Code', 'Cyber Security'],
      links: [
        { label: 'Kirim Email ↗', href: 'mailto:kubuatppk@gmail.com' },
        { label: 'Chat WhatsApp ↗', href: 'https://wa.me/6285693308949' },
        { label: 'Halaman 1', action: 'first' },
      ],
    },
  ];

  let currentPage = 0;
  let isOpen = false;
  let flipTimer = null;
  let onCloseCallback = null;
  let initialized = false;

  let modalEl, spreadEl, leftEl, rightEl, flipLeafEl, flipFrontEl, flipBackEl;
  let pageCounterEl, dotsEl, prevBtn, nextBtn, closeBtn;
  let sfxCtx = null;

  function playPaperFlipSound() {
    try {
      if (!sfxCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        sfxCtx = new AC();
      }
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const dur = 0.22;
      const bufSize = Math.floor(sfxCtx.sampleRate * dur);
      const buf = sfxCtx.createBuffer(1, bufSize, sfxCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.sin((i / bufSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.28;
      }
      const src = sfxCtx.createBufferSource();
      src.buffer = buf;
      const filter = sfxCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, sfxCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(650, sfxCtx.currentTime + dur);
      const gain = sfxCtx.createGain();
      gain.gain.value = 0.22;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(sfxCtx.destination);
      src.start();
    } catch (_) {
      // ignore audio error
    }
  }

  function init() {
    if (initialized) return;
    modalEl = document.getElementById('project-book-modal');
    spreadEl = document.getElementById('book-spread');
    leftEl = document.getElementById('book-page-left');
    rightEl = document.getElementById('book-page-right');
    flipLeafEl = document.getElementById('book-flip-leaf');
    flipFrontEl = document.getElementById('flip-face-front');
    flipBackEl = document.getElementById('flip-face-back');
    pageCounterEl = document.getElementById('book-page-counter');
    dotsEl = document.getElementById('book-dots');
    prevBtn = document.getElementById('book-prev');
    nextBtn = document.getElementById('book-next');
    closeBtn = document.getElementById('book-close');

    if (!modalEl) return;
    initialized = true;

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      goToPage(currentPage - 1);
    });
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      goToPage(currentPage + 1);
    });
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      close();
    });

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) close();
    });

    window.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        goToPage(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        goToPage(currentPage - 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });

    renderDots();
    renderPageContent(0);
  }

  function renderDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    BOOK_PAGES.forEach((p, idx) => {
      const dot = document.createElement('button');
      dot.className = `book-dot ${idx === currentPage ? 'active' : ''}`;
      dot.title = p.title;
      dot.textContent = String(idx + 1);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToPage(idx);
      });
      dotsEl.appendChild(dot);
    });
  }

  function buildRepoCardHtml(r, num) {
    const stars = r.stars > 0 ? `<span class="repo-star">★ ${r.stars}</span>` : '';
    const visClass = r.vis === 'Private' ? 'priv' : 'pub';
    return `
      <a class="repo-book-card" href="${r.url}" target="_blank" rel="noopener noreferrer">
        <div class="repo-book-top">
          <strong class="repo-book-name">${num}. ${r.name}</strong>
          <span class="repo-vis ${visClass}">${r.vis === 'Private' ? 'Privat' : 'Publik'}</span>
        </div>
        <div class="repo-book-note">${r.note}</div>
        <div class="repo-book-meta">
          <span class="repo-lang">${r.lang}</span>
          ${stars}
          <span class="repo-date">${r.updated}</span>
        </div>
      </a>
    `;
  }

  function buildLeftHtml(idx) {
    const p = BOOK_PAGES[idx];
    if (p.type === 'catalog') {
      const [start, end] = p.repoSlice;
      const half = start + Math.ceil((end - start) / 2);
      const items = GITHUB_REPOS.slice(start, half);
      return `
        <div class="page-kicker">${p.chapter}</div>
        <h3 class="repo-page-heading">${p.title}</h3>
        <div class="repo-book-list">
          ${items.map((r, i) => buildRepoCardHtml(r, start + i + 1)).join('')}
        </div>
        <div class="page-folio">Hal. ${idx * 2 + 1}</div>
      `;
    }
    const bannerVisual = p.bannerImg
      ? `<img class="banner-photo" src="${p.bannerImg}" alt="${p.title}" />`
      : `<div class="banner-icon">${p.bannerIcon}</div>`;
    return `
      <div class="page-kicker">${p.chapter}</div>
      <div class="page-banner" style="background: ${p.bannerBg};">
        <span class="banner-badge" style="border-color: ${p.accent};">${p.badge}</span>
        ${bannerVisual}
        <div class="banner-tag">${p.bannerTag}</div>
      </div>
      <div class="page-section-label">TEKNOLOGI & KEAHLIAN</div>
      <div class="page-tags">
        ${p.tags.map((t) => `<span class="book-tag">${t}</span>`).join('')}
      </div>
      <div class="page-folio">Hal. ${idx * 2 + 1}</div>
    `;
  }

  function buildRightHtml(idx) {
    const p = BOOK_PAGES[idx];
    if (p.type === 'catalog') {
      const [start, end] = p.repoSlice;
      const half = start + Math.ceil((end - start) / 2);
      const items = GITHUB_REPOS.slice(half, end);
      return `
        <div class="page-owner">TOTAL: ${GITHUB_REPOS.length} REPOSITORI GITHUB</div>
        <div class="repo-book-list" style="margin-top: 8px;">
          ${items.map((r, i) => buildRepoCardHtml(r, half + i + 1)).join('')}
        </div>
        <div class="page-actions" id="book-page-actions"></div>
        <div class="page-folio right">Hal. ${idx * 2 + 2}</div>
      `;
    }
    return `
      <div class="page-owner">MUHAMAD RAFLI ARJUNA PRATAMA</div>
      <h2 class="page-title">${p.title}</h2>
      <p class="page-subtitle">${p.subtitle}</p>
      <div class="page-divider"></div>
      <p class="page-desc">${p.description}</p>
      <ul class="page-highlights">
        ${p.highlights.map((h) => `<li>${h}</li>`).join('')}
      </ul>
      <div class="page-actions" id="book-page-actions"></div>
      <div class="page-folio right">Hal. ${idx * 2 + 2}</div>
    `;
  }

  function bindRightActions(container, idx) {
    const p = BOOK_PAGES[idx];
    const actionsWrap = container.querySelector('#book-page-actions');
    if (!actionsWrap) return;
    actionsWrap.innerHTML = '';
    for (const lnk of p.links || []) {
      if (lnk.action === 'next') {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'book-action-btn primary';
        b.textContent = lnk.label;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          goToPage(currentPage + 1);
        });
        actionsWrap.appendChild(b);
      } else if (lnk.action === 'first') {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'book-action-btn';
        b.textContent = lnk.label;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          goToPage(0);
        });
        actionsWrap.appendChild(b);
      } else {
        const a = document.createElement('a');
        a.className = 'book-action-btn primary';
        a.textContent = lnk.label;
        a.href = lnk.href || '#';
        if (lnk.href && lnk.href.startsWith('http')) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        } else if (lnk.href === '#') {
          a.addEventListener('click', (e) => e.preventDefault());
        }
        actionsWrap.appendChild(a);
      }
    }
  }

  function updateNavUI(idx) {
    pageCounterEl.textContent = `Halaman ${idx + 1} / ${BOOK_PAGES.length}`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === BOOK_PAGES.length - 1;
    Array.from(dotsEl.children).forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }

  function renderPageContent(idx) {
    const p = BOOK_PAGES[idx];
    if (!p) return;

    leftEl.innerHTML = buildLeftHtml(idx);
    rightEl.innerHTML = buildRightHtml(idx);
    bindRightActions(rightEl, idx);
    updateNavUI(idx);
  }

  function goToPage(nextIdx) {
    if (nextIdx < 0 || nextIdx >= BOOK_PAGES.length || nextIdx === currentPage) return;

    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }

    const oldIdx = currentPage;
    const isNext = nextIdx > oldIdx;
    currentPage = nextIdx;
    updateNavUI(currentPage);
    playPaperFlipSound();

    if (flipLeafEl && flipFrontEl && flipBackEl && window.innerWidth > 760) {
      flipLeafEl.classList.remove('hidden', 'dir-next', 'dir-prev');
      if (isNext) {
        flipFrontEl.innerHTML = buildRightHtml(oldIdx);
        flipBackEl.innerHTML = buildLeftHtml(nextIdx);
        leftEl.innerHTML = buildLeftHtml(oldIdx);
        rightEl.innerHTML = buildRightHtml(nextIdx);
        bindRightActions(rightEl, nextIdx);
      } else {
        flipFrontEl.innerHTML = buildLeftHtml(oldIdx);
        flipBackEl.innerHTML = buildRightHtml(nextIdx);
        leftEl.innerHTML = buildLeftHtml(nextIdx);
        rightEl.innerHTML = buildRightHtml(oldIdx);
      }

      void flipLeafEl.offsetWidth;
      flipLeafEl.classList.add(isNext ? 'dir-next' : 'dir-prev');

      flipTimer = setTimeout(() => {
        flipTimer = null;
        renderPageContent(currentPage);
        flipLeafEl.classList.add('hidden');
        flipLeafEl.classList.remove('dir-next', 'dir-prev');
      }, 540);
    } else {
      renderPageContent(currentPage);
    }
  }

  function open(startPage = 0, onClose = null) {
    if (!initialized) init();
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }
    if (flipLeafEl) flipLeafEl.classList.add('hidden');
    onCloseCallback = onClose;
    currentPage = Math.max(0, Math.min(BOOK_PAGES.length - 1, startPage));
    renderPageContent(currentPage);
    modalEl.classList.remove('hidden');
    requestAnimationFrame(() => modalEl.classList.add('open'));
    isOpen = true;
  }

  function close() {
    if (!isOpen || !modalEl) return;
    modalEl.classList.remove('open');
    setTimeout(() => {
      modalEl.classList.add('hidden');
      isOpen = false;
      if (onCloseCallback) {
        const cb = onCloseCallback;
        onCloseCallback = null;
        cb();
      }
    }, 220);
  }

  return {
    init,
    open,
    close,
    goToPage,
    isOpen: () => isOpen,
    GITHUB_REPOS,
  };
})();
