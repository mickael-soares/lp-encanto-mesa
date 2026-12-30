/**
 * Encanto na Mesa CBA - Lógica Interativa 3D, Parallax, Lightbox & Confetes
 * Desenvolvido por: Mickael Soares
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Motor Leve de Confetes em Canvas (Zero CDN, 100% compatível com CSP strict)
  const fireConfetti = (originEl, count = 34) => {
    if (prefersReducedMotion) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti-canvas';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    let ox = window.innerWidth * 0.5;
    let oy = window.innerHeight * 0.6;
    if (originEl) {
      const rect = originEl.getBoundingClientRect();
      ox = rect.left + rect.width / 2;
      oy = rect.top + rect.height / 2;
    }

    const colors = ['#FF5A8A', '#FFD166', '#10B981', '#9B5DE5', '#38BDF8'];
    const particles = Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 7.5;
      return {
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        color: colors[i % colors.length],
        alpha: 1,
      };
    });

    let frames = 0;
    const tick = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (frames > 36) p.alpha -= 0.032;
        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });

      if (alive && frames < 95) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    };
    requestAnimationFrame(tick);
  };

  // Disparo sutil de confetes nos botões principais do WhatsApp
  document.querySelectorAll('.js-confetti-cta').forEach((btn) => {
    btn.addEventListener('click', () => fireConfetti(btn, 30));
  });

  // 2. Vitrine Interativa ("O que Acompanha") - toggle no toque
  document.querySelectorAll('.kit-item-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('is-active'));
  });

  // 3. Filtro Interativo do Catálogo de Temas
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const themeCards = document.querySelectorAll('.theme-card');

  const filterGallery = (category, activeBtn) => {
    filterButtons.forEach((btn) => {
      btn.classList.remove('btn-push-pink');
      btn.classList.add('btn-push-white');
    });

    if (activeBtn) {
      activeBtn.classList.remove('btn-push-white');
      activeBtn.classList.add('btn-push-pink');
    }

    themeCards.forEach((card) => {
      const show = category === 'all' || card.classList.contains(category);
      card.classList.toggle('is-filtered-out', !show);
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterGallery(btn.dataset.filter || 'all', btn);
    });
  });

  // 4. Efeito 3D Tilt + Reflexo de Brilho nos Cards de Temas (Desktop Hover Only)
  if (supportsHover && !prefersReducedMotion) {
    themeCards.forEach((card) => {
      const glare = card.querySelector('.theme-glare');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 7;
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`;
        if (glare) {
          glare.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
          glare.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      });
    });
  }

  // 5. Parallax GPU 60fps nos Elementos Flutuantes do Hero
  const hero = document.getElementById('hero');
  const floatLayers = document.querySelectorAll('.float-layer');
  if (floatLayers.length && !prefersReducedMotion) {
    let mouseX = 0;
    let mouseY = 0;
    let scrollY = 0;
    let rafPending = false;

    const updateParallax = () => {
      rafPending = false;
      floatLayers.forEach((el) => {
        const speed = parseFloat(el.dataset.speed || '0.15');
        const tx = mouseX * speed * 45;
        const ty = mouseY * speed * 35 - scrollY * speed * 0.45;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      });
    };

    const scheduleParallax = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateParallax);
      }
    };

    if (supportsHover && hero) {
      hero.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;
        scheduleParallax();
      }, { passive: true });
    }

    window.addEventListener('scroll', () => {
      scrollY = window.scrollY;
      scheduleParallax();
    }, { passive: true });
  }

  // 6. Lightbox Modal para Ampliação de Fotos + Confetes
  const modal = document.getElementById('lightboxModal');
  const modalContent = document.getElementById('lightboxContent');
  const modalImg = document.getElementById('lightboxImg');
  const modalTitle = document.getElementById('lightboxTitle');
  const modalBtn = document.getElementById('lightboxBtn');
  const modalCloseBtn = document.getElementById('lightboxCloseBtn');

  const openLightbox = (src, title, triggerEl) => {
    if (!modal || !modalImg || !modalTitle || !modalBtn) return;
    if (!/^images\/[a-zA-Z0-9._-]+$/.test(src)) return;
    modalImg.src = src;
    modalTitle.textContent = title;
    modalBtn.href = `https://wa.me/5565996872050?text=Ol%C3%A1!%20Gostaria%20de%20consultar%20disponibilidade%20para%20o%20tema%20${encodeURIComponent(title)}.`;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    document.getElementById('waMascotWidget')?.classList.add('is-modal-open');
    fireConfetti(triggerEl, 52);
  };

  const closeLightbox = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
    document.getElementById('waMascotWidget')?.classList.remove('is-modal-open');
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.lightboxSrc || '', trigger.dataset.lightboxTitle || '', trigger);
    });
  });

  modal?.addEventListener('click', closeLightbox);
  modalContent?.addEventListener('click', (e) => e.stopPropagation());
  modalCloseBtn?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeLightbox();
    }
  });

  // 7. Animações de Entrada (Fade-up) com IntersectionObserver
  const animatedElements = document.querySelectorAll('section, .clay-card');
  animatedElements.forEach((el) => el.classList.add('fade-up'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  animatedElements.forEach((el) => observer.observe(el));

  // 8. Widget Flutuante Inteligente (Mascote WhatsApp)
  const waWidget = document.getElementById('waMascotWidget');
  const waBubble = document.getElementById('waMascotBubble');
  const waBubbleClose = document.getElementById('waBubbleClose');

  if (waWidget) {
    if (waBubble && waBubbleClose) {
      waBubbleClose.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        waBubble.classList.add('is-dismissed');
      });
      setTimeout(() => waBubble.classList.add('is-dismissed'), 9000);
    }

    const mobileMq = window.matchMedia('(max-width: 767px)');
    const compactTargets = document.querySelectorAll('#temas, #feedbacks');
    const compactVisible = new Set();
    const hideTargets = document.querySelectorAll('#cta-final, footer');
    const hideVisible = new Set();

    const syncWidgetVisibility = () => {
      const isMobile = mobileMq.matches;
      waWidget.classList.toggle('is-compact', isMobile && compactVisible.size > 0);
      waWidget.classList.toggle('is-hidden', isMobile && hideVisible.size > 0);
    };

    if (compactTargets.length) {
      const compactObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) compactVisible.add(entry.target);
            else compactVisible.delete(entry.target);
          });
          syncWidgetVisibility();
        },
        { threshold: 0.18 }
      );
      compactTargets.forEach((el) => compactObserver.observe(el));
    }

    if (hideTargets.length) {
      const hideObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) hideVisible.add(entry.target);
            else hideVisible.delete(entry.target);
          });
          syncWidgetVisibility();
        },
        { threshold: 0.15 }
      );
      hideTargets.forEach((el) => hideObserver.observe(el));
    }

    mobileMq.addEventListener('change', syncWidgetVisibility);
  }
});
