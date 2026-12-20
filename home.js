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
  const title = group.querySelector('h3');
  const option = new Option(title.textContent, group.dataset.topic);
  option.dataset.zh = title.dataset.zh;
  topic.add(option);
}
for (const value of [...new Set(papers.map(p => p.dataset.year))].sort().reverse()) {
  year.add(new Option(value, value));
}
// Keep original English titles searchable even when Chinese is selected.
const searchable = new Map(papers.map(paper => [
  paper, (paper.textContent + ' ' + paper.querySelector('h4 span').dataset.zh).toLowerCase()
]));
const languages = document.querySelector('.languages');
const localized = [...document.querySelectorAll('[data-zh], [data-label]')].map(node => {
  const attribute = node.hasAttribute('data-label') ? 'aria-label'
    : node.tagName === 'META' ? 'content' : null;
  return {
    node, attribute,
    en: attribute ? node.getAttribute(attribute) : node.textContent,
    zh: node.dataset.label ?? node.dataset.zh
  };
});
function setLanguage(lang) {
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  for (const item of localized) {
    if (item.attribute) item.node.setAttribute(item.attribute, item[lang]);
    else item.node.textContent = item[lang];
  }
  search.placeholder = search.getAttribute('aria-label');
  for (const button of languages.children) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }
  filter();
}
for (const button of languages.children) {
  button.onclick = () => {
    const lang = button.dataset.lang;
    setLanguage(lang);
    try { localStorage.setItem('home-language', lang); } catch {}
  };
}
let preferred;
try { preferred = localStorage.getItem('home-language'); } catch {}
setLanguage(preferred === 'en' || preferred === 'zh' ? preferred
  : navigator.language.startsWith('zh') ? 'zh' : 'en');
languages.hidden = false;

function filter() {
  const q = search.value.trim().toLowerCase();
  let count = 0;
  for (const group of groups) {
    const inTopic = !topic.value || topic.value === group.dataset.topic;
    let matches = 0;
    for (const paper of group.querySelectorAll('article')) {
      paper.hidden = !inTopic || (role.value && role.value !== paper.dataset.role)
        || (year.value && year.value !== paper.dataset.year)
        || !searchable.get(paper).includes(q);
      if (!paper.hidden) matches++;
    }
    group.hidden = !matches;
    count += matches;
  }
  reset.hidden = !(q || topic.value || role.value || year.value);
  const zh = root.lang === 'zh-CN';
  if (reset.hidden) result.textContent = '';
  else if (count) result.textContent = zh
    ? '匹配 ' + count + ' 篇，共 ' + papers.length + ' 篇'
    : count + ' of ' + papers.length + ' publications';
  else result.textContent = zh ? '没有匹配的论文，请更换关键词或重置筛选。'
    : 'No matching publications. Try another search or reset the filters.';
}
filters.oninput = filter;
reset.onclick = () => {
  search.value = topic.value = role.value = year.value = '';
  filter();
  search.focus();
};
filters.hidden = false;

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
