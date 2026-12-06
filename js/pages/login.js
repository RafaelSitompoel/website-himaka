/* login.js - Form login pengurus */
import { $ } from "../core/utils.js";
import { masuk, sesiAktif } from "../core/auth.js";
import { pasangToggleKataSandi } from "../core/password-toggle.js";

if (sesiAktif()) location.replace("../pages/admin.html");
pasangToggleKataSandi();

function pesan(t, ok) {
  const m = $("msg");
  m.textContent = t;
  m.className = ok ? "ok" : "err";
}

$("fl").addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = $("usr").value, sandi = $("pwd").value;
  if (!user.trim() || !sandi) return pesan("Isi nama pengguna dan kata sandi.", false);
  $("masuk").disabled = true;
  pesan("Memeriksa...", true);
  try {
    const h = await masuk(user, sandi);
    if (h.ok) return location.replace("../pages/admin.html");
    $("pwd").value = "";
    if (h.alasan === "terkunci") pesan("Terlalu banyak percobaan. Coba lagi dalam " + Math.ceil(h.detik / 60) + " menit.", false);
    else pesan("Nama pengguna atau kata sandi salah.", false);
  } catch (err) {
    const alasan = {
      "akun-lokal-rusak": "Data akun lokal rusak. Hapus data situs lalu daftar kembali.",
      "penyimpanan-gagal": "Akun tidak dapat disimpan di browser ini."
    };
    pesan(err.message === "tidak-aman"
      ? "Login butuh koneksi aman. Buka lewat HTTPS atau Live Server (localhost), bukan klik dua kali file."
      : alasan[err.message] || "Terjadi kesalahan. Coba lagi.", false);
  }
  $("masuk").disabled = false;
});
