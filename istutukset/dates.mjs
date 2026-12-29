export const today = () => new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Helsinki'});
export function day(year,month,date) {
  const iso = [year,String(month).padStart(2,'0'),String(date).padStart(2,'0')].join('-');
  if (!/^20\d\d-\d\d-\d\d$/.test(iso)) return '';
  const time = new Date(iso+'T12:00Z');
  return !isNaN(time) && time.toISOString().slice(0,10)===iso && iso<=today() ? iso : '';
}
export function readDate(text) {
  const value = String(text).replace(/\s*([./:-])\s*/g,'$1');
  const iso = value.match(/(?:^|\D)(20\d\d)[.\/:_-]?(\d\d)[.\/:_-]?(\d\d)(?!\d)/);
  if (iso) return day(iso[1],iso[2],iso[3]);
  const fi = value.match(/(?:^|\D)(\d{1,2})[./-](\d{1,2})[./-](20\d\d)(?!\d)/);
  return fi ? day(fi[3],fi[2],fi[1]) : '';
}
export function filenameDate(name) {
  const short = name.match(/^(\d\d)(\d\d)(\d\d)\.[a-z0-9]+$/i);
  return short ? day('20'+short[3],short[2],short[1]) : readDate(name);
}

// Emphasise the yellow timestamp of the association's camera before recognition.
export function contrast(pixels, yellow) {
  for (let i=0;i<pixels.length;i+=4) {
    const [r,g,b] = [pixels[i],pixels[i+1],pixels[i+2]];
    const light = yellow ? Math.min(r,g)*.6+(Math.min(r,g)-b)*1.6 : g;
    const value = 255-Math.round(Math.min(255,Math.max(0,(light-110)*2.1)));
    pixels[i]=pixels[i+1]=pixels[i+2]=value;
  }
}
export function chooseDate(exif,stamp,filename) {
  if (exif && stamp && exif!==stamp) return {date:'',message:'Kuvan leima ja kuvaustiedot ovat eri päiviltä. Valitse istutuspäivä itse.'};
  if (exif) return {date:exif,message:'Kuvauspäivä löytyi kuvan tiedoista. Tarkista päivä.'};
  if (stamp) return {date:stamp,message:'Päivä luettiin kuvan leimasta. Tarkista päivä.'};
  if (filename) return {date:filename,message:'Päivä löytyi vain tiedostonimestä. Tarkista päivä.'};
  return {date:'',message:'Päivämäärää ei tunnistettu. Valitse istutuspäivä itse.'};
}
