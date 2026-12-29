'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu'), toggle = one('#toggle');
function showMenu(open) {
  menu.classList.toggle('shown',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? dict.closeMenu : dict.openMenu);
}
toggle.onclick = () => showMenu(!menu.classList.contains('shown'));
document.addEventListener('click',e=>{ if(!toggle.contains(e.target)) showMenu(false) });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('shown')) {
    showMenu(false); toggle.focus();
  }
});
const scene=one('.scene');
const photos=[
  [scene.src,'evening'],['photos/IMG_0364.jpg','boards'],
  ['photos/IMG_0362.jpg','view'],['photos/IMG_0355.jpg','campfire']
];
let n=0;
all('[data-dir]').forEach(button=>button.onclick=()=>{
  n=(n+Number(button.dataset.dir)+photos.length)%photos.length;
  [scene.src,scene.dataset.alt]=photos[n];
  scene.alt=dict[scene.dataset.alt];
  one('#count').textContent='0'+(n+1)+' / 04';
});
const permit=one('#permit'),light=one('#light');
all('dl div').forEach((row,i)=>{
  const price=row.querySelector('dd').textContent;
  all('[data-price="'+i+'"]').forEach(el=>el.textContent=price);
  const option=document.createElement('label'),value=document.createElement('b');
  const radio=document.createElement('input');
  radio.type='radio';
  radio.name='permit';
  radio.value=['adult','youth','rod'][i];
  radio.checked = i === 0;
  radio.addEventListener('change', window.showPermitRow);
  value.textContent=price;
  option.append(radio,row.querySelector('dt span').cloneNode(true),value);
  one('#choices').append(option);
});
all('.buy').forEach(a=>a.onclick=e=>{
  e.preventDefault();permit.showModal();
});
all('.gallery button').forEach(btn=>btn.onclick=()=>{
  const pic=btn.querySelector('img');
  one('#light img').src=pic.src;
  one('#light img').alt=pic.alt;
  one('#light p').textContent=pic.alt+(pic.src.endsWith('air.jpg')?' · © Simo Räsänen (Ximonic), CC BY-SA 4.0':' · © Matti Seise');
  light.showModal();
});
[permit,light].forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{ if(e.target===d && !d.matches(':hover')) d.close() };
});
const regulations = one('#maaraykset');
function revealRules() {
  if (location.hash === '#maaraykset') regulations.open = true;
}
one('#read-all').onclick = () => { regulations.open = true; };
window.addEventListener('hashchange', revealRules);
revealRules();
let closed=[];
window.addEventListener('beforeprint',()=>{closed=all('#saannot details:not([open])');closed.forEach(el=>el.open=true)});
window.addEventListener('afterprint',()=>closed.forEach(el=>el.open=false));
const keepClear = all('.arrival-map, #zone-map, .parking-actions, .event-grid');
function sticky(){
  const overlaps = keepClear.some(section => {
    const box = section.getBoundingClientRect();
    return box.bottom > innerHeight - 80 && box.top < innerHeight;
  });
  one('.fixed').classList.toggle('visible', !overlaps &&
    one('.hero').getBoundingClientRect().bottom < 0 && one('footer').getBoundingClientRect().top > innerHeight);
}
window.addEventListener('scroll',sticky,{passive:true});
window.addEventListener('resize',sticky);
new ResizeObserver(sticky).observe(one('.event-grid'));
sticky();

const language = one('#language');
const languagePicker = one('.language-picker');
const languages = one('#languages');
const languageOptions = all('#languages button');
function showLanguages(open) {
  languages.hidden = !open;
  language.setAttribute('aria-expanded', String(open));
}
language.onclick = () => showLanguages(languages.hidden);
languageOptions.forEach(option => {
  option.onclick = () => {
    setLanguage(option.lang);
    showLanguages(false);
    language.focus({preventScroll:true});
  };
});
function closeLanguagesOutside(event) {
  if (!languages.hidden && !languagePicker.contains(event.target)) showLanguages(false);
}
document.addEventListener('click', closeLanguagesOutside);
document.addEventListener('focusin', closeLanguagesOutside);
languagePicker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !languages.hidden) {
    showLanguages(false);
    language.focus();
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    showMenu(false);
    showLanguages(true);
    const current = languageOptions.indexOf(event.target);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const count = languageOptions.length;
    const next = current === -1 ? (step === 1 ? 0 : count - 1) : (current + step + count) % count;
    languageOptions[next].focus();
  }
});
const checkout = one('#permit a.button');
const fiShop = checkout.href;
let dict;
function setLanguage(lang) {
  if (!Object.hasOwn(window.STORTRASK_I18N,lang)) lang = 'fi';
  dict = window.STORTRASK_I18N[lang];
  const active = languageOptions.find(option => option.lang === lang);
  languageOptions.forEach(option => option.setAttribute('aria-current', String(option === active)));
  language.querySelector('img').src = active.querySelector('img').src;
  language.querySelector('span').textContent = active.textContent;
  language.setAttribute('aria-label', dict.language + ' – ' + active.textContent);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  all('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (key === 'support') el.innerHTML = dict[key];
    else el.textContent = dict[key];
  });
  all('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label',dict[el.dataset.i18nAria]));
  all('[data-alt]').forEach(el => el.alt = dict[el.dataset.alt]);
  checkout.href = lang === 'fi' ? fiShop : lang === 'sv'
    ? 'https://www.kalakortti.com/m_order_s/shopdisplayproducts.asp?id=256&cat=Stortr%E4sk+%2D+Helsingfors/'
    : 'https://www.kalakortti.com/m_order_en/shopdisplayproducts.asp?id=256&cat=Stortr%E4sk+%2D+Helsinki';
  all('[data-fee-link]').forEach(el => el.href = dict.fee_url);
  if (window.updateRouteLabels) window.updateRouteLabels(dict);
  showMenu(false);
  window.updatePond(dict,lang);
  window.showPermitRow();
  try { localStorage.setItem('stortrask-lang',lang); } catch {}
}
let initialLang = 'fi';
try { initialLang = localStorage.getItem('stortrask-lang') || 'fi'; } catch {}
setLanguage(initialLang);
