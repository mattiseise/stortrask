import { cp, mkdir, readdir, rm } from 'node:fs/promises';

// Keep server code, tests, credentials and dependency trees out of the web root.
await rm('dist', { recursive: true, force: true });
await mkdir('dist/istutukset/ocr', { recursive: true });
for (const file of await readdir('.')) {
  if (/^(index\.html|saannot\.html|google[0-9a-f]+\.html|[\w-]+\.(css|js|png|jpg|svg)|sitemap\.xml|robots\.txt|llms\.txt|flags|photos|vendor|istutukset)$/.test(file)) {
    await cp(file, 'dist/' + file, { recursive: true });
  }
}
for (const [source, target] of [
  ['exifr/dist/full.esm.mjs','exifr.mjs'], ['exifr/LICENSE','exifr-LICENSE.txt'],
  ['tesseract.js/dist/tesseract.esm.min.js','tesseract.mjs'],
  ['tesseract.js/dist/worker.min.js','worker.min.js'],
  ['tesseract.js/dist/tesseract.min.js.LICENSE.txt','tesseract.min.js.LICENSE.txt'],
  ['tesseract.js/dist/worker.min.js.LICENSE.txt','worker.min.js.LICENSE.txt'],
  ['tesseract.js/LICENSE.md','tesseract-LICENSE.txt'],
  ['tesseract.js-core/LICENSE','core-LICENSE.txt'],
  ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','eng.traineddata.gz'],
  ...['','-simd','-relaxedsimd'].map(suffix => {
    const file = 'tesseract-core' + suffix + '-lstm.wasm.js';
    return ['tesseract.js-core/' + file, file];
  })
]) await cp('node_modules/' + source, 'dist/istutukset/ocr/' + target);
