const view = document.querySelector('#view');
const map = document.querySelector('#biome-map');
const biome = document.querySelector('#biome');
const coords = document.querySelector('#coords');
const scaleBar = document.querySelector('#scale');
const plus = document.querySelector('#plus');
const minus = document.querySelector('#minus');
const jump = document.querySelector('#jump');
const min = -4096, max = 4095, width = 8192, step = 4;
let x = 0, z = 0, zoom = 4;
let pixels, names;
let frame = 0;
const pointers = new Map();
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function pixelsPerBlock() {
  return Math.max(view.clientWidth, view.clientHeight) / width * zoom;
}

function render() {
  frame = 0;
  const k = pixelsPerBlock();
  map.style.width = width * k + 'px';
  map.style.transform = 'translate(' + (min - x) * k + 'px,' + (min - z) * k + 'px)';
  const blockX = Math.floor(x), blockZ = Math.floor(z);
  coords.textContent = 'X ' + blockX + ' · Z ' + blockZ;
  if (pixels && names) {
    const column = Math.floor((blockX - min) / step);
    const row = Math.floor((blockZ - min) / step);
    const [r,g,b] = pixels.getImageData(column, row, 1, 1).data;
    const key = ((r << 16) | (g << 8) | b).toString(16).padStart(6,'0');
    biome.textContent = names[key] || 'Bioma tidak dikenali';
  }
  const blocks = 2 ** Math.ceil(Math.log2(60 / k));
  scaleBar.textContent = blocks + ' blok';
  scaleBar.style.width = blocks * k + 'px';
  plus.disabled = zoom >= 32;
  minus.disabled = zoom <= 1;
}
function redraw() {
  if (!frame) frame = requestAnimationFrame(render);
}
function center(nx, nz) {
  x = clamp(nx, min, max);
  z = clamp(nz, min, max);
  redraw();
}
function magnify(factor, atX = 0, atZ = 0) {
  const old = pixelsPerBlock();
  zoom = clamp(zoom * factor, 1, 32);
  const k = pixelsPerBlock();
  center(x + atX * (1 / old - 1 / k), z + atZ * (1 / old - 1 / k));
}
plus.onclick = () => magnify(2);
minus.onclick = () => magnify(0.5);
document.querySelector('#home').onclick = () => { zoom = 4; center(0, 0); };
jump.onsubmit = event => {
  event.preventDefault();
  center(jump.elements.x.valueAsNumber, jump.elements.z.valueAsNumber);
};

function gesture() {
  const [a,b] = pointers.values();
  if (!b) return {x:a.x, y:a.y, distance:0};
  return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.hypot(a.x-b.x, a.y-b.y)};
}
view.onpointerdown = event => {
  if (event.button !== 0 || event.target.closest('button') || pointers.size >= 2) return;
  view.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  view.classList.add('dragging');
};
view.onpointermove = event => {
  if (!pointers.has(event.pointerId)) return;
  const before = gesture();
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const after = gesture(), k = pixelsPerBlock();
  center(x - (after.x-before.x)/k, z - (after.y-before.y)/k);
  if (before.distance && after.distance) {
    const rect = view.getBoundingClientRect();
    magnify(after.distance/before.distance, after.x-rect.left-rect.width/2, after.y-rect.top-rect.height/2);
  }
};
view.onlostpointercapture = event => {
  pointers.delete(event.pointerId);
  if (!pointers.size) view.classList.remove('dragging');
};
view.addEventListener('wheel', event => {
  if (event.deltaY === 0) return;
  event.preventDefault();
  const rect = view.getBoundingClientRect();
  magnify(event.deltaY < 0 ? 1.25 : 0.8, event.clientX - rect.left - rect.width/2, event.clientY - rect.top - rect.height/2);
}, {passive:false});
view.tabIndex = 0;
view.setAttribute('aria-label','Peta bioma. Gunakan tombol panah untuk menggeser peta.');
view.onkeydown = event => {
  if (event.target !== view) return;
  const offsets = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const delta = offsets[event.key];
  if (!delta) return;
  event.preventDefault();
  center(x + delta[0]*64/pixelsPerBlock(), z + delta[1]*64/pixelsPerBlock());
};
new ResizeObserver(redraw).observe(view);
redraw();
try {
  const [lookup] = await Promise.all([
    fetch('./assets/overworld-biomes.json').then(response => {
      if (!response.ok) throw Error('palette');
      return response.json();
    }),
    map.decode()
  ]);
  names = lookup;
  const canvas = document.createElement('canvas');
  canvas.width = map.naturalWidth;
  canvas.height = map.naturalHeight;
  pixels = canvas.getContext('2d',{willReadFrequently:true});
  pixels.drawImage(map,0,0);
  redraw();
} catch {
  biome.textContent = 'Data bioma gagal dimuat. Muat ulang halaman.';
}
