const root = document.documentElement;
const theme = document.querySelector('#theme');
const language = document.querySelector('#language');
const navigation = document.querySelector('#nav');
const menu = document.querySelector('#nav-toggle');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const labels = [...document.querySelectorAll('[data-en]')];
const persianTitle = document.title;
const description = document.querySelector('meta[name=description]');
const persianDescription = description.content;
labels.forEach(node => node.dataset.fa = node.textContent);

function storeSetting(key, value) {
  try { localStorage.setItem('aa-' + key, value); } catch {}
}
function themeLabel() {
  const dark = root.dataset.theme === 'dark';
  const label = root.lang === 'fa' ? (dark ? 'حالت روز' : 'حالت شب') : (dark ? 'Light mode' : 'Dark mode');
  theme.setAttribute('aria-label', label);
  theme.title = label;
  document.querySelector('meta[name=theme-color]').content = dark ? '#0e1118' : '#ffffff';
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  storeSetting('theme', root.dataset.theme);
  themeLabel();
});

function setLanguage(lang) {
  const fa = lang === 'fa';
  root.lang = lang;
  root.dir = fa ? 'rtl' : 'ltr';
  document.title = fa ? persianTitle : 'Amin Ashoori | AI Engineer';
  description.content = fa ? persianDescription : 'Amin Ashoori, AI engineer working in computer vision and natural language processing. Experience, projects and technical skills.';
  labels.forEach(node => node.textContent = node.dataset[lang]);
  const switchLabel = language.querySelector('span');
  switchLabel.lang = fa ? 'en' : 'fa';
  switchLabel.textContent = fa ? 'EN' : 'فا';
  language.title = fa ? 'English' : 'فارسی';
  language.setAttribute('aria-label', language.title);
  navigation.setAttribute('aria-label', fa ? 'فهرست' : 'Main navigation');
  menu.setAttribute('aria-label', fa ? 'فهرست' : 'Menu');
  themeLabel();
}
setLanguage(root.lang);
language.addEventListener('click', () => {
  const anchor = [...sections].reverse().find(section => section.getBoundingClientRect().top <= navigation.parentElement.offsetHeight + 10);
  const oldTop = anchor?.getBoundingClientRect().top;
  setLanguage(root.lang === 'fa' ? 'en' : 'fa');
  storeSetting('lang', root.lang);
  if (anchor) window.scrollBy({top: anchor.getBoundingClientRect().top - oldTop, behavior:'instant'});
  updateActive();
});

function showMenu(open) {
  navigation.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menu.addEventListener('click', event => {
  const opening = !navigation.classList.contains('visible');
  showMenu(opening);
  if (opening && event.detail === 0) links[0].focus();
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && navigation.classList.contains('visible')) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('visible')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.bar') && navigation.classList.contains('visible')) showMenu(false);
});
const desktop = matchMedia('(min-width:961px)');
desktop.addEventListener('change', () => showMenu(false));

function updateActive() {
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= Math.max(window.innerHeight * .3, 105)) index = i;
  });
  if (window.scrollY + window.innerHeight >= root.scrollHeight - 3) {
    const target = sections.findIndex(section => '#' + section.id === location.hash);
    index = target >= 0 && sections[target].getBoundingClientRect().top >= 0 ? target : sections.length - 1;
  }
  links.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateActive, {passive:true});
window.addEventListener('resize', updateActive);
window.addEventListener('hashchange', updateActive);
window.addEventListener('load', updateActive);
document.getElementById('year').textContent = new Date().getFullYear();
