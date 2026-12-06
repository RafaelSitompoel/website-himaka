/* admin.js - Akun admin/pengurus.
   Yang disimpan hanya HASH kata sandi (PBKDF2-SHA256), bukan kata sandi aslinya.
   Nama pengguna tidak membedakan huruf besar/kecil (Ridho = ridho).
   Untuk mengganti/menambah akun: login > Dashboard > "Buat Akun / Ganti Kata Sandi",
   lalu tempel hasilnya ke daftar akun di bawah ini. */
export const ADMIN = {
  iterasi: 600000,
  akun: [
    {
      user: "ridho",
      nama: "Ridho",
      role: "admin",
      garam: "22a254334262979e64d091b0bf0aba08",
      hash: "3672ca58f81e4790198eeb0d3599600d63cdc41e6a80c25d7816ebf8fd918b92"
    }
  ]
};
