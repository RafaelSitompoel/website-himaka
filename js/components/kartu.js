/* kartu.js - Pembuat kartu yang dipakai beberapa halaman */
import { el } from "../core/utils.js";

const IKON_ORANG =
  '<svg width="44" height="44" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">' +
  '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';

const ROOT = document.body.dataset.root || "";

// Hanya terima foto berupa data gambar (dari Dashboard) atau file di folder assets/
export function urlFoto(f) {
  if (typeof f !== "string" || !f) return "";
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(f)) return f;
  if (/^assets\/[\w\/.-]+\.(jpe?g|png|webp)$/i.test(f) && !f.includes("..")) return ROOT + f;
  return "";
}

// Kartu orang: pengurus, dekan, kaprodi, dosen. foto bersifat opsional.
export function kartuOrang(jabatan, nama, keterangan, kecil, foto) {
  const kartu = el("div", "card person" + (kecil ? " mini" : ""));
  const av = el("div", "av");
  const u = urlFoto(foto);
  if (u) {
    const img = el("img");
    img.src = u;
    img.alt = "Foto " + nama;
    img.width = 120;
    img.height = 120;
    img.loading = "lazy";
    img.addEventListener("error", () => {   // foto tidak ditemukan: kembali ke ikon
      av.classList.remove("ada-foto");
      av.innerHTML = IKON_ORANG;
    });
    av.classList.add("ada-foto");
    av.appendChild(img);
  } else {
    av.innerHTML = IKON_ORANG;   // konstanta di atas, bukan input pengguna
  }
  kartu.appendChild(av);
  if (jabatan) kartu.appendChild(el("span", "role", jabatan));
  kartu.appendChild(el("h3", "tanpa-margin", nama));
  if (keterangan) kartu.appendChild(el("div", "muted", keterangan));
  return kartu;
}

// Kartu dengan lencana tanggal: pengumuman dan kegiatan
export function kartuTanggal(besar, kecil, judul, isi) {
  const kartu = el("div", "card ann");
  const tgl = el("div", "date");
  tgl.appendChild(el("b", null, besar));
  tgl.appendChild(document.createTextNode(kecil));
  const teks = el("div");
  teks.appendChild(el("h3", "tanpa-margin", judul));
  teks.appendChild(el("div", "muted", isi));
  kartu.appendChild(tgl);
  kartu.appendChild(teks);
  return kartu;
}

// Ubin album galeri (tombol; saat diklik membuka tampilan foto dan deskripsi)
export function ubinAlbum(g, saatKlik) {
  const t = el("button", "tile");
  t.type = "button";
  t.setAttribute("aria-label", "Buka album " + g.judul);
  const u = urlFoto(g.sampul);
  if (u) {
    const img = el("img");
    img.src = u;
    img.alt = "";
    img.loading = "lazy";
    t.appendChild(img);
  }
  t.appendChild(el("span", "tile-judul", g.judul));
  t.addEventListener("click", () => saatKlik(g));
  return t;
}
