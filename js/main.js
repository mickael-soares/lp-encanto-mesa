/**
 * Encanto na Mesa CBA - Lógica Interativa da Landing Page
 * Desenvolvido por: Mickael Soares
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Filtro Interativo do Catálogo de Temas
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const themeCards = document.querySelectorAll('.theme-card');

  const filterGallery = (category, activeBtn) => {
    filterButtons.forEach((btn) => {
      btn.classList.remove('bg-pink-600', 'text-white');
      btn.classList.add('bg-pink-50', 'text-pink-700');
    });

    if (activeBtn) {
      activeBtn.classList.remove('bg-pink-50', 'text-pink-700');
      activeBtn.classList.add('bg-pink-600', 'text-white');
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

  // 2. Lightbox Modal para Ampliação de Fotos
  const modal = document.getElementById('lightboxModal');
  const modalContent = document.getElementById('lightboxContent');
  const modalImg = document.getElementById('lightboxImg');
  const modalTitle = document.getElementById('lightboxTitle');
  const modalBtn = document.getElementById('lightboxBtn');
  const modalCloseBtn = document.getElementById('lightboxCloseBtn');

  const openLightbox = (src, title) => {
    if (!modal || !modalImg || !modalTitle || !modalBtn) return;
    if (!/^images\/[a-zA-Z0-9._-]+$/.test(src)) return;
    modalImg.src = src;
    modalTitle.textContent = title;
    modalBtn.href = `https://wa.me/5565996872050?text=Ol%C3%A1!%20Gostaria%20de%20consultar%20disponibilidade%20para%20o%20tema%20${encodeURIComponent(title)}.`;
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    document.getElementById('waMascotWidget')?.classList.add('is-modal-open');
  };

  const closeLightbox = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
    document.getElementById('waMascotWidget')?.classList.remove('is-modal-open');
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.lightboxSrc || '', trigger.dataset.lightboxTitle || '');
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

  // 3. Animações de Entrada (Fade-up) com IntersectionObserver
  const animatedElements = document.querySelectorAll('section, .theme-card');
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

  // 4. Widget Flutuante Inteligente (Mascote WhatsApp)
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

    const compactTargets = document.querySelectorAll('#temas, #feedbacks');
    const compactVisible = new Set();
    if (compactTargets.length) {
      const compactObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) compactVisible.add(entry.target);
            else compactVisible.delete(entry.target);
          });
          waWidget.classList.toggle('is-compact', compactVisible.size > 0);
        },
        { threshold: 0.18 }
      );
      compactTargets.forEach((el) => compactObserver.observe(el));
    }

    const hideTargets = document.querySelectorAll('#cta-final, footer');
    const hideVisible = new Set();
    if (hideTargets.length) {
      const hideObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) hideVisible.add(entry.target);
            else hideVisible.delete(entry.target);
          });
          waWidget.classList.toggle('is-hidden', hideVisible.size > 0);
        },
        { threshold: 0.15 }
      );
      hideTargets.forEach((el) => hideObserver.observe(el));
    }
  }
});
