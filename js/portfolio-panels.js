// ============================================================================
// Muhamad Rafli Arjuna Pratama — Authentic Skills, Certificates & Contact Data
// ============================================================================

const PortfolioPanels = (() => {
  const SKILLS = [
    { name: 'Python (Pygame, Tkinter, Playwright, AI)', level: 95, color: '#46c77d' },
    { name: 'HTML5', level: 80, color: '#e67e22' },
    { name: 'CSS3', level: 80, color: '#38bdf8' },
    { name: 'Java Programming', level: 80, color: '#f4c857' },
    { name: 'Arduino & Robotics Engineering', level: 80, color: '#2dd4bf' },
    { name: 'JavaScript / Node.js / Express', level: 78, color: '#facc15' },
    { name: 'TypeScript (VS Code Extension)', level: 78, color: '#60a5fa' },
    { name: 'Dart & Flutter Mobile App', level: 75, color: '#22d3ee' },
    { name: 'PHP / Laravel & Blade', level: 72, color: '#a78bfa' },
    { name: 'Lua (Roblox Scripting)', level: 70, color: '#fb923c' },
    { name: 'C Programming Language', level: 70, color: '#fb7185' },
  ];

  const TIMELINE = [
    {
      period: '2022 — Sekarang',
      role: 'Kuliah Ilmu Komputer',
      place: 'Universitas Bina Sarana Informatika (UBSI)',
      desc: 'Menempuh pendidikan Ilmu Komputer sambil aktif membangun proyek game, desktop, mobile, web, dan robotika.',
    },
    {
      period: '2022 — Sekarang',
      role: 'Senior Programmer & Founder Kelas Techno',
      place: 'Proyek Mandiri & Channel YouTube Kelas Techno',
      desc: 'Membuat Galge Game Pixel (Pygame), Rimuru Voice AI, Merunime, Tracking Bustayo, Calculator Array (Tkinter), serta konten edukasi teknologi.',
    },
    {
      period: 'Kontribusi Keamanan Web',
      role: 'Bug Patching — Portal Digital Desa',
      place: 'Diapresiasi oleh Happy Agung (CEO & Founder)',
      desc: 'Membantu melakukan patching celah keamanan pada CMS Portal Digital Desa agar terlindungi dari serangan peretas.',
    },
    {
      period: '2022 — 2023',
      role: 'Peserta Kompetisi Cyber Jawara Nasional',
      place: 'Cyber Jawara Nasional',
      desc: 'Mengikuti kompetisi keamanan siber tingkat nasional untuk mengasah kemampuan analisis celah dan pertahanan sistem.',
    },
  ];

  const CERTIFICATES = [
    {
      title: 'Certificate Red Hat Cyber Security',
      issuer: 'Red Hat',
      img: 'assets/certificates/cert-1.jpg',
    },
    {
      title: 'Certificate Bright Camps LUA Programming',
      issuer: 'Bright Camps',
      img: 'assets/certificates/cert-2.jpg',
    },
    {
      title: 'Certificate BSI Entrepreneur',
      issuer: 'Universitas BSI',
      img: 'assets/certificates/cert-3.jpg',
    },
    {
      title: 'Certificate Java Programming Language',
      issuer: 'Programming Certification',
      img: 'assets/certificates/cert-4.jpg',
    },
    {
      title: 'Certificate C Programming Language',
      issuer: 'Programming Certification',
      img: 'assets/certificates/cert-5.jpg',
    },
    {
      title: 'Certificate HTML Markup Language',
      issuer: 'Web Certification',
      img: 'assets/certificates/cert-6.jpg',
    },
  ];

  const CONTACT_INFO = {
    email: 'kubuatppk@gmail.com',
    phone: '+62 856-9330-8949',
    whatsapp: 'https://wa.me/6285693308949',
    github: 'https://github.com/Rafliarjunapratama',
    website: 'https://rafliarjunapratama.github.io/',
    location: 'Tangerang, Karangtengah, Banten',
  };

  let skillsModal, contactModal, quickCvModal, welcomeScreen, certLightbox;
  let openPanel = null;
  let initialized = false;
  let welcomeVisible = true;
  let activeCertIdx = -1;

  function buildCertGridHtml() {
    return `
      <div class="cert-grid">
        ${CERTIFICATES.map((c, i) => `
          <button type="button" class="cert-card" data-cert-idx="${i}" title="Klik untuk memperbesar: ${c.title}">
            <div class="cert-thumb-wrap">
              <img class="cert-thumb" src="${c.img}" alt="${c.title}" loading="lazy" />
              <span class="cert-zoom-tag">🔍 Lihat</span>
            </div>
            <div class="cert-info">
              <strong>${c.title}</strong>
              <small>${c.issuer}</small>
            </div>
          </button>
        `).join('')}
      </div>
    `;
  }

  function bindCertClicks(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('.cert-card').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.getAttribute('data-cert-idx'), 10);
        if (!Number.isNaN(idx)) openCertLightbox(idx);
      });
    });
  }

  function openCertLightbox(idx) {
    if (!certLightbox) certLightbox = document.getElementById('cert-lightbox');
    if (!certLightbox) return;
    activeCertIdx = ((idx % CERTIFICATES.length) + CERTIFICATES.length) % CERTIFICATES.length;
    const c = CERTIFICATES[activeCertIdx];
    const imgEl = document.getElementById('cert-lb-img');
    const titleEl = document.getElementById('cert-lb-title');
    const subEl = document.getElementById('cert-lb-sub');
    if (imgEl) {
      imgEl.src = c.img;
      imgEl.alt = c.title;
    }
    if (titleEl) titleEl.textContent = c.title;
    if (subEl) subEl.textContent = `${c.issuer} • Sertifikat ${activeCertIdx + 1} / ${CERTIFICATES.length}`;
    certLightbox.classList.remove('hidden');
  }

  function closeCertLightbox() {
    if (!certLightbox) return;
    certLightbox.classList.add('hidden');
    activeCertIdx = -1;
  }

  function dismissWelcome(startBgm = true) {
    if (!welcomeScreen || !welcomeVisible) return;
    welcomeVisible = false;
    welcomeScreen.classList.add('fade-out');
    if (startBgm && typeof MusicSystem !== 'undefined') {
      MusicSystem.unlockOnGesture();
    }
    setTimeout(() => {
      welcomeScreen.classList.add('hidden');
    }, 360);
  }

  function renderRepoCatalogHtml(filter = 'all') {
    const repos = (typeof ProjectBook !== 'undefined' && ProjectBook.GITHUB_REPOS) ? ProjectBook.GITHUB_REPOS : [];
    const filtered = repos.filter((r) => {
      if (filter === 'all') return true;
      if (filter === 'public') return r.vis === 'Public';
      if (filter === 'private') return r.vis === 'Private';
      return r.cat === filter;
    });
    return filtered.map((r) => `
      <a class="qcv-repo-card" href="${r.url}" target="_blank" rel="noopener noreferrer">
        <div class="qcv-repo-head">
          <strong>${r.name}</strong>
          <span class="repo-vis ${r.vis === 'Private' ? 'priv' : 'pub'}">${r.vis === 'Private' ? 'Privat' : 'Publik'}</span>
        </div>
        <p>${r.note}</p>
        <div class="qcv-repo-meta">
          <span class="repo-lang">${r.lang}</span>
          ${r.stars > 0 ? `<span class="repo-star">★ ${r.stars}</span>` : ''}
          ${r.forks > 0 ? `<span class="repo-fork">⑂ ${r.forks}</span>` : ''}
          <span class="repo-date">${r.updated}</span>
        </div>
      </a>
    `).join('');
  }

  function renderQuickCv() {
    const body = document.getElementById('quick-cv-body');
    if (!body) return;
    const repos = (typeof ProjectBook !== 'undefined' && ProjectBook.GITHUB_REPOS) ? ProjectBook.GITHUB_REPOS : [];
    const pubCount = repos.filter((r) => r.vis === 'Public').length;
    const privCount = repos.filter((r) => r.vis === 'Private').length;
    body.innerHTML = `
      <div class="qcv-section">
        <h3>✦ TENTANG SAYA</h3>
        <p><strong>Muhamad Rafli Arjuna Pratama</strong> — Programmer, Robotics Engineer &amp; Founder <strong>Kelas Techno</strong> asal Tangerang, Banten. Kuliah Ilmu Komputer di UBSI (2022–Sekarang) dan siap menerima pekerjaan freelance.</p>
        <p style="margin-top:6px; color:#a7d98c;"><em>"Terimakasih banyak Rafli Arjuna Pratama telah melakukan pengepatchan bug pada website kami." — Happy Agung, CEO Portal Digital Desa</em></p>
      </div>
      <div class="qcv-section">
        <h3>✦ KEAHLIAN TEKNIS</h3>
        <div class="page-tags">
          ${SKILLS.map((s) => `<span class="book-tag">${s.name.split('(')[0].trim()} ${s.level}%</span>`).join('')}
        </div>
      </div>
      <div class="qcv-section">
        <h3>✦ SEMUA PROYEK GITHUB (${repos.length} REPOSITORI)</h3>
        <div class="repo-filter-bar" id="qcv-repo-filters">
          <button type="button" class="repo-filter-btn active" data-filter="all">Semua (${repos.length})</button>
          <button type="button" class="repo-filter-btn" data-filter="public">Publik (${pubCount})</button>
          <button type="button" class="repo-filter-btn" data-filter="private">Privat (${privCount})</button>
          <button type="button" class="repo-filter-btn" data-filter="python">Python / C</button>
          <button type="button" class="repo-filter-btn" data-filter="jsts">JS / TS</button>
          <button type="button" class="repo-filter-btn" data-filter="flutter">Flutter / Dart</button>
          <button type="button" class="repo-filter-btn" data-filter="web">Web / PHP</button>
          <button type="button" class="repo-filter-btn" data-filter="game">Lua / Game</button>
        </div>
        <div class="qcv-repo-grid" id="qcv-repo-grid">
          ${renderRepoCatalogHtml('all')}
        </div>
      </div>
      <div class="qcv-section">
        <h3>✦ BUKTI SERTIFIKAT (6) — KLIK UNTUK PERBESAR</h3>
        ${buildCertGridHtml()}
      </div>
      <div class="qcv-section">
        <h3>✦ PENGALAMAN &amp; KONTAK</h3>
        ${TIMELINE.slice(0, 3).map((t) => `
          <div class="qcv-proj-item">
            <strong>${t.role} (${t.period})</strong>
            <small>${t.place}</small>
          </div>
        `).join('')}
        <div class="page-tags" style="margin-top: 8px;">
          <a class="book-action-btn primary" href="mailto:${CONTACT_INFO.email}">✉️ ${CONTACT_INFO.email}</a>
          <a class="book-action-btn" href="${CONTACT_INFO.whatsapp}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
          <a class="book-action-btn" href="${CONTACT_INFO.github}" target="_blank" rel="noopener noreferrer">🐙 GitHub</a>
          <a class="book-action-btn" href="${CONTACT_INFO.website}" target="_blank" rel="noopener noreferrer">🌐 Web</a>
        </div>
      </div>
    `;
    bindCertClicks(body);
    const filterBar = body.querySelector('#qcv-repo-filters');
    const gridEl = body.querySelector('#qcv-repo-grid');
    if (filterBar && gridEl) {
      filterBar.querySelectorAll('.repo-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBar.querySelectorAll('.repo-filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          gridEl.innerHTML = renderRepoCatalogHtml(btn.getAttribute('data-filter') || 'all');
        });
      });
    }
  }

  function init() {
    if (initialized) return;

    skillsModal = document.getElementById('skills-modal');
    contactModal = document.getElementById('contact-modal');
    quickCvModal = document.getElementById('quick-cv-modal');
    welcomeScreen = document.getElementById('welcome-screen');
    const splashEl = document.getElementById('splash-screen');

    if (splashEl) {
      let splashFinished = false;
      const finishSplash = () => {
        if (splashFinished) return;
        splashFinished = true;
        splashEl.classList.add('done');
        if (welcomeScreen) welcomeScreen.classList.remove('waiting-splash');
        setTimeout(() => splashEl.classList.add('hidden'), 520);
      };
      const splashTimer = setTimeout(finishSplash, 2550);
      splashEl.addEventListener('click', () => {
        clearTimeout(splashTimer);
        finishSplash();
      });
    } else if (welcomeScreen) {
      welcomeScreen.classList.remove('waiting-splash');
    }

    if (welcomeScreen) {
      const btnStart = document.getElementById('btn-start-rpg');
      const btnQuick = document.getElementById('btn-open-quick-cv');
      if (btnStart) btnStart.addEventListener('click', () => dismissWelcome(true));
      if (btnQuick) btnQuick.addEventListener('click', () => {
        dismissWelcome(false);
        openQuickCv();
      });
    }

    if (quickCvModal) {
      renderQuickCv();
      document.getElementById('quick-cv-close').addEventListener('click', closeAll);
      document.getElementById('quick-cv-enter-rpg').addEventListener('click', () => {
        closeAll();
        if (typeof MusicSystem !== 'undefined') MusicSystem.unlockOnGesture();
      });
      document.getElementById('quick-cv-open-book').addEventListener('click', () => {
        closeAll();
        if (typeof ProjectBook !== 'undefined') ProjectBook.open(0);
      });
      quickCvModal.addEventListener('click', (e) => {
        if (e.target === quickCvModal) closeAll();
      });
    }

    if (skillsModal) {
      renderSkills();
      document.getElementById('skills-close').addEventListener('click', closeAll);
      skillsModal.addEventListener('click', (e) => {
        if (e.target === skillsModal) closeAll();
      });
    }

    if (contactModal) {
      renderContacts();
      document.getElementById('contact-close').addEventListener('click', closeAll);
      contactModal.addEventListener('click', (e) => {
        if (e.target === contactModal) closeAll();
      });

      const form = document.getElementById('contact-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const sender = document.getElementById('cf-name').value.trim();
        const msg = document.getElementById('cf-msg').value.trim();
        if (!sender || !msg) return;
        const status = document.getElementById('cf-status');
        status.textContent = `Terima kasih, ${sender}! Pesanmu siap dikirim ke ${CONTACT_INFO.email}.`;
        form.reset();
      });
    }

    certLightbox = document.getElementById('cert-lightbox');
    if (certLightbox) {
      document.getElementById('cert-lb-close').addEventListener('click', closeCertLightbox);
      document.getElementById('cert-lb-prev').addEventListener('click', (e) => {
        e.stopPropagation();
        openCertLightbox(activeCertIdx - 1);
      });
      document.getElementById('cert-lb-next').addEventListener('click', (e) => {
        e.stopPropagation();
        openCertLightbox(activeCertIdx + 1);
      });
      certLightbox.addEventListener('click', (e) => {
        if (e.target === certLightbox) closeCertLightbox();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (activeCertIdx >= 0) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCertLightbox();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          openCertLightbox(activeCertIdx + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          openCertLightbox(activeCertIdx - 1);
        }
        return;
      }
      if (e.key === 'Escape' && openPanel) {
        e.preventDefault();
        closeAll();
      }
    });

    initialized = true;
  }

  function renderSkills() {
    const list = document.getElementById('skills-bars');
    list.innerHTML = SKILLS.map((s) => `
      <div class="skill-row">
        <div class="skill-meta">
          <span>${s.name}</span>
          <strong>${s.level}%</strong>
        </div>
        <div class="skill-bar-bg">
          <div class="skill-bar-fill" style="width: ${s.level}%; background: ${s.color};"></div>
        </div>
      </div>
    `).join('');

    const certBox = document.getElementById('skills-certs-gallery');
    if (certBox) {
      certBox.innerHTML = buildCertGridHtml();
      bindCertClicks(certBox);
    }

    const tl = document.getElementById('skills-timeline');
    tl.innerHTML = TIMELINE.map((item) => `
      <div class="tl-item">
        <span class="tl-period">${item.period}</span>
        <h4>${item.role}</h4>
        <div class="tl-place">${item.place}</div>
        <p>${item.desc}</p>
      </div>
    `).join('');
  }

  function renderContacts() {
    const wrap = document.getElementById('contact-links');
    wrap.innerHTML = `
      <button type="button" class="contact-card" id="btn-copy-email">
        <span class="cc-icon">✉️</span>
        <div>
          <strong>Email (Klik untuk Salin)</strong>
          <small>${CONTACT_INFO.email}</small>
        </div>
      </button>
      <a class="contact-card" href="${CONTACT_INFO.whatsapp}" target="_blank" rel="noopener noreferrer">
        <span class="cc-icon">💬</span>
        <div>
          <strong>WhatsApp / HP</strong>
          <small>${CONTACT_INFO.phone}</small>
        </div>
      </a>
      <a class="contact-card" href="${CONTACT_INFO.github}" target="_blank" rel="noopener noreferrer">
        <span class="cc-icon">🐙</span>
        <div>
          <strong>GitHub</strong>
          <small>github.com/Rafliarjunapratama</small>
        </div>
      </a>
      <a class="contact-card" href="${CONTACT_INFO.website}" target="_blank" rel="noopener noreferrer">
        <span class="cc-icon">🌐</span>
        <div>
          <strong>Website &amp; Domisili</strong>
          <small>${CONTACT_INFO.location}</small>
        </div>
      </a>
    `;

    const copyBtn = document.getElementById('btn-copy-email');
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(CONTACT_INFO.email).catch(() => {});
      }
      const st = document.getElementById('cf-status');
      st.textContent = `Email ${CONTACT_INFO.email} berhasil disalin!`;
    });
  }

  function openSkills() {
    closeAll();
    if (!skillsModal) init();
    skillsModal.classList.remove('hidden');
    requestAnimationFrame(() => skillsModal.classList.add('open'));
    openPanel = 'skills';
  }

  function openContact() {
    closeAll();
    if (!contactModal) init();
    const st = document.getElementById('cf-status');
    if (st) st.textContent = '';
    contactModal.classList.remove('hidden');
    requestAnimationFrame(() => contactModal.classList.add('open'));
    openPanel = 'contact';
  }

  function openQuickCv() {
    closeAll();
    if (!quickCvModal) init();
    quickCvModal.classList.remove('hidden');
    requestAnimationFrame(() => quickCvModal.classList.add('open'));
    openPanel = 'quickcv';
  }

  function closeAll() {
    if (skillsModal) {
      skillsModal.classList.remove('open');
      skillsModal.classList.add('hidden');
    }
    if (contactModal) {
      contactModal.classList.remove('open');
      contactModal.classList.add('hidden');
    }
    if (quickCvModal) {
      quickCvModal.classList.remove('open');
      quickCvModal.classList.add('hidden');
    }
    closeCertLightbox();
    openPanel = null;
  }

  return {
    init,
    openSkills,
    openContact,
    openQuickCv,
    openCertLightbox,
    closeAll,
    isOpen: () => Boolean(openPanel) || welcomeVisible || activeCertIdx >= 0,
  };
})();
