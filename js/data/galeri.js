/* galeri.js - Album galeri. Klik album di halaman Galeri akan membuka foto dan deskripsinya.

   Satu album berisi satu atau lebih "bagian" (jika lebih dari satu, tampil sebagai tab).
   Setiap bagian punya:
     judul : judul bagian (tab)
     foto  : daftar { src, ket }. src berupa lokasi file, mis. "assets/images/galeri/nama.jpg"
     teks  : urutan isi. Teks biasa = paragraf. Daftar [["Label","Isi"], ...] = baris info. */
const F = "assets/images/galeri/";

export const galeri = [
  {
    judul: "Pelantikan Pengurus",
    sampul: F + "pelantikan-1.jpg",
    bagian: [
      {
        judul: "Pelantikan Pengurus HMPS Prodi Informatika Periode 2026-2027",
        foto: [
          { src: F + "pelantikan-1.jpg", ket: "Poster Pelantikan Pengurus HMPS Periode 2026" },
          { src: F + "pelantikan-2.jpg", ket: "Foto bersama setelah siap dilantik" },
          { src: F + "pelantikan-3.jpg", ket: "Foto bersama setelah siap dilantik di depan Biro Rektor" }
        ],
        teks: [
          "Sinergi baru, semangat baru!",
          "Hari ini menandai awal dari sebuah perjalanan dedikasi.",
          "Kami mengundang seluruh civitas akademika untuk menyaksikan prosesi Pelantikan Pengurus HMPS Prodi Informatika Periode 2026-2027 yang akan dilaksanakan pada:",
          [
            ["Hari, tanggal", "Sabtu, 27 Juni 2026"],
            ["Waktu", "11.00 WIB - selesai"],
            ["Tempat", "Ruang Justin, Gedung I, Universitas HKBP Nommensen Medan"]
          ],
          "Bersama nakhoda baru, mari kita rapatkan barisan, satukan visi, dan bawa Prodi Informatika menuju prestasi yang lebih gemilang. Selamat mengemban amanah untuk pengurus yang dilantik!"
        ]
      }
    ]
  },
  {
    judul: "Seminar Teknologi",
    sampul: F + "seminar-google-ai.jpg",
    bagian: [
      {
        judul: "New Gen Development with Google AI",
        foto: [{ src: F + "seminar-google-ai.jpg", ket: "Poster seminar New Gen Development with Google AI" }],
        teks: [
          "Seminar teknologi bertema New Gen Development with Google AI, diselenggarakan oleh HIMAKA (Himpunan Mahasiswa Informatika) Universitas HKBP Nommensen Medan.",
          [
            ["Hari, tanggal", "Sabtu, 20 Juni 2026"],
            ["Waktu", "Mulai pukul 09.00 WIB"],
            ["Tempat", "Universitas HKBP Nommensen Medan (Ruang Justin)"]
          ],
          "Opening speech disampaikan oleh Dr. Libianko Sianturi, S.T., M.T., Kaprodi Informatika Universitas HKBP Nommensen Medan.",
          "Narasumber: Grace Fachrina Rajagukguk (Google Student Ambassador 2026) dan Syahdika Kurnia Azhari (Top 1 Nasional Google Student Ambassador 2025).",
          "Moderator: Yosinda Anggreanni Sianturi. Co-moderator: Yoshi Manik. Hadir juga Ricky dan Yosinda sebagai Ketua dan Sekretaris HIMAKA UHN.",
          [["Informasi", "instagram.com/himaka_uhn atau uhnhimaka@gmail.com"]]
        ]
      },
      {
        judul: "Guest Lecture: Automate Your Workflow with ImpresivAI",
        foto: [{ src: F + "guest-lecture.jpg", ket: "Poster Guest Lecture Automate Your Workflow with ImpresivAI" }],
        teks: [
          "Guest lecture bertema Automate Your Workflow with ImpresivAI, diselenggarakan oleh Program Studi Informatika, Fakultas Teknik, Universitas HKBP Nommensen.",
          [
            ["Hari, tanggal", "10 Juli 2026"],
            ["Waktu", "14.00 - selesai"],
            ["Tempat", "Universitas HKBP Nommensen (Ruang Justin)"]
          ],
          "Opening speech disampaikan oleh Dr. Libianko, S.T., M.T., Kepala Program Studi Informatika.",
          "Narasumber: Assoc. Prof. Dr. Adli Abdillah Nababan, S.Kom., M.Kom., Subject Content Coordinator, Information Systems Department, Bina Nusantara University.",
          "Moderator: Danny Sihombing, S.Kom., M.Kom.",
          "Pendaftaran dilakukan melalui QR code yang tersedia pada poster."
        ]
      }
    ]
  },
  {
    judul: "Workshop Pemrograman",
    sampul: F + "guest-lecture.jpg",
    bagian: [
      {
        judul: "Automate Your Workflow with ImpresivAI",
        foto: [{ src: F + "guest-lecture.jpg", ket: "Poster Automate Your Workflow with ImpresivAI" }],
        teks: [
          "Sesi pembelajaran teknologi bertema Automate Your Workflow with ImpresivAI, tentang cara mengotomatiskan alur kerja dengan bantuan kecerdasan buatan.",
          [
            ["Hari, tanggal", "10 Juli 2026"],
            ["Waktu", "14.00 - selesai"],
            ["Tempat", "Universitas HKBP Nommensen (Ruang Justin)"]
          ],
          "Narasumber: Assoc. Prof. Dr. Adli Abdillah Nababan, S.Kom., M.Kom. (Bina Nusantara University). Moderator: Danny Sihombing, S.Kom., M.Kom. Opening speech oleh Dr. Libianko, S.T., M.T., Kepala Program Studi Informatika."
        ]
      }
    ]
  }
];
