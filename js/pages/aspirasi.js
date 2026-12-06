/* aspirasi.js - Form aspirasi: validasi lalu kirim */
import { $, bersihkan, emailValid } from "../core/utils.js";
import { SITE } from "../config.js";

let terakhirKirim = 0;

function pesan(teks, sukses) {
  const m = $("msg");
  m.textContent = teks;
  m.className = sukses ? "ok" : "err";
}

function berhasil() {
  terakhirKirim = Date.now();
  $("f").reset();
  pesan("Terima kasih! Aspirasi Anda sudah terkirim.", true);
  $("send").disabled = false;
}

function gagal() {
  pesan("Gagal mengirim. Coba lagi nanti, atau kirim langsung ke " + SITE.email + ".", false);
  $("send").disabled = false;
}

$("f").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("web").value) return;   // kolom jebakan untuk bot

  const nama = bersihkan($("nm").value).slice(0, 60) || "Anonim";
  const kategori = $("ct").value;
  const email = bersihkan($("em").value).slice(0, 100);
  const isi = bersihkan($("tx").value);

  if (!emailValid(email))  return pesan("Masukkan alamat email yang valid.", false);
  if (isi.length < 10)     return pesan("Aspirasi minimal 10 karakter.", false);
  if (isi.length > 1000)   return pesan("Aspirasi maksimal 1000 karakter.", false);
  if (Date.now() - terakhirKirim < 30000) return pesan("Mohon tunggu 30 detik sebelum mengirim lagi.", false);

  const data = { nama, kategori, email, aspirasi: isi };

  // Cara A: kirim ke layanan penerima form (jika SITE.formEndpoint diisi)
  if (SITE.formEndpoint) {
    $("send").disabled = true;
    fetch(SITE.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        _subject: "Aspirasi HIMAKA - " + kategori,
        _template: "table",
        Nama: nama, Kategori: kategori, Email: email, Aspirasi: isi
      })
    })
      .then((r) => r.json().then((j) => (r.ok && String(j.success) === "true" ? berhasil() : gagal())))
      .catch(gagal);
    return;
  }

  // Cara B (bawaan): buka aplikasi email pengunjung
  const badan = "Nama: " + nama + "\nKategori: " + kategori + "\nEmail: " + email + "\n\n" + isi;
  location.href = "mailto:" + SITE.email +
    "?subject=" + encodeURIComponent("Aspirasi HIMAKA - " + kategori) +
    "&body=" + encodeURIComponent(badan);
  terakhirKirim = Date.now();
  pesan("Membuka aplikasi email Anda. Tekan Kirim di sana untuk menyampaikan aspirasi.", true);
});
