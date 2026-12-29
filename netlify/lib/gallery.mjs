import {createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import jpeg from 'jpeg-js';
import {getStore} from '@netlify/blobs';
import {ownerDigest} from './owner.mjs';

export const initial = new Set([
  '2026-06-08','2026-06-23','2026-08-18','2026-09-07',
  '2026-09-29','2026-10-21','2026-11-18','2026-12-07'
]);
export function galleryStore() {
  return getStore({name:'stortrask-istutukset',region:'eu-central-1',consistency:'strong'});
}
const datePattern = /^20\d\d-\d\d-\d\d$/;
export function validDate(day) {
  if (!datePattern.test(day)) return false;
  const stamp = new Date(day + 'T12:00:00Z');
  return !isNaN(stamp) && stamp.toISOString().slice(0,10) === day &&
    day <= new Date().toLocaleDateString('sv-SE', {timeZone:'Europe/Helsinki'});
}

const noCache = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply = (data,status=200) => Response.json(data,{status,headers:noCache});
const fail = (status,error) => reply({error},status);
const digest = value => createHash('sha256').update(value).digest('hex');
async function dates(store) {
  const {blobs} = await store.list({prefix:'photos/'});
  return blobs.map(({key})=>key.slice(7)).filter(validDate).sort().reverse();
}

export async function readGallery(request,store) {
  if (request.method !== 'GET') return fail(405,'Vain luku.');
  const headers = {...noCache,'Access-Control-Allow-Origin':'*'};
  const date = new URL(request.url).searchParams.get('date');
  if (date === null) return Response.json(await dates(store),{headers});
  if (!validDate(date)) return fail(400,'Virheellinen päivämäärä.');
  const photo = await store.get('photos/'+date,{type:'arrayBuffer'});
  if (!photo) return fail(404,'Kuvaa ei löytynyt.');
  return new Response(photo,{headers:{...headers,'Content-Type':'image/jpeg','Cache-Control':'public, max-age=300'}});
}

// Staff codes can publish only. Each is independently revocable. Never log codes.
export async function manageGallery(request,store,owner=ownerDigest) {
  const code = /^Bearer ([a-zA-Z0-9_-]{32})$/.exec(request.headers.get('authorization')||'')?.[1];
  if (!code) return fail(401,'Tarkista julkaisukoodi.');
  const hash = digest(code);
  const admin = timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(owner,'hex'));
  if (!admin && !await store.get('keys/'+hash)) return fail(401,'Koodi ei ole voimassa.');
  const params = new URL(request.url).searchParams;
  const action = params.get('action') || 'photo';
  const date = params.get('date');
  if (request.method === 'GET') {
    const keys = [];
    if (admin) {
      const {blobs} = await store.list({prefix:'keys/'});
      for (const {key} of blobs) {
        const name = await store.get(key,{type:'text'});
        if (name) keys.push({id:key.slice(5),name});
      }
    }
    return reply({admin,keys,dates:await dates(store),initial:[...initial]});
  }
  if (action === 'key') {
    if (!admin) return fail(403,'Vain ylläpitäjälle.');
    if (request.method === 'POST') {
      const name = (await request.text()).trim();
      if (!name || name.length>48 || /[\u0000-\u001f]/.test(name)) return fail(400,'Anna koodille lyhyt nimi.');
      const key = randomBytes(24).toString('base64url');
      const id = digest(key);
      await store.set('keys/'+id,name,{onlyIfNew:true});
      return reply({key,id,name},201);
    }
    const id = params.get('id');
    if (request.method==='DELETE' && /^[a-f0-9]{64}$/.test(id)) {
      await store.delete('keys/'+id);
      return reply({removed:true});
    }
    return fail(400,'Tarkista toiminto.');
  }
  if (action!=='photo' || !validDate(date)) return fail(400,'Tarkista istutuspäivä.');
  if (initial.has(date)) return fail(409,'Tämän päivän kuva on jo aikajanalla.');
  const path = 'photos/'+date;
  if (request.method==='DELETE') {
    if (!admin) return fail(403,'Vain ylläpitäjälle.');
    await store.delete(path);
    return reply({removed:true});
  }
  if (request.method!=='POST') return fail(405,'Tarkista toiminto.');
  if (request.headers.get('content-type')!=='image/jpeg') return fail(415,'Valitse valokuva.');
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > 2000000) return fail(413,'Kuva on liian suuri.');
  let clean;
  try {
    const decoded = jpeg.decode(bytes,{useTArray:true,maxResolutionInMP:2,maxMemoryUsageInMB:96,tolerantDecoding:false});
    if (Math.max(decoded.width,decoded.height)>1600 || Math.min(decoded.width,decoded.height)<80) throw Error();
    // Only pixels are persisted. Do not copy client EXIF, comments or location data.
    clean = jpeg.encode({data:decoded.data,width:decoded.width,height:decoded.height},88).data;
  } catch {
    return fail(400,'Kuvaa ei voitu lukea. Kokeile toista kuvaa.');
  }
  const {modified} = await store.set(path, new Uint8Array(clean).buffer, {onlyIfNew:true});
  return modified ? reply({date},201) : fail(409,'Tälle päivälle on jo julkaistu kuva.');
}
