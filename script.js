// ===========================
// PROJECT NOVA — Shared Script
// ===========================

document.addEventListener('DOMContentLoaded', () => {

  const isHome = document.getElementById('heroCanvas') !== null;

  // ===========================
  // Loader (HOME only)
  // ===========================
  const loader = document.getElementById('loader');
  if (loader) {
    document.body.classList.add('loading');
    const hideLoader = () => {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('loading');
        revealHero();
      }, 2000);
    };
    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader);
    }
  } else {
    // Non-home pages: reveal immediately
    setTimeout(revealPage, 100);
  }

  function revealHero() {
    document.querySelectorAll('.hero [data-reveal]').forEach(el => {
      el.classList.add('revealed');
    });
  }

  function revealPage() {
    document.querySelectorAll('.page-hero [data-reveal], .contact-hero [data-reveal], .about-hero [data-reveal]').forEach(el => {
      el.classList.add('revealed');
    });
  }

  // ===========================
  // Custom Cursor
  // ===========================
  const cursorDot  = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!isTouch && cursorDot && cursorRing) {
    let mx = 0, my = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursorDot.style.left = mx + 'px';
      cursorDot.style.top  = my + 'px';
    });

    (function animateRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      cursorRing.style.left = rx + 'px';
      cursorRing.style.top  = ry + 'px';
      requestAnimationFrame(animateRing);
    })();

    document.querySelectorAll('a, button, .video-thumb, .portfolio-item, .filter-btn').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // ===========================
  // Navigation
  // ===========================
  const nav       = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');

  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
    // Non-home pages keep .scrolled always
    if (!isHome) nav.classList.add('scrolled');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('open');
      document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });
    navMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ===========================
  // Canvas Particles (HOME)
  // ===========================
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [], animId;

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    };

    const initParticles = () => {
      const count = Math.min(80, Math.floor(canvas.offsetWidth * canvas.offsetHeight / 12000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        r: Math.random() * 1.4 + 0.3,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.12,
        a: Math.random() * 0.35 + 0.1,
        phase: Math.random() * Math.PI * 2,
        freq:  Math.random() * 0.008 + 0.004,
      }));
    };

    const draw = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);

      const g = ctx.createRadialGradient(W/2, H*0.35, 0, W/2, H*0.35, W*0.55);
      g.addColorStop(0, 'rgba(201,169,110,0.04)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.phase += p.freq;
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;
        const alpha = p.a * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,110,${alpha})`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d  = Math.hypot(dx, dy);
          if (d < 140) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(201,169,110,${(1 - d/140) * 0.05})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };

    resize(); initParticles(); draw();
    window.addEventListener('resize', () => { resize(); initParticles(); });

    // Pause when out of view
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!animId) draw(); }
      else { cancelAnimationFrame(animId); animId = null; }
    }, { threshold: 0.1 }).observe(document.getElementById('hero'));
  }

  // ===========================
  // Scroll Reveal
  // ===========================
  const revealEls = document.querySelectorAll('[data-reveal]:not(.hero [data-reveal]):not(.page-hero [data-reveal]):not(.contact-hero [data-reveal]):not(.about-hero [data-reveal])');

  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        // stagger siblings
        const siblings = [...e.target.parentElement.querySelectorAll('[data-reveal]:not(.revealed)')];
        siblings.forEach((s, i) => {
          setTimeout(() => s.classList.add('revealed'), i * 80);
        });
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }).observe
    // need to observe each
  ;

  const scrollObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        scrollObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => scrollObs.observe(el));

  // ===========================
  // Number Counter
  // ===========================
  new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const start = performance.now();
      const dur = 2000;
      const tick = (now) => {
        const t = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4)));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      e.target._obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      const target = parseInt(el.dataset.count, 10);
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 2000, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4)));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  // ===========================
  // Process Step Dots
  // ===========================
  document.querySelectorAll('.process-step').forEach(el => {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add('revealed');
    }, { threshold: 0.3 }).observe(el);
  });

  // ===========================
  // Magnetic CTA
  // ===========================
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width  / 2) * 0.2;
      const y = (e.clientY - r.top  - r.height / 2) * 0.2;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
      btn.style.transform = 'translate(0,0)';
      setTimeout(() => btn.style.transition = '', 500);
    });
  });

  // ===========================
  // Hero Parallax (HOME)
  // ===========================
  if (isHome) {
    const heroContent = document.querySelector('.hero-content');
    const heroScroll  = document.querySelector('.hero-scroll');
    window.addEventListener('scroll', () => {
      const y = window.scrollY, h = window.innerHeight;
      if (y < h) {
        if (heroContent) {
          heroContent.style.transform = `translateY(${y * 0.28}px)`;
          heroContent.style.opacity   = String(1 - (y / h) * 1.4);
        }
        if (heroScroll) heroScroll.style.opacity = String(1 - y / (h * 0.3));
      }
    }, { passive: true });
  }

  // ===========================
  // Work Filter (WORK page)
  // ===========================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const sections   = document.querySelectorAll('[data-section]');

  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.dataset.filter;

        sections.forEach(sec => {
          const cat = sec.dataset.section;
          if (f === 'all' || f === cat) {
            sec.style.display = '';
          } else {
            sec.style.display = 'none';
          }
        });
      });
    });
  }

  // ===========================
  // Smooth anchor scroll
  // ===========================
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute('href'));
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

});
