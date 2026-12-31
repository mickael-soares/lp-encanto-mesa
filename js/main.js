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

  // 3. Carrossel 3D + Filtro Interativo do Catálogo de Temas
  const hasGsap = typeof window.gsap !== 'undefined';
  const carouselStage = document.getElementById('temas-carousel-3d');
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const themeCards = Array.from(document.querySelectorAll('.theme-card'));
  let visibleCards = [...themeCards];
  let activeIdx = 0;

  const prevBtn = carouselStage?.querySelector('[data-carousel-prev]');
  const nextBtn = carouselStage?.querySelector('[data-carousel-next]');
  const dotsWrap = carouselStage?.querySelector('[data-carousel-dots]');

  const getCircularOffset = (index, active, total) => {
    if (total <= 1) return 0;
    let diff = index - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const renderDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    visibleCards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'encanto-carousel3d-dot' + (idx === activeIdx ? ' is-active' : '');
      dot.setAttribute('aria-label', `Ver tema ${idx + 1}`);
      dot.setAttribute('aria-selected', String(idx === activeIdx));
      dot.addEventListener('click', () => goTo(idx));
      dotsWrap.appendChild(dot);
    });
  };

  const carouselTrack = carouselStage?.querySelector('.encanto-carousel3d-track');

  const syncTrackHeight = () => {
    if (!carouselTrack || !visibleCards.length) return;
    let maxHeight = 0;
    visibleCards.forEach((card) => {
      const h = card.offsetHeight;
      if (h > maxHeight) maxHeight = h;
    });
    if (maxHeight > 0) {
      // Reserva espaço extra para o scale(1.04) e sombra inferior do card ativo
      carouselTrack.style.height = `${Math.ceil(maxHeight * 1.05 + 16)}px`;
    }
  };

  const updateCarousel = (instant = false) => {
    syncTrackHeight();
    const total = visibleCards.length;
    const isCompact = window.innerWidth < 640;
    const spreadX = isCompact ? Math.min(window.innerWidth * 0.56, 205) : Math.min(window.innerWidth * 0.25, 290);
    const duration = instant || prefersReducedMotion ? 0 : 0.7;

    visibleCards.forEach((card, idx) => {
      const offset = getCircularOffset(idx, activeIdx, total);
      const abs = Math.abs(offset);
      const isActive = offset === 0;
      card.classList.toggle('is-active', isActive);

      const targetX = offset * spreadX;
      const targetRotateY = prefersReducedMotion ? 0 : offset * -30;
      const targetScale = isActive ? 1.04 : abs === 1 ? 0.83 : 0.68;
      const targetOpacity = isActive ? 1 : abs === 1 ? (isCompact ? 0.35 : 0.78) : abs === 2 && !isCompact ? 0.42 : 0;
      const targetZ = isActive ? 30 : -165 * abs;

      if (hasGsap) {
        gsap.to(card, {
          xPercent: -50,
          x: targetX,
          z: targetZ,
          rotateY: targetRotateY,
          scale: targetScale,
          opacity: targetOpacity,
          zIndex: 30 - abs * 8,
          duration,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      } else {
        card.style.transform = `translate3d(calc(-50% + ${targetX}px), 0, ${targetZ}px) rotateY(${targetRotateY}deg) scale(${targetScale})`;
        card.style.opacity = String(targetOpacity);
        card.style.zIndex = String(30 - abs * 8);
      }
    });

    if (dotsWrap) {
      Array.from(dotsWrap.children).forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === activeIdx);
        dot.setAttribute('aria-selected', String(idx === activeIdx));
      });
    }

    const hideNav = total <= 1;
    prevBtn?.classList.toggle('is-filtered-out', hideNav);
    nextBtn?.classList.toggle('is-filtered-out', hideNav);
  };

  const goTo = (idx) => {
    if (!visibleCards.length) return;
    activeIdx = (idx + visibleCards.length) % visibleCards.length;
    updateCarousel(false);
  };

  const filterGallery = (category, activeBtn) => {
    filterButtons.forEach((btn) => {
      btn.classList.remove('btn-push-pink');
      btn.classList.add('btn-push-white');
    });

    if (activeBtn) {
      activeBtn.classList.remove('btn-push-white');
      activeBtn.classList.add('btn-push-pink');
    }

    visibleCards = [];
    themeCards.forEach((card) => {
      const show = category === 'all' || card.classList.contains(category);
      card.classList.toggle('is-filtered-out', !show);
      if (show) visibleCards.push(card);
    });

    activeIdx = 0;
    renderDots();
    updateCarousel(false);
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterGallery(btn.dataset.filter || 'all', btn);
    });
  });

  themeCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      const idx = visibleCards.indexOf(card);
      if (idx !== -1 && idx !== activeIdx) {
        e.preventDefault();
        e.stopPropagation();
        goTo(idx);
      }
    });
  });

  prevBtn?.addEventListener('click', () => goTo(activeIdx - 1));
  nextBtn?.addEventListener('click', () => goTo(activeIdx + 1));

  if (carouselStage) {
    let touchStartX = 0;
    carouselStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    carouselStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      }
    }, { passive: true });
    window.addEventListener('resize', () => updateCarousel(true));
    renderDots();
    updateCarousel(true);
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

  // 7. Scrollytelling Cinematográfico com GSAP + ScrollTrigger (respeitando prefers-reduced-motion)
  if (hasGsap && !prefersReducedMotion) {
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Barra de progresso no topo
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2
        }
      });
    }

    // Entrada cinematográfica no Hero
    const heroItems = document.querySelectorAll('[data-hero-stagger]');
    const heroMedia = document.querySelector('[data-hero-media]');
    const heroPhoto = heroMedia?.querySelector('img');
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

    if (heroItems.length) {
      heroTl.from(heroItems, {
        y: 42,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        clearProps: 'transform,opacity'
      });
    }

    if (heroMedia) {
      heroTl.from(heroMedia, {
        clipPath: 'inset(12% 8% 12% 8% round 28px)',
        scale: 0.9,
        rotation: -2,
        opacity: 0,
        duration: 1.05,
        clearProps: 'clipPath,opacity'
      }, 0.12);
    }

    if (heroPhoto) {
      heroTl.from(heroPhoto, { scale: 1.18, duration: 1.2, ease: 'power3.out' }, 0.12);
    }

    // Parallax multicamadas no Hero vinculado ao scroll nativo
    if (hero && typeof window.ScrollTrigger !== 'undefined') {
      const heroTextCol = hero.querySelector('.grid > div:first-child');
      if (heroTextCol) {
        gsap.to(heroTextCol, {
          y: -50,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
      if (heroMedia) {
        gsap.to(heroMedia, {
          yPercent: -14,
          scale: 1.05,
          rotation: 1.5,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
      if (heroPhoto) {
        gsap.to(heroPhoto, {
          scale: 1.14,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
    }

    // Reveals marcantes em blocos e títulos
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 48,
        scale: 0.96,
        opacity: 0,
        duration: 0.9,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Reveals 3D escalonados (diferenciais, feedbacks, etc.)
    document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      const items = Array.from(group.children);
      if (!items.length) return;
      gsap.from(items, {
        y: 60,
        rotationX: 12,
        scale: 0.92,
        opacity: 0,
        transformPerspective: 900,
        duration: 0.85,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true
        }
      });
    });

    // Itens do Kit ("O que Acompanha") deslizando da esquerda em cascata
    const kitItems = document.querySelectorAll('#o-que-vem .kit-item-card');
    if (kitItems.length) {
      gsap.from(kitItems, {
        x: -36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: kitItems[0].parentElement,
          start: 'top 85%',
          once: true
        }
      });
    }

    // Carrossel 3D abre em leque ao entrar na tela + autoplay suave
    if (carouselStage && typeof window.ScrollTrigger !== 'undefined') {
      let autoplayTimer = null;
      const stopAutoplay = () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
      };
      const startAutoplay = () => {
        if (autoplayTimer || visibleCards.length <= 1) return;
        autoplayTimer = setInterval(() => goTo(activeIdx + 1), 4600);
      };

      carouselStage.addEventListener('mouseenter', stopAutoplay);
      carouselStage.addEventListener('mouseleave', startAutoplay);
      carouselStage.addEventListener('click', stopAutoplay);
      carouselStage.addEventListener('touchstart', stopAutoplay, { passive: true });

      gsap.set(visibleCards, { xPercent: -50, x: 0, z: -130, rotateY: 0, scale: 0.84, opacity: 0 });
      ScrollTrigger.create({
        trigger: carouselStage,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          updateCarousel(false);
          startAutoplay();
        }
      });
    }
  }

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
