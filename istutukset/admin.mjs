import {today} from './dates.mjs';
import {inspect} from './detect.mjs';

const $ = id => document.getElementById(id);
const endpoint = '/.netlify/functions/julkaise-istutus';
const fullDate = date => new Intl.DateTimeFormat('fi-FI',{timeZone:'UTC'}).format(new Date(date));
let token, account, upload, busy=false, job=0, manual=false;
function error(message='') {
  $('error').textContent=message;
  $('error').hidden=!message;
}
async function request(query='',options={}) {
  const response=await fetch(endpoint+query, {
    ...options, headers:{Authorization:'Bearer '+token}, cache:'no-store',redirect:'error'
  });
  const result=await response.json().catch(()=>({}));
  if (!response.ok) throw Error(result.error || (response.status===429 ? 'Odota hetki ennen uutta yritystä.' : 'Yhteys ei onnistunut. Yritä uudelleen.'));
  return result;
}
function action(button,task) {
  return async event=>{
    event.preventDefault();
    error();
    button.disabled=true;
    try { await task(); } catch (e) { error(e.message); }
    finally { button.disabled=false; }
  };
}
$('login').onsubmit=action($('login').querySelector('button'),async()=>{
  token=$('code').value.trim();
  account=await request();
  $('code').value='';
  $('sign').hidden=true;
  $('panel').hidden=false;
  $('logout').hidden=false;
  $('rights').hidden=!account.admin;
  $('date').max=today();
  render();
});
$('logout').onclick=()=>location.reload();
window.addEventListener('pageshow',event=>{
  if (event.persisted && token) location.reload();
});
function check() {
  const date=$('date').value;
  const duplicate=account && [...account.initial,...account.dates].includes(date);
  $('match').textContent=duplicate?'Tälle päivälle on jo julkaistu istutus.':(date && !$('date').validity.valid?'Tarkista istutuspäivä.':'');
  $('submit').disabled=busy || !upload || duplicate || !$('date').validity.valid;
}
$('date').oninput=()=>{ manual=true; check(); };

async function prepare(file) {
  if(file.size>35*1024*1024) throw Error('Valitse enintään 35 Mt:n kuva.');
  const url=URL.createObjectURL(file);
  const image=new Image();
  image.src=url;
  try {
    await image.decode();
    const scale=Math.min(1,1280/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(image.naturalWidth*scale);
    canvas.height=Math.round(image.naturalHeight*scale);
    if(Math.min(canvas.width,canvas.height)<80) throw Error();
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    return canvas;
  } catch { throw Error('Kuva ei auennut. Kokeile JPG- tai PNG-kuvaa.'); }
  finally { URL.revokeObjectURL(url); }
}
function reset() {
  job++;
  upload=null;
  manual=false;
  $('upload').reset();
  if ($('preview').src) URL.revokeObjectURL($('preview').src);
  $('preview').removeAttribute('src');
  $('preview').hidden=true;
  $('choose').textContent='＋ Valitse kuva tai ota uusi kuva';
  $('hint').textContent='Voit valita seuraavan kuvan.';
  check();
}
$('image').onchange=async()=>{
  const file=$('image').files[0];
  if (!file) return;
  reset();
  const id=job;
  error();
  $('done').hidden=true;
  const status=text=>{ if(job===id && !manual) $('hint').textContent=text; };
  status('Luetaan kuvan tietoja…');
  try {
    const canvas=await prepare(file);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.91));
    if (job!==id) return;
    if(!blob || blob.size>2000000) throw Error('Valitse pienempi kuva.');
    upload=blob;
    $('preview').src=URL.createObjectURL(blob);
    $('preview').hidden=false;
    $('choose').textContent='Vaihda kuva';
    check();
    const result=await inspect(file,canvas,status);
    if (job!==id || manual) return;
    $('date').value=result.date;
    status(result.message);
    check();
  } catch (e) { if (job===id) { status('Valitse kuva uudelleen.'); error(e.message); } }
};
$('date').addEventListener('input',()=>{ $('hint').textContent='Tarkista valitsemasi päivä ennen julkaisua.'; });
$('upload').onsubmit=async event=>{
  event.preventDefault();
  check();
  if ($('submit').disabled) return;
  const date=$('date').value;
  busy=true;
  job++;
  error();
  check();
  $('image').disabled=$('date').disabled=true;
  $('submit').textContent='Julkaistaan…';
  try {
    await request('?date='+date,{method:'POST',body:upload});
    account.dates.push(date);
    render();
    reset();
    $('done').textContent='Istutus '+fullDate(date)+' julkaistiin molemmilla sivuilla.';
    $('done').hidden=false;
    $('done').scrollIntoView({block:'nearest'});
  } catch (e) { error(e.message); }
  finally {
    busy=false;
    $('image').disabled=$('date').disabled=false;
    $('submit').textContent='Julkaise istutus';
    check();
  }
};
function removeButton(title,question,remove) {
  const btn=document.createElement('button');
  btn.className='secondary';
  btn.textContent=title;
  btn.onclick=action(btn,async()=>{if(confirm(question)) await remove();});
  return btn;
}
function render() {
  $('dates').replaceChildren();
  for(const date of [...account.dates,...account.initial].sort().reverse()){
    const item=document.createElement('li');
    const link=document.createElement('a');
    const img=document.createElement('img');
    const original=account.initial.includes(date);
    link.href=original?'/photos/istutukset/'+date+'.jpg':'/.netlify/functions/istutukset?date='+date;
    link.target='_blank';
    link.rel='noopener';
    img.alt='';
    img.loading='lazy';
    img.src=link.href;
    link.append(img,fullDate(date));
    item.append(link);
    if(account.admin && !original) item.append(removeButton('Poista','Poistetaanko '+fullDate(date)+' ja sen kuva molemmilta sivuilta?',async()=>{
      await request('?date='+date,{method:'DELETE'});
      account.dates=account.dates.filter(d=>d!==date);
      $('done').hidden=true;
      render();check();
    }));
    $('dates').append(item);
  }
  $('keys').replaceChildren();
  for(const {id,name} of account.keys){
    const row=document.createElement('li');
    const label=document.createElement('span');
    label.textContent=name;
    row.append(label,removeButton('Peru oikeus','Perutaanko julkaisuoikeus käyttäjältä '+name+'?',async()=>{
      await request('?action=key&id='+id,{method:'DELETE'});
      account.keys=account.keys.filter(k=>k.id!==id);
      $('created').hidden=true;
      $('new-code').textContent='';
      render();
    }));
    $('keys').append(row);
  }
}
$('issue').onsubmit=action($('issue').querySelector('button'),async()=>{
  const {name,id,key}=await request('?action=key',{method:'POST',body:$('name').value.trim()});
  $('name').value='';
  account.keys.unshift({name,id});
  $('created').hidden=false;
  $('new-code').textContent=key;
  $('copy').textContent='Kopioi osoite ja koodi';
  render();
});
$('copy').onclick=action($('copy'),async()=>{
  await navigator.clipboard.writeText('Storträskin istutuskuvat\n'+location.origin+'/istutukset/\nJulkaisukoodisi on '+$('new-code').textContent);
  $('copy').textContent='Kopioitu';
});
