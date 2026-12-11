import { numericSeed, seedFromLevel } from './bedrock-seed.js';

const form = document.querySelector('#seed-form');
const input = document.querySelector('#seed');
const version = document.querySelector('#version');
const filePicker = document.querySelector('#level-file');
const feedback = document.querySelector('#feedback');
let revision = 0;

function message(text, error = false) {
  feedback.textContent = text;
  feedback.dataset.error = String(error);
}
function showMap() {
  let seed;
  try { seed = numericSeed(input.value); }
  catch (error) { message(error.message, true); input.focus(); return; }
  const url = new URL('https://mcseeder.com/seed/');
  url.search = new URLSearchParams({seed, version:version.value, edition:'bedrock'}).toString();
  const frame = document.createElement('iframe');
  frame.title = 'Peta interaktif Minecraft Bedrock dari Seeder';
  frame.referrerPolicy = 'no-referrer';
  frame.allowFullscreen = true;
  frame.src = url.href;
  input.value = seed;
  document.querySelector('#map-caption').textContent = 'Bedrock ' + version.value + ' · Seed ' + seed;
  document.querySelector('#map-link').href = url.href;
  document.querySelector('#map-result').hidden = false;
  document.querySelector('#map-host').replaceChildren(frame);
  message('');
  document.querySelector('#map-heading').focus();
}
form.addEventListener('submit', event => { event.preventDefault(); revision++; showMap(); });
input.addEventListener('input', () => { revision++; message(''); });
document.querySelector('#example').addEventListener('click', () => {
  revision++;
  input.value = '-815682053928111493';
  version.value = '26.70';
  showMap();
});
filePicker.addEventListener('change', async () => {
  const file = filePicker.files[0];
  if (!file) return;
  const current = ++revision;
  filePicker.value = '';
  try {
    if (file.size > 16 * 1024 * 1024) throw new Error('Ukuran maksimum level.dat adalah 16 MB.');
    const bytes = await file.arrayBuffer();
    if (current !== revision) return;
    input.value = seedFromLevel(bytes);
    message('Seed terbaca. Pilih versi Bedrock lalu tekan Tampilkan peta.');
  } catch (error) { if (current === revision) message(error.message, true); }
});
