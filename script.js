/* ═══════════════════════════════════════════════
   BELLA VITA — SCRIPT
═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── NAVBAR SCROLL ── */
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ── MOBILE NAV TOGGLE ── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ── ACTIVE NAV LINK ── */
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-links a[href^="#"]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinkEls.forEach(a => a.classList.remove('active-nav'));
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active-nav');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => observer.observe(s));

  /* ── SCROLL REVEAL ── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObs.observe(el));

  /* ── MENU TABS ── */
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.menu-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
    });
  });

  /* ── REVIEWS SLIDER ── */
  const track    = document.getElementById('reviewsTrack');
  const cards    = track?.querySelectorAll('.review-card');
  const dotsWrap = document.getElementById('revDots');
  const prevBtn  = document.getElementById('revPrev');
  const nextBtn  = document.getElementById('revNext');

  if (track && cards.length) {
    let current    = 0;
    let perView    = getPerView();
    let maxIndex   = Math.ceil(cards.length / perView) - 1;
    let autoTimer;

    function getPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      const total = Math.ceil(cards.length / perView);
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.className = 'rev-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to review ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      }
    }

    function updateDots() {
      dotsWrap.querySelectorAll('.rev-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function goTo(idx) {
      perView  = getPerView();
      maxIndex = Math.ceil(cards.length / perView) - 1;
      current  = Math.max(0, Math.min(idx, maxIndex));
      const cardWidth = cards[0].offsetWidth + 24;
      track.style.transform = `translateX(-${current * perView * cardWidth}px)`;
      updateDots();
    }

    function next() { goTo(current < maxIndex ? current + 1 : 0); }
    function prev() { goTo(current > 0 ? current - 1 : maxIndex); }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(next, 5000);
    }

    prevBtn.addEventListener('click', () => { prev(); startAuto(); });
    nextBtn.addEventListener('click', () => { next(); startAuto(); });

    window.addEventListener('resize', () => {
      perView  = getPerView();
      maxIndex = Math.ceil(cards.length / perView) - 1;
      current  = Math.min(current, maxIndex);
      buildDots();
      goTo(current);
    });

    buildDots();
    goTo(0);
    startAuto();

    /* touch swipe */
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; }, { passive: true });
    track.addEventListener('touchend',   e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); startAuto(); }
    }, { passive: true });
  }

  /* ── CONTACT FORM ── */
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const required = form.querySelectorAll('[required]');
    let valid = true;
    required.forEach(field => {
      if (!field.value.trim()) {
        field.style.borderColor = 'rgba(232,117,74,0.7)';
        valid = false;
        field.addEventListener('input', () => { field.style.borderColor = ''; }, { once: true });
      }
    });
    if (!valid) return;

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      form.style.display     = 'none';
      success.style.display  = 'block';
    }, 1200);
  });

  /* ── SMOOTH ANCHOR SCROLL WITH OFFSET ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar?.offsetHeight ?? 72;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── PARALLAX HERO ── */
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    if (!heroContent) return;
    const y = window.scrollY;
    if (y < window.innerHeight) {
      heroContent.style.transform = `translateY(${y * 0.3}px)`;
      heroContent.style.opacity   = 1 - y / (window.innerHeight * 0.8);
    }
  }, { passive: true });

  /* ── HERO VIDEO FALLBACK ── */
  const vid = document.getElementById('heroVideo');
  if (vid) {
    vid.addEventListener('error', () => {
      vid.style.display = 'none';
    });
    vid.play().catch(() => {
      vid.style.display = 'none';
    });
  }

  /* ── GALLERY LIGHTBOX ── */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox     = createLightbox();

  function createLightbox() {
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.style.cssText = `
      position: fixed; inset: 0; z-index: 2000;
      background: rgba(12,7,2,0.95);
      display: none; align-items: center; justify-content: center;
      cursor: zoom-out;
    `;
    lb.innerHTML = `
      <button id="lbClose" style="position:absolute;top:24px;right:28px;color:#fff;font-size:2rem;background:none;border:none;cursor:pointer;z-index:1;line-height:1">✕</button>
      <button id="lbPrev" style="position:absolute;left:20px;color:#fff;font-size:2.5rem;background:none;border:none;cursor:pointer;z-index:1;line-height:1;padding:16px">‹</button>
      <img id="lbImg" style="max-width:90vw;max-height:88vh;object-fit:contain;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,0.7)" alt="" />
      <button id="lbNext" style="position:absolute;right:20px;color:#fff;font-size:2.5rem;background:none;border:none;cursor:pointer;z-index:1;line-height:1;padding:16px">›</button>
    `;
    document.body.appendChild(lb);
    return lb;
  }

  let lbImages = [];
  let lbIdx    = 0;

  galleryItems.forEach((item, i) => {
    const img = item.querySelector('img');
    if (img) lbImages.push({ src: img.src, alt: img.alt });
    item.addEventListener('click', () => openLightbox(i));
  });

  function openLightbox(i) {
    lbIdx = i;
    document.getElementById('lbImg').src = lbImages[i].src;
    document.getElementById('lbImg').alt = lbImages[i].alt;
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.style.display = 'none';
    document.body.style.overflow = '';
  }

  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', e => {
    e.stopPropagation();
    lbIdx = (lbIdx - 1 + lbImages.length) % lbImages.length;
    document.getElementById('lbImg').src = lbImages[lbIdx].src;
  });
  document.getElementById('lbNext').addEventListener('click', e => {
    e.stopPropagation();
    lbIdx = (lbIdx + 1) % lbImages.length;
    document.getElementById('lbImg').src = lbImages[lbIdx].src;
  });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (lightbox.style.display !== 'flex') return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')  { lbIdx = (lbIdx - 1 + lbImages.length) % lbImages.length; document.getElementById('lbImg').src = lbImages[lbIdx].src; }
    if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbImages.length; document.getElementById('lbImg').src = lbImages[lbIdx].src; }
  });

  /* ── FLOAT BUTTON PULSE ── */
  setTimeout(() => {
    const waBtn = document.querySelector('.float-wa');
    if (waBtn) {
      waBtn.style.animation = 'waPulse 2s ease-in-out 3';
      const style = document.createElement('style');
      style.textContent = `
        @keyframes waPulse {
          0%,100% { box-shadow: 0 4px 20px rgba(0,0,0,0.4); }
          50% { box-shadow: 0 4px 30px rgba(37,211,102,0.6), 0 0 0 8px rgba(37,211,102,0.15); }
        }
      `;
      document.head.appendChild(style);
    }
  }, 3000);

});
