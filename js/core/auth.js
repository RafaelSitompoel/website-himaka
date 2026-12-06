/* auth.js - Login admin/pengurus (sisi browser).
   PENTING: website ini statis (tanpa server), jadi login ini hanya pintu untuk
   dashboard pengelola konten. Ia tidak menyimpan rahasia apa pun di server.
   Lihat README bagian "Login Admin" untuk batasannya. */
import { ADMIN } from "../data/admin.js";

const KUNCI_SESI = "himaka_sesi";
const KUNCI_GAGAL = "himaka_gagal";
const KUNCI_AKUN_LOKAL = "himaka_akun_lokal";
const DURASI_SESI = 30 * 60 * 1000;   // 30 menit
const MAKS_GAGAL = 5;
const JEDA_KUNCI = 5 * 60 * 1000;     // terkunci 5 menit setelah 5x salah
const PERAN_VALID = ["admin", "editor", "viewer"];

const ke_hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const dari_hex = (h) => Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16));

async function turunkan(sandi, garamHex, iterasi) {
  if (!window.crypto || !crypto.subtle) throw new Error("tidak-aman");
  const kunci = await crypto.subtle.importKey("raw", new TextEncoder().encode(sandi), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: dari_hex(garamHex), iterations: iterasi }, kunci, 256);
  return ke_hex(new Uint8Array(bits));
}

function samaAman(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function bacaAkunLokal() {
  const tersimpan = localStorage.getItem(KUNCI_AKUN_LOKAL);
  if (tersimpan === null) return [];
  let akun;
  try { akun = JSON.parse(tersimpan); }
  catch { throw new Error("akun-lokal-rusak"); }
  if (!Array.isArray(akun) || akun.some((a) =>
    !a || typeof a.user !== "string" || !/^[a-z0-9._-]{3,40}$/.test(a.user) ||
    typeof a.nama !== "string" || !a.nama ||
    typeof a.garam !== "string" || !/^[a-f0-9]{32}$/.test(a.garam) ||
    typeof a.hash !== "string" || !/^[a-f0-9]{64}$/.test(a.hash) ||
    !Number.isSafeInteger(a.iterasi) || a.iterasi < 100000 || a.iterasi > 1000000 ||
    (a.role !== undefined && !PERAN_VALID.includes(a.role))
  )) throw new Error("akun-lokal-rusak");
  return akun;
}

function bacaGagal() {
  try { return JSON.parse(localStorage.getItem(KUNCI_GAGAL)) || { n: 0, sampai: 0 }; }
  catch (e) { return { n: 0, sampai: 0 }; }
}
function simpanGagal(v) { try { localStorage.setItem(KUNCI_GAGAL, JSON.stringify(v)); } catch (e) { /* abaikan */ } }

// Sisa detik terkunci (0 jika tidak terkunci)
export function sisaKunci() {
  const g = bacaGagal();
  return g.sampai > Date.now() ? Math.ceil((g.sampai - Date.now()) / 1000) : 0;
}

export async function masuk(user, sandi) {
  if (sisaKunci() > 0) return { ok: false, alasan: "terkunci", detik: sisaKunci() };
  const namaUser = user.trim().toLowerCase();
  const akunStatis = ADMIN.akun.find((a) => a.user === namaUser);
  const akun = akunStatis || bacaAkunLokal().find((a) => a.user === namaUser);
  // Hitung hash walau akun tidak ada, supaya waktu responsnya sama
  const garam = akun ? akun.garam : "00000000000000000000000000000000";
  const hash = await turunkan(sandi, garam, akun?.iterasi || ADMIN.iterasi);
  if (akun && samaAman(hash, akun.hash)) {
    simpanGagal({ n: 0, sampai: 0 });
    sessionStorage.setItem(KUNCI_SESI, JSON.stringify({
      user: akun.user, nama: akun.nama,
      role: akun.role || (akunStatis ? "admin" : "editor"),
      exp: Date.now() + DURASI_SESI
    }));
    return { ok: true };
  }
  const g = bacaGagal();
  g.n += 1;
  if (g.n >= MAKS_GAGAL) { g.n = 0; g.sampai = Date.now() + JEDA_KUNCI; }
  simpanGagal(g);
  return { ok: false, alasan: g.sampai > Date.now() ? "terkunci" : "salah", detik: sisaKunci() };
}

export function sesi() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KUNCI_SESI));
    if (s && s.exp > Date.now()) {
      if (!PERAN_VALID.includes(s.role)) {
        const akunStatis = ADMIN.akun.find((a) => a.user === s.user);
        const akunLokal = akunStatis ? null : bacaAkunLokal().find((a) => a.user === s.user);
        s.role = akunStatis?.role || (akunStatis ? "admin" : akunLokal?.role || "editor");
        sessionStorage.setItem(KUNCI_SESI, JSON.stringify(s));
      }
      return s;
    }
  } catch (e) { /* abaikan */ }
  sessionStorage.removeItem(KUNCI_SESI);
  return null;
}
export const sesiAktif = () => sesi() !== null;
export function keluar() { sessionStorage.removeItem(KUNCI_SESI); }

export async function daftarPengurusLokal(user, nama, sandi) {
  const namaUser = user.trim().toLowerCase();
  const namaTampilan = nama.trim();
  if (!/^[a-z0-9._-]{3,40}$/.test(namaUser) || !namaTampilan || sandi.length < 12)
    throw new Error("data-akun-tidak-valid");
  const akunLokal = bacaAkunLokal();
  if (ADMIN.akun.some((a) => a.user === namaUser) || akunLokal.some((a) => a.user === namaUser))
    throw new Error("akun-sudah-ada");

  const garam = ke_hex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await turunkan(sandi, garam, ADMIN.iterasi);
  akunLokal.push({ user: namaUser, nama: namaTampilan, role: "editor", garam, hash, iterasi: ADMIN.iterasi });
  try { localStorage.setItem(KUNCI_AKUN_LOKAL, JSON.stringify(akunLokal)); }
  catch { throw new Error("penyimpanan-gagal"); }
}

// Buat akun baru (untuk ditempel ke js/data/admin.js)
export async function buatAkun(user, nama, sandi, role = "editor") {
  if (!PERAN_VALID.includes(role)) throw new Error("peran-tidak-valid");
  const garam = ke_hex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await turunkan(sandi, garam, ADMIN.iterasi);
  return '    {\n      user: ' + JSON.stringify(user) + ',\n      nama: ' + JSON.stringify(nama) +
         ',\n      role: ' + JSON.stringify(role) + ',\n      garam: "' + garam + '",\n      hash: "' + hash + '"\n    }';
}

export async function resetSandiAkun(user, sandi) {
  const namaUser = user.trim().toLowerCase();
  if (sandi.length < 12 || sandi.length > 100) throw new Error("sandi-tidak-valid");

  const akunStatis = ADMIN.akun.find((a) => a.user === namaUser);
  if (akunStatis) {
    return { lokal: false, kode: await buatAkun(akunStatis.user, akunStatis.nama, sandi, akunStatis.role || "admin") };
  }

  const akunLokal = bacaAkunLokal();
  const indeks = akunLokal.findIndex((a) => a.user === namaUser);
  if (indeks < 0) throw new Error("akun-tidak-ditemukan");

  const garam = ke_hex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await turunkan(sandi, garam, ADMIN.iterasi);
  akunLokal[indeks] = { ...akunLokal[indeks], garam, hash, iterasi: ADMIN.iterasi };
  try { localStorage.setItem(KUNCI_AKUN_LOKAL, JSON.stringify(akunLokal)); }
  catch { throw new Error("penyimpanan-gagal"); }
  return { lokal: true };
}

export function daftarAkunLokal() {
  return bacaAkunLokal().map((akun) => ({
    user: akun.user,
    nama: akun.nama,
    role: akun.role || "editor"
  }));
}

export function ubahRoleAkunLokal(user, role) {
  const namaUser = user.trim().toLowerCase();
  if (!PERAN_VALID.includes(role)) throw new Error("peran-tidak-valid");
  const akunLokal = bacaAkunLokal();
  const indeks = akunLokal.findIndex((akun) => akun.user === namaUser);
  if (indeks < 0) throw new Error("akun-tidak-ditemukan");
  akunLokal[indeks].role = role;
  try { localStorage.setItem(KUNCI_AKUN_LOKAL, JSON.stringify(akunLokal)); }
  catch { throw new Error("penyimpanan-gagal"); }

  const aktif = sesi();
  if (aktif?.user === namaUser) {
    aktif.role = role;
    sessionStorage.setItem(KUNCI_SESI, JSON.stringify(aktif));
  }
}
