(() => {
 'use strict';
 const timeline=document.querySelector('.experience-list'), controls=document.querySelector('.experience-controls');
 if(timeline&&controls){controls.hidden=false;const rows=[...timeline.querySelectorAll('[data-experience-topics]')],status=document.querySelector('.experience-status');
  function filter(topic){let count=0;rows.forEach(row=>{row.hidden=topic!=='all'&&!row.dataset.experienceTopics.split(' ').includes(topic);if(!row.hidden)count++;});timeline.querySelectorAll('[data-experience-group]').forEach(group=>group.hidden=![...group.querySelectorAll('[data-experience-topics]')].some(x=>!x.hidden));controls.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.experienceFilter===topic)));const label=controls.querySelector(`[data-experience-filter="${topic}"]`)?.textContent||'All experience';status.textContent=`${count} ${count===1?'entry':'entries'} · ${label}`;}
  controls.addEventListener('click',e=>{const button=e.target.closest('[data-experience-filter]');if(button)filter(button.dataset.experienceFilter);});filter('all');
 }
 const journal = document.querySelector('.journal-stories');
 if (journal) {
  const stories = [...journal.querySelectorAll('[data-journal-story]')];
  const filters = journal.querySelector('.journal-controls');
  const steps = journal.querySelector('.journal-step-controls');
  const status = journal.querySelector('[data-journal-status]');
  let filtered = stories;
  let index = 0;
  let start;

  function show(position) {
   index = (position + filtered.length) % filtered.length;
   const active = filtered[index];
   stories.forEach(story => {
    story.hidden = story !== active;
    story.classList.toggle('is-changing', story === active);
   });
   steps.hidden = filtered.length < 2;
   status.textContent = `${index + 1} of ${filtered.length} · ${active.querySelector('h3').textContent}`;
   journal.dataset.activeStory = active.id;
  }

  function filter(topic, position = 0) {
   filtered = stories.filter(story => topic === 'all' || story.dataset.storyTopic === topic);
   filters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.journalFilter === topic));
   });
   show(position);
  }

  function showHash() {
   const target = stories.findIndex(story => `#${story.id}` === location.hash);
   if (target === -1) return;
   filter('all', target);
   stories[target].scrollIntoView();
  }

  filters.hidden = false;
  filters.addEventListener('click', event => {
   const button = event.target.closest('[data-journal-filter]');
   if (button) filter(button.dataset.journalFilter);
  });
  journal.querySelector('[data-journal-prev]').addEventListener('click', () => show(index - 1));
  journal.querySelector('[data-journal-next]').addEventListener('click', () => show(index + 1));
  journal.addEventListener('keydown', event => {
   if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
   event.preventDefault();
   const focusedImage = event.target.closest('.journal-image');
   show(index + (event.key === 'ArrowRight' ? 1 : -1));
   if (focusedImage || event.target.closest('.journal-story-copy')) {
    filtered[index].querySelector('.photo-link').focus({ preventScroll: true });
   }
  });
  journal.addEventListener('touchstart', event => {
   start = event.touches.length === 1 && event.target.closest('.journal-image') ? event.touches[0] : null;
  }, { passive: true });
  journal.addEventListener('touchcancel', () => { start = null; }, { passive: true });
  journal.addEventListener('touchend', event => {
   if (!start) return;
   const end = event.changedTouches[0];
   const dx = end.clientX - start.clientX;
   const dy = end.clientY - start.clientY;
   start = null;
   if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
    event.preventDefault();
    show(index + (dx < 0 ? 1 : -1));
   }
  });
  show(0);
  showHash();
  addEventListener('hashchange', showHash);
 }
 document.querySelectorAll('[data-reading-toc]').forEach(toc=>{const body=toc.nextElementSibling;if(!body)return;const headings=[...body.querySelectorAll('h2')];if(headings.length<2)return;toc.hidden=false;const label=document.createElement('p');label.textContent='On this page';toc.append(label);headings.forEach((heading,i)=>{if(!heading.id)heading.id=`section-${i+1}`;const link=document.createElement('a');link.href=`#${heading.id}`;link.textContent=heading.textContent;toc.append(link);});});
 const caseBody=document.querySelector('.case-body .prose');
 if(caseBody){const headings=[...caseBody.querySelectorAll('h2')];if(headings.length>3){const nav=document.createElement('nav');nav.className='case-toc';nav.setAttribute('aria-label','In this case');headings.forEach((h,i)=>{if(!h.id)h.id=`case-section-${i+1}`;const link=document.createElement('a');link.href=`#${h.id}`;link.textContent=h.textContent;nav.append(link);});caseBody.prepend(nav);}}
})();
