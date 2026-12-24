const form = document.querySelector('.archive-tools');
const rows = [...document.querySelectorAll('.archive-row')];
const statusLine = document.querySelector('.archive-status');
const { query, year, topic } = form.elements;

function filterArchive() {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const row of rows) {
    const text = (row.textContent + ' ' + row.dataset.search).toLowerCase();
    row.hidden = (year.value && year.value !== row.dataset.year) ||
      (topic.value && topic.value !== row.dataset.topic) ||
      !words.every(word => text.includes(word));
    if (!row.hidden) count++;
  }
  statusLine.textContent = count
    ? count + (count === 1 ? ' story' : ' stories') + ', newest first'
    : 'No stories found. Try a different phrase or clear the filters.';
  const url = new URL(location.href);
  for (const [key, value] of new FormData(form)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  for (const control of [query, year, topic]) {
    control.value = params.get(control.name) || '';
  }
  filterArchive();
}

form.hidden = false;
form.addEventListener('submit', event => {
  event.preventDefault();
  filterArchive();
});
form.addEventListener('input', filterArchive);
form.addEventListener('reset', () => requestAnimationFrame(filterArchive));
window.addEventListener('pageshow', restoreFilters);
restoreFilters();
