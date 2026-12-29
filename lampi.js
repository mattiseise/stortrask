'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu'), toggle = one('#toggle');
function showMenu(open) {
  menu.classList.toggle('shown',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Sulje valikko':'Avaa valikko');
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
  [scene.src,scene.alt],['photos/IMG_0364.jpg','Rannan pitkospuut'],
  ['photos/IMG_0362.jpg','Näkymä Storträskille'],['photos/IMG_0355.jpg','Lammen tulipaikka']
];
let n=0;
all('[data-dir]').forEach(button=>button.onclick=()=>{
  n=(n+Number(button.dataset.dir)+photos.length)%photos.length;
  [scene.src,scene.alt]=photos[n];
  one('#count').textContent='0'+(n+1)+' / 04';
});
const permit=one('#permit'),light=one('#light');
all('dl div').forEach((row,i)=>{
  const price=row.querySelector('dd').textContent;
  all('[data-price="'+i+'"]').forEach(el=>el.textContent=price);
  const option=document.createElement('div'),value=document.createElement('b');
  value.textContent=price;
  option.append(row.querySelector('dt').firstChild.textContent,value);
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
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{ if(e.target===d && !d.matches(':hover')) d.close() };
});
let closed=[];
window.addEventListener('beforeprint',()=>{closed=all('#saannot details:not([open])');closed.forEach(el=>el.open=true)});
window.addEventListener('afterprint',()=>closed.forEach(el=>el.open=false));
function sticky(){
  one('.fixed').classList.toggle('visible',one('.hero').getBoundingClientRect().bottom<0 && one('footer').getBoundingClientRect().top>innerHeight);
}
window.addEventListener('scroll',sticky,{passive:true});
window.addEventListener('resize',sticky);
sticky();
