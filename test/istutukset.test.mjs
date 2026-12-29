import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {manageGallery,readGallery,validDate,initial} from '../netlify/lib/gallery.mjs';
import {readDate,filenameDate,chooseDate} from '../istutukset/dates.mjs';

test('photo dates use local calendar days and require valid dates',()=>{
  assert.equal(readDate('2026:09:07 18:02:06'),'2026-09-07');
  assert.equal(readDate('07/09/2026 15:04'),'2026-09-07');
  assert.equal(readDate('31.02.2026'),'');
  assert.equal(readDate('2024-02-29'),'2024-02-29');
  assert.equal(filenameDate('20260907_111501.jpg'),'2026-09-07');
  assert.equal(filenameDate('071226.JPG'),'2026-12-07');
  assert.equal(filenameDate('7376.JPG'),'');
  assert.equal(chooseDate('','','').date,'');
  assert(!validDate('2100-07-14'));
  assert(!validDate('2026-04-31'));
  assert.deepEqual(new Set(readdirSync('photos/istutukset').map(f=>f.slice(0,10))),initial);
});

test('permissions, image validation, duplicates, public list, revocation and removal',async()=>{
  const values = new Map();
  const storage={
    list:async({prefix})=>({blobs:[...values.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}),
    get:async key=>values.get(key)??null,
    set:async(key,data,options)=>{
      if (options.onlyIfNew && values.has(key)) return {modified:false};
      values.set(key,data);return {modified:true};
    },
    delete:async key=>values.delete(key)
  };
  const owner=randomBytes(24).toString('base64url');
  const hash=createHash('sha256').update(owner).digest('hex');
  function request(code,method,query='',body) {
    const headers={'authorization':'Bearer '+code};
    if (Buffer.isBuffer(body)) headers['content-type']='image/jpeg';
    return manageGallery(new Request('https://localhost/?'+query,{method,headers,body}),storage,hash);
  }
  const read=(query='')=>readGallery(new Request('https://localhost/?'+query),storage);
  const bytes=readFileSync('photos/istutukset/2026-06-08.jpg');
  const day='date=2026-06-09';
  assert.equal((await request('','POST',day,bytes)).status,401);
  assert.equal((await request(randomBytes(24).toString('base64url'),'GET')).status,401);
  const {key,id}=await (await request(owner,'POST','action=key','Kuvaaja')).json();
  assert.equal((await request(key,'POST','action=key','Toinen')).status,403);
  assert.equal((await request(key,'POST',day,Buffer.from('no'))).status,400);
  assert.equal((await request(key,'POST','date=2026-06-08',bytes)).status,409);
  assert.equal((await request(key,'POST',day,bytes)).status,201);
  assert.equal((await request(key,'POST',day,bytes)).status,409);
  assert.deepEqual(await (await read()).json(),['2026-06-09']);
  const photo=await read(day);
  assert.equal(photo.headers.get('content-type'),'image/jpeg');
  const jpeg=Buffer.from(await photo.arrayBuffer());
  assert(jpeg.length>1000&&!jpeg.includes('Exif'));
  assert.equal((await request(key,'DELETE',day)).status,403);
  await request(owner,'DELETE','action=key&id='+id);
  assert.equal((await request(key,'GET')).status,401);
  assert.equal((await request(owner,'DELETE',day)).status,200);
  assert.deepEqual(await (await read()).json(),[]);
});
