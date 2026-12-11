// Bedrock level.dat: eight-byte storage header followed by uncompressed little-endian NBT.
export function seedFromLevel(buffer) {
  const view = new DataView(buffer);
  let pos = 8;
  if (view.byteLength < 12 || view.getUint32(4, true) !== view.byteLength - 8) {
    throw new Error('Pilih level.dat dari folder dunia Minecraft Bedrock.');
  }
  function take(bytes) {
    const start = pos;
    if (bytes < 0 || bytes > view.byteLength - start) throw new Error('Isi level.dat tidak lengkap.');
    pos += bytes;
    return start;
  }
  function byte() { return view.getUint8(take(1)); }
  function length() {
    const n = view.getInt32(take(4), true);
    if (n < 0) throw new Error('Panjang data NBT tidak valid.');
    return n;
  }
  function stringBytes() {
    const n = view.getUint16(take(2), true);
    return new Uint8Array(buffer, take(n), n);
  }
  const decoder = new TextDecoder();
  const widths = [0,1,2,4,8,4,8];
  function skip(type, depth) {
    if (depth > 64) throw new Error('Susunan data level.dat terlalu dalam.');
    if (type >= 1 && type <= 6) { take(widths[type]); return; }
    if (type === 7 || type === 11 || type === 12) {
      take(length() * (type === 7 ? 1 : type === 11 ? 4 : 8)); return;
    }
    if (type === 8) { stringBytes(); return; }
    if (type === 9) {
      const item = byte(), n = length();
      if (item >= 1 && item <= 6) { take(n * widths[item]); return; }
      if (n > view.byteLength - pos) throw new Error('Daftar NBT tidak lengkap.');
      for (let i = 0; i < n; i++) skip(item, depth + 1);
      return;
    }
    if (type === 10) {
      for (let child = byte(); child; child = byte()) { stringBytes(); skip(child, depth + 1); }
      return;
    }
    throw new Error('Jenis data NBT tidak didukung.');
  }
  if (byte() !== 10) throw new Error('Format level.dat Bedrock tidak dikenali.');
  stringBytes();
  for (let type = byte(); type; type = byte()) {
    const name = stringBytes();
    if (type === 4 && name.length === 10 && decoder.decode(name) === 'RandomSeed') {
      return view.getBigInt64(take(8), true).toString();
    }
    skip(type, 0);
  }
  throw new Error('RandomSeed tidak ditemukan di level.dat ini.');
}

export function numericSeed(input) {
  const value = input.trim();
  if (!/^[+-]?\d{1,19}$/.test(value)) throw new Error('Gunakan seed berupa bilangan bulat, termasuk tanda minus jika ada.');
  const seed = BigInt(value);
  if (BigInt.asIntN(64, seed) !== seed) throw new Error('Seed berada di luar rentang angka 64-bit Bedrock.');
  return seed.toString();
}
