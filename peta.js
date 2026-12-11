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
form.addEventListener('submit', event => {
  revision++;
  try {
    input.value = numericSeed(input.value);
    message('');
  } catch (error) {
    event.preventDefault();
    message(error.message, true);
    input.focus();
  }
});
input.addEventListener('input', () => { revision++; message(''); });
document.querySelector('#example').addEventListener('click', () => {
  revision++;
  input.value = '-815682053928111493';
  version.value = '26.70';
  form.requestSubmit();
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
