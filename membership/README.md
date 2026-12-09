# Aktivasi portal Hiperion Reborn

Gunakan akun Google pemilik spreadsheet **Member Hiperion Reborn**. Sheet tetap privat. Portal memverifikasi email melalui kode sekali pakai dan mengendalikan akses di sisi server.

1. Buka spreadsheet tersebut di Google Drive. Pilih **Ekstensi → Apps Script**.
2. Salin isi [Code.gs](./Code.gs) ke file **Code.gs**. Di sebelah **Files**, pilih **+ → HTML**, beri nama **Portal**, lalu salin isi [Portal.html](./Portal.html). Simpan proyek.
3. Di editor, pilih fungsi **setupPortal_**, klik **Run**, dan izinkan akses spreadsheet serta pengiriman kode email. Fungsi ini memeriksa header tab **Members**, mengikat portal ke sheet, dan menjadikan pemilik sheet sebagai admin. Aman dijalankan ulang.
4. Pilih **Deploy → New deployment → Web app**. Pilih **Execute as: Me** dan **Who has access: Anyone**. Klik **Deploy** dan salin URL web app yang berakhir dengan **/exec**. Akses publik ini berlaku untuk halaman masuk. Akses ke daftar member diperiksa untuk setiap permintaan.
5. Isi `memberPortalUrl` di [server-config.js](../server-config.js) dengan URL tersebut dan commit ke `main`. URL ini adalah alamat publik halaman masuk. Atau kirim URL /exec ke pengelola repositori untuk dipasang.
6. Buka **Portal Member** dari beranda. Gunakan email pemilik untuk melihat **Dashboard admin**. Dengan email lain, verifikasi kode, isi gamertag, lalu lihat status pendaftaran di **Dashboard member**.

Satu email dapat membuat satu pendaftaran. Pendaftaran baru berstatus **Menunggu**. Admin dapat mencari, menyetujui, menolak, atau menangguhkan member. Perubahan berlaku untuk keanggotaan komunitas di website. Allowlist dalam game dikelola terpisah.

Kode email berlaku 10 menit, maksimal lima percobaan. Sesi berlaku hingga satu jam dan berakhir di browser saat halaman ditutup atau dimuat ulang. Pengiriman tunduk pada kuota MailApp akun Google. Untuk merilis pembaruan kode di kemudian hari, gunakan **Deploy → Manage deployments → Edit → New version**, agar URL /exec tetap sama.
