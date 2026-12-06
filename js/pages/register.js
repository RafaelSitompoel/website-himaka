import { $ } from "../core/utils.js";
import { daftarPengurusLokal } from "../core/auth.js";
import { pasangToggleKataSandi } from "../core/password-toggle.js";

const form = $("registerForm");
const pesan = $("regMsg");
const daftar = $("daftar");
pasangToggleKataSandi(form);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = $("regUser").value.trim().toLowerCase();
  const nama = $("regName").value.trim();
  const sandi = $("regPassword").value;
  const konfirmasi = $("regConfirm").value;
  const gagal = (teks) => { pesan.className = "adm-msg err"; pesan.textContent = teks; };

  if (!/^[a-z0-9._-]{3,40}$/.test(user)) return gagal("Nama pengguna 3-40 karakter: huruf kecil, angka, titik, atau strip.");
  if (!nama) return gagal("Isi nama tampilan.");
  if (sandi.length < 12) return gagal("Kata sandi minimal 12 karakter.");
  if (sandi !== konfirmasi) return gagal("Konfirmasi kata sandi tidak cocok.");

  daftar.disabled = true;
  try {
    await daftarPengurusLokal(user, nama, sandi);
    form.reset();
    pesan.className = "adm-msg ok";
    pesan.textContent = "Akun berhasil dibuat di browser ini. Silakan masuk.";
  } catch (err) {
    const alasan = {
      "akun-sudah-ada": "Nama pengguna sudah terdaftar.",
      "akun-lokal-rusak": "Data akun lokal rusak. Hapus data situs lalu daftar kembali.",
      "data-akun-tidak-valid": "Periksa kembali nama pengguna, nama tampilan, dan kata sandi.",
      "penyimpanan-gagal": "Akun tidak dapat disimpan di browser ini."
    };
    gagal(err.message === "tidak-aman"
      ? "Pendaftaran butuh HTTPS atau Live Server (localhost)."
      : alasan[err.message] || "Akun gagal dibuat. Coba lagi.");
  } finally {
    daftar.disabled = false;
  }
});
