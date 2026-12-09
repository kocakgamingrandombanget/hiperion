// Run setupPortal_ once from the spreadsheet's bound Apps Script editor.
const MEMBER_HEADERS = ['ID Member', 'Email', 'Gamertag', 'Status', 'Terdaftar', 'Diperbarui'];
const MEMBER_STATES = ['Menunggu', 'Aktif', 'Ditolak', 'Ditangguhkan'];

function setupPortal_() {
  return locked_(() => {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    if (!book) throw new Error('Jalankan dari Apps Script yang terikat pada spreadsheet member.');
    const owner = book.getOwner();
    const email = email_(Session.getEffectiveUser().getEmail());
    if (!owner || email !== owner.getEmail().toLowerCase()) throw new Error('Hanya pemilik spreadsheet yang bisa melakukan aktivasi.');
    const tab = book.getSheetByName('Members');
    if (!tab || tab.getRange(1,1,1,6).getDisplayValues()[0].join('|') !== MEMBER_HEADERS.join('|')) throw new Error('Header tab Members tidak sesuai.');
    const props = PropertiesService.getScriptProperties();
    props.setProperties({ BOOK: book.getId(), ADMIN: email, SIGNING_KEY: props.getProperty('SIGNING_KEY') || random_() });
    tab.setFrozenRows(1);
    MailApp.getRemainingDailyQuota();
  });
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Portal')
    .setTitle('Portal Member · Hiperion Reborn')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function locked_(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Portal sedang sibuk. Coba lagi sebentar.');
  try { return work(); } finally { lock.releaseLock(); }
}

function random_() { return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); }

function config_() {
  const props = PropertiesService.getScriptProperties().getProperties();
  if (!props.BOOK || !props.ADMIN || !props.SIGNING_KEY) throw new Error('Portal belum diaktifkan oleh admin.');
  return props;
}

function email_(input) {
  const email = String(input || '').trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email)) throw new Error('Periksa alamat emailmu.');
  return email;
}

function digest_(value, key) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value, key));
}

function requestCode(input) {
  const email = email_(input);
  const cfg = config_();
  const cache = CacheService.getScriptCache();
  const key = digest_('otp/' + email, cfg.SIGNING_KEY);
  const bytes = Utilities.computeHmacSha256Signature(random_(), cfg.SIGNING_KEY);
  const number = bytes.slice(0,4).reduce((n,b) => n * 256 + (b & 255), 0);
  const code = String(number % 100000000).padStart(8, '0');
  const signature = digest_(email + ':' + code, cfg.SIGNING_KEY);
  locked_(() => {
    const props = PropertiesService.getScriptProperties();
    const day = new Date().toISOString().slice(0,10);
    const quota = JSON.parse(props.getProperty('MAIL_BUDGET') || '{}');
    const used = quota.day === day ? quota.count : 0;
    if (cache.get('wait/' + key)) throw new Error('Tunggu satu menit sebelum meminta kode lagi.');
    if (used >= 90 || MailApp.getRemainingDailyQuota() < 1) throw new Error('Kuota email portal habis. Coba lagi besok.');
    props.setProperty('MAIL_BUDGET', JSON.stringify({day, count: used + 1}));
    cache.put('wait/' + key, '1', 60);
    cache.put(key, JSON.stringify({signature, tries: 0, expires: Date.now() + 600000}), 600);
  });
  MailApp.sendEmail({to:email, subject:'Kode masuk Hiperion Reborn', body:'Kode masukmu: ' + code + '\nBerlaku 10 menit untuk portal Hiperion Reborn. Jika kamu tidak memintanya, abaikan email ini.', name:'Hiperion Reborn'});
  return true;
}

function verifyCode(input, code) {
  const email = email_(input);
  if (!/^\d{8}$/.test(String(code))) throw new Error('Masukkan delapan angka dari email.');
  const cfg = config_();
  const key = digest_('otp/' + email, cfg.SIGNING_KEY);
  return locked_(() => {
    const cache = CacheService.getScriptCache();
    const entry = JSON.parse(cache.get(key) || 'null');
    if (!entry || Date.now() >= entry.expires) throw new Error('Kode kedaluwarsa. Minta kode baru.');
    if (entry.signature !== digest_(email + ':' + code, cfg.SIGNING_KEY)) {
      entry.tries += 1;
      if (entry.tries >= 5) cache.remove(key);
      else cache.put(key, JSON.stringify(entry), Math.max(1, Math.ceil((entry.expires - Date.now()) / 1000)));
      throw new Error('Kode tidak cocok.');
    }
    cache.remove(key);
    const token = random_();
    cache.put('session/' + digest_(token,cfg.SIGNING_KEY), email, 3600);
    return token;
  });
}

function identity_(token, adminOnly) {
  const cfg = config_();
  if (!/^[a-f0-9]{64}$/i.test(String(token))) throw new Error('Sesi berakhir. Silakan masuk kembali.');
  const key = 'session/' + digest_(token,cfg.SIGNING_KEY);
  const email = CacheService.getScriptCache().get(key);
  if (!email) throw new Error('Sesi berakhir. Silakan masuk kembali.');
  const admin = email === cfg.ADMIN;
  if (adminOnly && !admin) throw new Error('Akses khusus admin.');
  return {email, admin, key, book:cfg.BOOK};
}

function signOut(token) {
  CacheService.getScriptCache().remove(identity_(token, false).key);
  return true;
}

function registry_(identity) {
  const tab = SpreadsheetApp.openById(identity.book).getSheetByName('Members');
  const size = tab.getLastRow() - 1;
  const rows = size ? tab.getRange(2,1,size,6).getDisplayValues() : [];
  return {tab, rows};
}

function member_(r) {
  return {id:r[0], email:r[1], gamertag:r[2], status:r[3], joined:r[4], updated:r[5]};
}

function getAccount(token) {
  const auth = identity_(token, false);
  const row = registry_(auth).rows.find(r => r[1] === auth.email);
  return {email:auth.email, admin:auth.admin, member:row ? member_(row) : null};
}

function registerMember(token, tag, consent) {
  const auth = identity_(token, false);
  const gamertag = String(tag || '').trim();
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ ]{0,15}(?:#\d{4,5})?$/u.test(gamertag)) throw new Error('Masukkan gamertag Bedrock, termasuk angka setelah # jika ada.');
  if (consent !== true) throw new Error('Persetujuan penyimpanan data diperlukan.');
  return locked_(() => {
    const {tab, rows} = registry_(auth);
    const existing = rows.find(r => r[1] === auth.email);
    if (existing) return member_(existing);
    if (rows.some(r => r[2].normalize('NFKC').toLowerCase() === gamertag.normalize('NFKC').toLowerCase() && r[3] !== 'Ditolak')) throw new Error('Gamertag sudah terdaftar. Hubungi admin jika ini gamertag milikmu.');
    const stamp = new Date().toISOString();
    const row = [Utilities.getUuid(), auth.email, gamertag, 'Menunggu', stamp, stamp];
    tab.getRange(tab.getLastRow()+1,1,1,6).setNumberFormat('@').setValues([row]);
    SpreadsheetApp.flush();
    return member_(row);
  });
}

function listMembers(token, filter, search, page) {
  const auth = identity_(token, true);
  const term = String(search || '').toLowerCase().slice(0,100);
  const all = registry_(auth).rows.filter(r => r[0]);
  const rows = all.filter(r => (!filter || r[3] === filter) && (r[1] + ' ' + r[2]).toLowerCase().includes(term)).reverse();
  const pages = Math.max(1, Math.ceil(rows.length / 25));
  const current = Math.min(pages, Math.max(1, Math.floor(Number(page) || 1)));
  return {total:all.length, pending:all.filter(r => r[3] === 'Menunggu').length, page:current, pages,
    members:rows.slice((current-1)*25,current*25).map(member_)};
}

function setMemberStatus(token, id, expected, next) {
  const auth = identity_(token, true);
  if (!MEMBER_STATES.includes(next)) throw new Error('Status tidak valid.');
  return locked_(() => {
    const {tab, rows} = registry_(auth);
    const index = rows.findIndex(r => r[0] === id);
    if (index < 0 || rows[index][3] !== expected) throw new Error('Data telah berubah. Muat ulang daftar.');
    const row = rows[index];
    if (next !== 'Ditolak' && rows.some(r => r[0] !== id && r[3] !== 'Ditolak' && r[2].normalize('NFKC').toLowerCase() === row[2].normalize('NFKC').toLowerCase())) throw new Error('Gamertag sudah digunakan member lain.');
    tab.getRange(index+2,4,1,3).setValues([[next,row[4],new Date().toISOString()]]);
    SpreadsheetApp.flush();
    return true;
  });
}
