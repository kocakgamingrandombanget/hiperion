# Hiperion Reborn

Website komunitas Minecraft Bedrock Indonesia. Alamat server adalah `play.hiperion.my.id`, port `19132`. Seluruh gambar, ikon, font, CSS, dan JavaScript disertakan di dalam proyek.

## GitHub Pages

1. Letakkan isi paket di root repositori `kocakgamingrandombanget/hiperion` pada branch `main`. File `index.html` harus terlihat langsung di root.
2. Pada **Settings → Pages**, pilih **Deploy from a branch**, lalu pilih **main** dan **/(root)**. Klik **Save**.
3. Setelah deployment selesai, buka tautan **Visit site** di halaman Pages. Pada konfigurasi domain bawaan, alamatnya adalah `https://kocakgamingrandombanget.github.io/hiperion/`.

Pembaruan pada branch yang dipilih akan diterbitkan oleh GitHub Pages. Proyek ini berjalan langsung sebagai situs statis.

## Pengaturan koneksi

Edit `server-config.js` untuk mengubah nama, alamat, dan port pada dialog serta panduan. Desain identitas Hiperion Reborn ada di `index.html`. Tombol **Buka Minecraft** menggunakan protokol aplikasi Minecraft. Pemain juga dapat menyalin alamat dan memasukkannya secara manual. Atlas menampilkan ilustrasi dimensi Minecraft.

## Pratinjau lokal

Buka `index.html` di browser atau jalankan `python -m http.server 8000` dari root proyek dan buka `http://localhost:8000/`.

## Member dan komunitas

Menu **Portal Member** membuka pendaftaran, dashboard member, dan dashboard admin. Data disimpan di Google Sheet privat milik pengelola. Panduan aktivasi tersedia di [membership](./membership/README.md). Tautan grup WhatsApp ada di bagian **Komunitas** pada beranda.

## Status Bedrock

Website memeriksa alamat dan port di `server-config.js` melalui [MinecraftPinger](https://www.minecraftpinger.com/). Jika layanan pertama belum mengonfirmasi server Bedrock online, website memeriksa [MCSrvStat](https://api.mcsrvstat.us/). Jumlah pemain berasal dari layanan yang mengonfirmasi server online. Label **Tidak terjangkau** hanya muncul jika kedua pemeriksa memberikan hasil negatif. Hasil yang belum pasti menampilkan **Status belum tersedia**. Pengecekan diulang setiap 60 detik selama halaman aktif.
