(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const mobile = matchMedia('(max-width: 767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const filters = document.querySelector('.filter-bar');
  if (filters) {
    filters.hidden = false;
    const cards = [...document.querySelectorAll('.project-card')];
    const status = document.querySelector('.filter-status');
    filters.addEventListener('click', e => {
      const button = e.target.closest('[data-filter]'); if (!button) return;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      let count = 0;
      cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && !card.dataset.categories.split(' ').includes(button.dataset.filter); if (!card.hidden) count++; });
      status.textContent = `${count} ${count === 1 ? 'project' : 'projects'} · ${button.textContent}`;
    });
  }

  const dialog = document.querySelector('.lightbox');
  if (typeof dialog?.showModal === 'function') {
    const image = dialog.querySelector('.lightbox-image');
    const title = dialog.querySelector('#lightbox-title');
    const caption = dialog.querySelector('.lightbox-caption');
    const steps = dialog.querySelector('.lightbox-steps');
    const count = dialog.querySelector('[data-photo-count]');
    const close = dialog.querySelector('.lightbox-close');
    let opener, links, index;

    function show(position) {
      index = (position + links.length) % links.length;
      const link = links[index];
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      title.textContent = link.dataset.title;
      caption.textContent = link.dataset.caption;
      count.textContent = `${index + 1} of ${links.length}`;
    }

    document.querySelectorAll('[data-lightbox]').forEach(link => link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const deck = link.closest('[data-journal-deck]');
      const gallery = link.closest('.gallery, [data-photo-sequence]');
      if (deck) {
        const active = link.closest('[data-journal-story]');
        const topic = deck.parentElement.querySelector('[data-journal-filter][aria-pressed="true"]').dataset.journalFilter;
        links = [...deck.querySelectorAll('[data-journal-story]')].filter(story => topic === 'all' || story.dataset.storyTopic === active.dataset.storyTopic)
          .map(story => story.querySelector('[data-lightbox]'));
      } else {
        links = gallery ? [...gallery.querySelectorAll('[data-lightbox]')] : [link];
      }
      show(links.indexOf(link));
      steps.hidden = links.length < 2;
      dialog.showModal();
      document.body.classList.add('modal-open');
    }));
    close.addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-photo-prev]').addEventListener('click', () => show(index - 1));
    dialog.querySelector('[data-photo-next]').addEventListener('click', () => show(index + 1));
    let start;
    image.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    image.addEventListener('touchend', event => {
      if (!start || links.length < 2 || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      opener?.focus();
    });
  }

  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .4 });
    reveals.forEach(element => observer.observe(element));
  } else reveals.forEach(element => element.classList.add('is-visible'));

  const scrollImages = [...document.querySelectorAll('[data-scroll-image]')];
  const stories = [...document.querySelectorAll('[data-story]')];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let scheduled = false;
  function updateScroll() {
    scheduled = false;
    header.classList.toggle('is-scrolled', scrollY > 8);
    scrollImages.forEach(frame => {
      const img = frame.querySelector('img');
      if (reduced.matches) { img.style.removeProperty('transform'); return; }
      const rect = frame.getBoundingClientRect();
      if (rect.top > innerHeight || rect.bottom < 0) return;
      const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
      const amplitude = mobile.matches ? 10 : 28;
      img.style.transform = `translate3d(0,${((.5 - progress) * amplitude).toFixed(2)}px,0) scale(${(1.035 - progress * .035).toFixed(4)})`;
    });
    stories.forEach(story => {
      const steps = [...story.querySelectorAll('[data-step]')];
      let active = 0, nearest = Infinity;
      steps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - innerHeight * .5);
        if (distance < nearest) { nearest = distance; active = index; }
      });
      story.dataset.active = String(active);
      story.querySelectorAll('[data-frame]').forEach((frame, index) => {
        frame.classList.toggle('is-current', index === active);
        frame.setAttribute('aria-hidden', String(index !== active));
      });
    });
  }
  function scheduleScroll() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll, { passive: true });
  reduced.addEventListener('change', scheduleScroll);
  updateScroll();
})();
