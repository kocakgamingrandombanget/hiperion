"use strict";

const config = window.SERVER_CONFIG;
const icons = {
  chat: '<path d="M21 11a9 9 0 0 1-13 8l-5 2 1-5a9 9 0 1 1 17-5z"/><path d="M8 9h8m-8 4h5"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V4H4v12h4"/>',
  play: '<path fill="currentColor" stroke="none" d="m6 3 15 9-15 9z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.8 5.6-5.6 2.8 2.8-5.6z"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  server: '<rect x="3" y="3.5" width="18" height="7" rx="1"/><rect x="3" y="13.5" width="18" height="7" rx="1"/><path d="M6 7h1m-1 10h1"/>',
  port: '<path d="M6 3v5m6-5v5M4 8h10v4a5 5 0 0 1-10 0zm5 9v3h9v-5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="1"/><path d="M12 17v4m-5 0h10"/>'
};
function icon(name) {
  return '<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const dimensions = [
  { name: "Overworld", tag: "PERMUKAAN", file: "overworld", tone: "#a9df72", sub: "Hutan, desa, dan pegunungan", intro: "Di sinilah petualangan survival biasanya dimulai. Cari pohon untuk membuat perkakas, lalu siapkan tempat berlindung sebelum malam.", tip: "Bawa tempat tidur dan obor saat menjelajahi daerah baru." },
  { name: "Nether", tag: "DUNIA API", file: "nether", tone: "#f39665", sub: "Lautan lava dan benteng gelap", intro: "Di balik portal obsidian terbentang lautan lava, hutan jamur raksasa, dan benteng yang dihuni Blaze.", tip: "Catat koordinat portal masuk supaya kamu bisa menemukan jalan pulang." },
  { name: "The End", tag: "RUANG HAMPA", file: "end", tone: "#c5a8f3", sub: "Pulau terapung dan menara obsidian", intro: "Pulau-pulau End Stone melayang di atas kehampaan. Di pulau utama, pilar obsidian menjulang di sekitar tempat Ender Dragon terbang.", tip: "Bawa blok cadangan. Jongkoklah ketika membangun jembatan di tepi pulau." }
];
const cards = document.querySelector('#cards');
cards.innerHTML = dimensions.map((d, i) =>
  '<button class="card" data-world="'+i+'" aria-label="Jelajahi '+d.name+'" style="--tone:'+d.tone+'"><div class="card-art"><img src="./assets/'+d.file+'.webp" alt="" loading="lazy" width="600" height="350"><span class="card-tag">'+d.tag+'</span></div><div class="card-bottom"><span><b class="card-name">'+d.name+'</b><span class="card-sub">'+d.sub+'</span></span><span class="detail-icon">'+icon('plus')+'</span></div></button>'
).join('');
document.querySelectorAll('[data-host]').forEach(el => { el.textContent = config.address; });
document.querySelectorAll('[data-port]').forEach(el => { el.textContent = config.port; });
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const toast = document.querySelector('#toast');
let closeToast;
function notify(message) {
  clearTimeout(closeToast);
  (dialog.open ? dialog : document.body).append(toast);
  toast.textContent = message;
  toast.classList.add('show');
  closeToast = setTimeout(() => toast.classList.remove('show'), 2400);
}
function showDialog() {
  if (!dialog.open) dialog.showModal();
}
function openJoin() {
  dialogBody.innerHTML = '<div class="dialog-pad"><div class="kicker"><i></i> KONEKSI SERVER</div><h2 id="dialog-title"></h2><p>Tambahkan server ke Minecraft Bedrock, atau gunakan alamat berikut untuk masuk secara manual.</p><div class="dialog-fields"><div><span>Alamat</span><b data-address></b></div><div><span>Port</span><b data-number></b></div></div><div class="dialog-actions"><a class="primary" id="launch">'+icon('play')+'Buka Minecraft</a><button class="dialog-copy" data-copy>'+icon('copy')+'Salin Alamat</button></div><p class="launch-help" hidden>Jika Minecraft belum terbuka, pilih Play → Servers → Add Server di dalam game lalu masukkan alamat dan port di atas.</p></div>';
  dialogBody.querySelector('h2').textContent = config.name;
  dialogBody.querySelector('[data-address]').textContent = config.address;
  dialogBody.querySelector('[data-number]').textContent = config.port;
  const launch = dialogBody.querySelector('#launch');
  launch.href = 'minecraft://?addExternalServer=' + encodeURIComponent(config.name) + '%7C' + encodeURIComponent(config.address) + ':' + Number(config.port);
  launch.addEventListener('click', () => { dialogBody.querySelector('.launch-help').hidden = false; });
  showDialog();
}
async function copyAddress() {
  try {
    await navigator.clipboard.writeText(config.address);
  } catch {
    const field = document.createElement('textarea');
    field.value = config.address;
    field.style.cssText = 'position:fixed;left:0;bottom:0;opacity:0';
    (dialog.open ? dialog : document.body).append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    if (!copied) {
      openJoin();
      const range = document.createRange();
      range.selectNodeContents(dialogBody.querySelector('[data-address]'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify('Alamat dipilih. Gunakan menu salin perangkatmu.');
      return;
    }
  }
  notify('Alamat server disalin');
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-copy], [data-join], [data-world]');
  if (!button) return;
  if (button.hasAttribute('data-copy')) { copyAddress(); return; }
  if (button.hasAttribute('data-join')) { openJoin(); return; }
  const d = dimensions[Number(button.dataset.world)];
  dialogBody.innerHTML = '<img class="dialog-art" src="./assets/'+d.file+'.webp" alt=""><div class="dialog-pad"><div class="kicker"><i></i> ATLAS DUNIA</div><h2 id="dialog-title">'+d.name+'</h2><p>'+d.intro+'</p><b>Bekal penjelajah</b><p>'+d.tip+'</p></div>';
  showDialog();
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
}});
dialog.addEventListener('close', () => { document.body.append(toast); toast.classList.remove('show'); });
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  menu.innerHTML = icon(open ? 'x' : 'menu');
}
menu.addEventListener('click', event => {
  event.stopPropagation();
  setMenu(!nav.classList.contains('open'));
});
document.addEventListener('click', e => { if (!e.target.closest('.nav-wrap') || e.target.closest('nav a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
const sections = links.map(link => document.querySelector(link.hash));
let navQueued = false;
function updateNav() {
  navQueued = false;
  let current = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < 130) current = i; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
  links.forEach((link, i) => { if (i === current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
}
window.addEventListener('scroll', () => { if (!navQueued) { navQueued=true; requestAnimationFrame(updateNav); } }, {passive:true});
updateNav();
const devices = document.querySelectorAll('[data-device]');
function setGuide(device) {
  const phone = device === 'hp';
  const guide = [
    [phone ? 'Buka Minecraft di HP' : 'Buka Minecraft for Windows', phone ? 'Jalankan Minecraft Bedrock di Android atau iOS, lalu ketuk Main (Play).' : 'Pilih Minecraft for Windows dari Launcher, lalu klik Main (Play).'],
    ['Tambahkan server', 'Di tab Server (Servers), pilih Tambah Server (Add Server). Isi nama ' + config.name + ', alamat ' + config.address + ', dan port ' + config.port + '.'],
    ['Masuk ke dunia', 'Simpan server, pilih ' + config.name + ' dari daftarmu, lalu pilih Bergabung (Join Server).']
  ];
  const list = document.querySelector('#steps');
  list.replaceChildren(...guide.map(([title, body]) => {
    const li = document.createElement('li');
    const strong = document.createElement('strong');
    const span = document.createElement('span');
    strong.textContent = title; span.textContent = body; li.append(strong, span);
    return li;
  }));
  devices.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.device === device)));
}
devices.forEach(btn => btn.addEventListener('click', () => setGuide(btn.dataset.device)));
setGuide('hp');
