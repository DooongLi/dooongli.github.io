const root = document.documentElement;
const theme = document.querySelector('#theme');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-pressed', String(dark));
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  syncTheme();
};
syncTheme();
theme.hidden = false;

const archive = document.querySelector('#publications');
const filters = archive.querySelector('.filters');
const search = filters.querySelector('input');
const topic = filters.querySelector('#topic');
const role = filters.querySelector('#role');
const year = filters.querySelector('#year');
const reset = filters.querySelector('#reset');
const result = archive.querySelector('#result');
const groups = [...archive.querySelectorAll('.group')];
const papers = [...archive.querySelectorAll('article')];

for (const group of groups) {
  topic.add(new Option(group.querySelector('h3').textContent, group.dataset.topic));
}
for (const value of [...new Set(papers.map(p => p.dataset.year))].sort().reverse()) {
  year.add(new Option(value, value));
}
function filter() {
  const q = search.value.trim().toLowerCase();
  let count = 0;
  for (const group of groups) {
    const inTopic = !topic.value || topic.value === group.dataset.topic;
    let matches = 0;
    for (const paper of group.querySelectorAll('article')) {
      paper.hidden = !inTopic || (role.value && role.value !== paper.dataset.role)
        || (year.value && year.value !== paper.dataset.year)
        || !paper.textContent.toLowerCase().includes(q);
      if (!paper.hidden) matches++;
    }
    group.hidden = !matches;
    count += matches;
  }
  reset.hidden = !(q || topic.value || role.value || year.value);
  result.textContent = reset.hidden ? '' : count ? count + ' of ' + papers.length + ' publications' : 'No matching publications. Try another search or reset the filters.';
}
filters.oninput = filter;
reset.onclick = () => {
  search.value = topic.value = role.value = year.value = '';
  filter();
  search.focus();
};
filters.hidden = false;
filter();

// Open before the browser scrolls to the fragment, even on repeated clicks.
for (const link of document.querySelectorAll('a[href="#publications"]')) {
  link.addEventListener('click', () => { archive.open = true; });
}
function followFragment() {
  if (location.hash === '#publications') archive.open = true;
}
window.addEventListener('hashchange', followFragment);
followFragment();
archive.addEventListener('toggle', () => {
  if (!archive.open && location.hash === '#publications') {
    history.replaceState(null, '', location.pathname + location.search);
  }
});
