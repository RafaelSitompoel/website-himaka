# Website HIMAKA

Himpunan Mahasiswa Informatika, Universitas HKBP Nommensen Medan.
HTML, CSS, dan JavaScript dipisah per file dan per tugas. Tidak perlu build atau install; Dashboard Pengurus memakai Bootstrap 5 dan AdminLTE 4 dari CDN, sehingga memerlukan koneksi internet.

## Struktur folder

```
website-himaka/
├── index.html                 Halaman Beranda
├── pages/                     Satu file HTML per halaman
│   ├── profil.html  sejarah.html  kepengurusan.html
│   ├── pengumuman.html  galeri.html  aspirasi.html
│   ├── testimonial.html  faq.html  struktur.html  kegiatan.html
│   └── admin.html             Dashboard pengurus (wajib login)
├── masukmin/index.html        Halaman login pengurus (alamat: /masukmin)
├── partials/                  Bagian yang dipakai semua halaman (cukup edit sekali)
│   ├── header.html            Navbar
│   └── footer.html            Footer (alamat, email, sosial media)
├── css/
│   ├── main.css               Pintu masuk, menggabungkan semua file CSS di bawah
│   ├── base/                  variables.css (WARNA), reset.css, typography.css, utilities.css
│   ├── layout/                header.css, container.css, grid.css, footer.css
│   ├── components/            buttons, cards, announcement, timeline, gallery, forms, accordion
│   └── pages/                 home.css, struktur.css (gaya khusus satu halaman)
├── js/
│   ├── main.js                Jalan di semua halaman: memasang header dan footer
│   ├── config.js              Email tujuan dan pengaturan form
│   ├── data/                  DATA: pengurus, dosen, pengumuman, kegiatan, galeri
│   ├── core/                  utils.js (fungsi bantu), layout.js (pasang header/footer)
│   ├── components/            navbar.js, kartu.js (pembuat kartu)
│   └── pages/                 Satu file JS per halaman yang butuh data/form
└── assets/images/             himaka.png (logo)
```

## Cara menjalankan

Wajib lewat server lokal (bukan klik dua kali), karena header dan footer dimuat dari folder `partials/`.

1. VS Code: File > Open Folder > pilih `website-himaka`.
2. Pasang ekstensi **Live Server** (Ritwick Dey).
3. Klik kanan `index.html` > **Open with Live Server**.

Jika file dibuka langsung tanpa server, muncul peringatan kuning di atas halaman.

## Mau mengubah apa, buka file apa

| Yang diubah | File |
|---|---|
| Warna website | `css/base/variables.css` (`--navy`, `--navy2`, `--accent`) |
| Gaya tombol / kartu / form | `css/components/buttons.css`, `cards.css`, `forms.css` |
| Gaya Beranda (hero, statistik, foto pelantikan) | `css/pages/home.css` |
| Menu navbar | `partials/header.html` |
| Alamat, email, Instagram, Facebook | `partials/footer.html` |
| Nama pengurus (dan fotonya) | `js/data/pengurus.js` |
| Dekan, Kaprodi, 13 dosen (dan fotonya) | `js/data/dosen.js` |
| Akun admin/pengurus | `js/data/admin.js` (atau lewat Dashboard) |
| Pengumuman | `js/data/pengumuman.js` |
| 10 kegiatan | `js/data/kegiatan.js` |
| Galeri | `js/data/galeri.js` |
| Email tujuan aspirasi | `js/config.js` |
| Profil, visi, misi | `pages/profil.html` |
| Sejarah | `pages/sejarah.html` |
| Testimonial, FAQ | `pages/testimonial.html`, `pages/faq.html` |
| Angka "500+ Mahasiswa Aktif" | `index.html` |

## Menambah halaman baru

1. Salin `pages/profil.html` menjadi `pages/namabaru.html`, lalu ubah `<title>`, `data-page="namabaru"`, dan isi `<main>`.
2. Tambahkan link-nya di `partials/header.html` (beri atribut `data-page="namabaru"` agar menunya menyala saat aktif) dan, jika perlu, di `partials/footer.html`.
3. Jika halaman butuh JavaScript, buat `js/pages/namabaru.js` lalu tambahkan `<script type="module" src="../js/pages/namabaru.js"></script>` di akhir halaman.

## Login Admin / Pengurus

Website tetap **terbuka untuk umum** tanpa login. Halaman login tersedia lewat menu **Login Pengurus** atau alamat **`/masukmin/`** (file `masukmin/index.html`).
Setelah login, Anda masuk ke `pages/admin.html`. Untuk kembali ke Dashboard, buka lagi `/masukmin/`.

- Akun bawaan: pengguna `Ridho`, kata sandi `160906` (sandi 6 angka mudah ditebak, sebaiknya segera diganti) lewat Dashboard > Kelola Akun Pengurus > Reset sandi.
- Untuk reset sandi, buka Dashboard > Kelola Akun Pengurus. Akun lokal diperbarui hanya di browser ini; untuk akun bawaan, tempel kode yang dibuat ke `js/data/admin.js` lalu unggah ulang.
- Dari halaman Login Pengurus, klik **Daftar di sini** untuk membuka formulir di `masukmin/register.html`. Akun tersimpan hanya di browser/perangkat tersebut dan tidak disinkronkan ke perangkat lain.
- Dashboard memakai AdminLTE 4 dan Bootstrap 5 dari CDN dengan versi dan hash integritas yang dipatok.
- Di Dashboard, pengurus bisa menambah, mengubah, mengurutkan, dan menghapus Pengumuman, Kegiatan, Kepengurusan, serta Pimpinan & Dosen, lalu klik **Unduh file data**, ganti file di `js/data/`, dan unggah ulang ke hosting.
- Daftar konten bisa dicari dan difilter. Grafik ringkasan menghitung jumlah data pada draf di browser.
- Tombol **Cetak / Simpan PDF** di setiap tab membuka dialog cetak browser; pilih **Save as PDF/Simpan sebagai PDF** untuk menyimpan laporan tab tersebut.
- Profil (nama dan foto) tersimpan lokal di browser. Role **Admin**, **Pengelola Konten**, dan **Hanya Lihat** hanya mengubah menu/tombol yang terlihat; tanpa backend, role ini tidak melindungi data dari akses langsung.
- Kata sandi disimpan sebagai hash PBKDF2-SHA256, sesi habis dalam 30 menit, dan login terkunci 5 menit setelah 5 kali salah.
- Login butuh HTTPS atau Live Server (localhost).

**Batasan (penting):** website ini statis, tidak punya server. Pendaftaran lokal terbuka berarti siapa pun bisa membuat akun Pengelola Konten pada browsernya sendiri. Login dan role hanya pembatas tampilan di browser, bukan keamanan tingkat server.
Kodenya (termasuk hash) bisa dibaca siapa pun, dan perubahan tidak otomatis tersimpan ke website tanpa unggah ulang.
Karena itu pakai kata sandi panjang dan unik. Bila nanti butuh perubahan langsung tanpa unggah ulang atau banyak admin,
sambungkan ke layanan backend seperti Firebase atau Supabase.

## Foto pengurus dan dosen

Kartu pengurus, Dekan, Kaprodi, dan dosen punya kolom `foto`. Jika kosong, tampil ikon orang.
- **Lewat Dashboard** (paling mudah): login, buka tab Kepengurusan atau Pimpinan & Dosen, klik Ubah pada orangnya, pilih foto, Simpan perubahan, lalu Unduh file data dan ganti file di `js/data/`. Foto otomatis dipotong persegi dan diperkecil.
- **Lewat file**: taruh foto di `assets/images/foto/` lalu tulis `foto: "assets/images/foto/ketua.jpg"` di file data.

## Galeri

Galeri berisi album. Klik album membuka jendela berisi foto dan deskripsinya. Album dan isinya diatur di `js/data/galeri.js`
(judul, foto, dan teks deskripsi per bagian). Foto disimpan di `assets/images/galeri/`.
Album dengan lebih dari satu bagian (contoh Seminar Teknologi) tampil dengan tab Bagian 1, Bagian 2, dan seterusnya.

## Form Aspirasi

Aspirasi dikirim otomatis ke **ridhohuta23@gmail.com** lewat layanan FormSubmit (diatur di `js/config.js`).
Pertama kali dipakai, FormSubmit mengirim email aktivasi ke Gmail tersebut. Buka emailnya (cek juga Spam) dan klik tombol aktivasi.
Sebelum itu dilakukan, aspirasi belum akan masuk. Setelah aktif, setiap aspirasi masuk sebagai email baru.
Jika `formEndpoint` dikosongkan, tombol Kirim membuka aplikasi email pengunjung.

## Memasang online (gratis)

Unggah seluruh folder ke Netlify (drag and drop), GitHub Pages, atau Cloudflare Pages.

## Keamanan

- Teks dari pengguna dan dari file data ditampilkan dengan `textContent`, jadi kode berbahaya yang diketik tidak dijalankan.
- Input form dibersihkan, dibatasi panjangnya, ada kolom jebakan bot, dan jeda 30 detik antar kiriman.
- Halaman publik memakai JavaScript lokal; Dashboard Pengurus memuat Bootstrap dan AdminLTE dari jsDelivr dengan hash integritas. Font Google digunakan oleh halaman publik.
- Setelah di-hosting, tambahkan baris ini di `<head>` setiap halaman (atau lewat pengaturan header hosting) untuk Content-Security-Policy:
  `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data:; connect-src 'self' https://formsubmit.co; base-uri 'none'; form-action 'none'">`
- Tidak ada website yang dijamin 100% bebas celah. Pakai HTTPS, aktifkan verifikasi dua langkah di akun hosting, dan jangan simpan kata sandi asli di file website (yang tersimpan hanya hash).
