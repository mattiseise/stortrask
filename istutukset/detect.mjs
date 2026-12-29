import {readDate,filenameDate,contrast,chooseDate} from './dates.mjs';

export async function inspect(file, canvas, status) {
  let exif = '',stamp = '';
  try {
    const {parse} = await import('./ocr/exifr.mjs');
    const data = await parse(file,{pick:['DateTimeOriginal','CreateDate'],reviveValues:false});
    exif = readDate(data?.DateTimeOriginal) || readDate(data?.CreateDate);
  } catch { /* Some messaging services strip EXIF. */ }
  if (!exif) {
    status('Etsitään päiväleimaa kuvasta…');
    try { stamp = await recognizeStamp(canvas); } catch { /* Manual date entry stays available. */ }
  }
  return chooseDate(exif,stamp,filenameDate(file.name));
}

function crop(canvas, x, y, w, h, yellow) {
  const temp = document.createElement('canvas');
  temp.width = Math.round(canvas.width*w);
  temp.height = Math.round(canvas.height*h);
  const c = temp.getContext('2d');
  c.drawImage(canvas,-Math.round(canvas.width*x),-Math.round(canvas.height*y));
  const data = c.getImageData(0,0,temp.width,temp.height);
  contrast(data.data,yellow);
  c.putImageData(data,0,0);
  const big = document.createElement('canvas');
  big.width = 1134;
  big.height = Math.min(1150,Math.round(temp.height*big.width/temp.width));
  const ctx=big.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(temp,0,0,big.width,big.height);
  return big;
}
async function recognizeStamp(canvas) {
  const {default:Tesseract} = await import('./ocr/tesseract.mjs');
  const root = new URL('./ocr/',import.meta.url).href;
  const worker = await Tesseract.createWorker('eng',1,{
    workerPath:root+'worker.min.js',corePath:root,langPath:root,workerBlobURL:false
  });
  try {
    await worker.setParameters({tessedit_char_whitelist:'0123456789./-: ',user_defined_dpi:'150'});
    return await scan(canvas,worker);
  } finally { await worker.terminate(); }
}

export async function scan(canvas,worker) {
    const found = new Map();
    for (const [x,y,w,h,mode,yellow] of [
      [.66,.8222,.315,.07556,'7',true], [.66,.8222,.315,.07556,'7',false],
      [.43,.71,.57,.29,'11',true], [.43,.71,.57,.29,'11',false],
      [0,.71,.57,.29,'11',false]
    ]) {
      await worker.setParameters({tessedit_pageseg_mode:mode});
      const {data} = await worker.recognize(crop(canvas,x,y,w,h,yellow));
      const date=readDate(data.text);
      if (!date) continue;
      found.set(date,(found.get(date)||0)+1);
      if (found.size>1) return '';
      if (data.confidence>=55 || found.get(date)>1) return date;
    }
    return '';
}
