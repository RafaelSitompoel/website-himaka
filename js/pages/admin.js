/* admin.js - Dashboard pengurus: kelola data pengumuman, kegiatan, kepengurusan */
import { $, el, bersihkan } from "../core/utils.js";
import {
  sesi, keluar, buatAkun, resetSandiAkun, daftarAkunLokal, ubahRoleAkunLokal
} from "../core/auth.js";
import { pasangToggleKataSandi } from "../core/password-toggle.js";
import { pengumuman } from "../data/pengumuman.js";
import { kegiatan } from "../data/kegiatan.js";
import { pengurus } from "../data/pengurus.js";
import { orang } from "../data/dosen.js";
import { urlFoto } from "../components/kartu.js";

const DATA = {
  pengumuman: {
    label: "Pengumuman", berkas: "pengumuman.js", nama: "pengumuman", bawaan: pengumuman,
    catatan: "Yang terbaru taruh paling atas",
    kolom: [
      { k: "tgl", l: "Tanggal (angka, mis. 12)", max: 2 },
      { k: "bln", l: "Bulan (3 huruf, mis. Des)", max: 3 },
      { k: "judul", l: "Judul", max: 100 },
      { k: "isi", l: "Isi", max: 300, area: true }
    ],
    ringkas: (x) => x.tgl + " " + x.bln + " · " + x.judul
  },
  kegiatan: {
    label: "Kegiatan", berkas: "kegiatan.js", nama: "kegiatan", bawaan: kegiatan,
    catatan: "Kegiatan per tahun, urut dari awal tahun",
    kolom: [
      { k: "bulan", l: "Bulan (3 huruf, mis. Jan)", max: 3 },
      { k: "judul", l: "Judul", max: 100 },
      { k: "isi", l: "Isi", max: 300, area: true }
    ],
    ringkas: (x) => x.bulan + " · " + x.judul
  },
  pengurus: {
    label: "Kepengurusan", berkas: "pengurus.js", nama: "pengurus", bawaan: pengurus,
    catatan: "Kepengurusan inti 2026/2027",
    kolom: [
      { k: "jabatan", l: "Jabatan", max: 50 },
      { k: "nama", l: "Nama", max: 80 },
      { k: "foto", l: "Foto (opsional)", tipe: "foto" }
    ],
    ringkas: (x) => x.jabatan + " · " + x.nama + (x.foto ? " · 📷" : "")
  },
  dosen: {
    label: "Pimpinan & Dosen", berkas: "dosen.js", nama: "orang", bawaan: orang,
    catatan: "Pimpinan dan dosen aktif (Dekan, Kaprodi, Dosen)",
    kolom: [
      { k: "peran", l: "Peran", pilihan: ["Dekan", "Kaprodi", "Dosen"] },
      { k: "nama", l: "Nama lengkap dan gelar", max: 80 },
      { k: "foto", l: "Foto (opsional)", tipe: "foto" }
    ],
    ringkas: (x) => x.peran + " · " + x.nama + (x.foto ? " · 📷" : "")
  }
};

const FOTO_UKURAN = 320;   // foto dipotong persegi dan diperkecil agar file data tetap ringan
const IKON_TAB = {
  pengumuman: "bi-megaphone",
  kegiatan: "bi-calendar-event",
  pengurus: "bi-people",
  dosen: "bi-mortarboard"
};
const LABEL_PERAN = {
  admin: "Admin",
  editor: "Pengelola Konten",
  viewer: "Hanya Lihat"
};

// Potong persegi (condong ke atas agar wajah tidak terpotong), perkecil, jadikan JPEG
async function perkecil(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Format foto harus JPG, PNG, atau WEBP.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Ukuran foto terlalu besar (maks 15 MB).");
  const bmp = await createImageBitmap(file);
  const sisi = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = FOTO_UKURAN;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, FOTO_UKURAN, FOTO_UKURAN);
  g.drawImage(bmp, (bmp.width - sisi) / 2, (bmp.height - sisi) * 0.2, sisi, sisi, 0, 0, FOTO_UKURAN, FOTO_UKURAN);
  bmp.close();
  return c.toDataURL("image/jpeg", 0.82);
}

const kunciDraf = (n) => "himaka_draf_" + n;
const salin = (o) => JSON.parse(JSON.stringify(o));
let aktif = "pengumuman";
let sedangUbah = -1;     // indeks yang sedang diubah, -1 = tambah baru
let draf = {};
let pencarian = {};
let filterData = {};
let roleAktif = "admin";

function muat(n) {
  try {
    const d = JSON.parse(localStorage.getItem(kunciDraf(n)));
    if (Array.isArray(d)) return d;
  } catch (e) { /* pakai bawaan */ }
  return salin(DATA[n].bawaan);
}
function simpan(n) {
  try { localStorage.setItem(kunciDraf(n), JSON.stringify(draf[n])); return true; }
  catch (e) { alert("Draf tidak bisa disimpan di browser (penyimpanan penuh). Segera klik Unduh file data."); return false; }
}

function buatBerkas(n) {
  const s = DATA[n];
  const baris = draf[n].map((x) => "  " + JSON.stringify(x)).join(",\n");
  return "/* " + s.berkas + " - " + s.catatan + " */\nexport const " + s.nama + " = [\n" + baris + "\n];\n";
}

function unduh(n) {
  const blob = new Blob([buatBerkas(n)], { type: "text/javascript" });
  const a = el("a");
  a.href = URL.createObjectURL(blob);
  a.download = DATA[n].berkas;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function cetakPdf(n) {
  const s = DATA[n];
  const laporan = el("main", "pdf-print");
  laporan.appendChild(el("h1", null, "HIMAKA"));
  laporan.appendChild(el("h2", null, "Laporan " + s.label));
  laporan.appendChild(el("p", "pdf-meta", draf[n].length + " data · " + new Date().toLocaleString("id-ID")));

  const tabel = el("table");
  const kepala = el("thead");
  const barisKepala = el("tr");
  s.kolom.forEach((c) => barisKepala.appendChild(el("th", null, c.l)));
  kepala.appendChild(barisKepala);
  tabel.appendChild(kepala);

  const isi = el("tbody");
  draf[n].forEach((item) => {
    const baris = el("tr");
    s.kolom.forEach((c) => {
      const nilai = c.tipe === "foto"
        ? (item[c.k] ? "Tersedia" : "Tidak ada")
        : (item[c.k] || "—");
      baris.appendChild(el("td", null, nilai));
    });
    isi.appendChild(baris);
  });
  tabel.appendChild(isi);
  laporan.appendChild(tabel);
  document.body.appendChild(laporan);

  window.addEventListener("afterprint", () => laporan.remove(), { once: true });
  window.print();
}

function tombol(teks, fn, kelas) {
  const b = el("button", "adm-btn" + (kelas ? " " + kelas : ""), teks);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

function gambarTab() {
  const t = $("tabs");
  const sidebar = $("sidebarTabs");
  t.replaceChildren();
  sidebar.replaceChildren();
  Object.keys(DATA).forEach((n) => {
    const pilih = () => pilihTab(n);
    const item = el("li", "nav-item");
    const b = el("button", "nav-link adm-tab" + (n === aktif ? " active on" : ""), DATA[n].label);
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(n === aktif));
    b.addEventListener("click", pilih);
    item.appendChild(b);
    t.appendChild(item);

    const sideItem = el("li", "nav-item");
    const a = el("a", "nav-link" + (n === aktif ? " active" : ""));
    a.href = "#panel";
    a.setAttribute("aria-current", n === aktif ? "page" : "false");
    a.appendChild(el("i", "nav-icon bi " + IKON_TAB[n]));
    a.appendChild(el("p", null, DATA[n].label));
    a.addEventListener("click", (e) => {
      e.preventDefault();
      pilihTab(n, true);
    });
    sideItem.appendChild(a);
    sidebar.appendChild(sideItem);
  });
}

function pilihTab(n, gulir = false) {
  aktif = n;
  sedangUbah = -1;
  gambar();
  if (gulir) $("tabs").scrollIntoView({ behavior: "smooth", block: "start" });
}

function gambarRingkasan() {
  $("statPengumuman").textContent = String(draf.pengumuman.length);
  $("statKegiatan").textContent = String(draf.kegiatan.length);
  $("statPengurus").textContent = String(draf.pengurus.length);
  $("statDosen").textContent = String(draf.dosen.length);
  gambarGrafik();
}

function gambarGrafik() {
  const nilai = [
    ["Pengumuman", draf.pengumuman.length],
    ["Kegiatan", draf.kegiatan.length],
    ["Kepengurusan", draf.pengurus.length],
    ["Pimpinan & Dosen", draf.dosen.length]
  ];
  const maksimum = Math.max(1, ...nilai.map(([, jumlah]) => jumlah));
  const grafik = $("chartBars");
  grafik.replaceChildren();

  nilai.forEach(([label, jumlah]) => {
    const baris = el("div", "adm-chart-row");
    baris.appendChild(el("span", null, label));
    const jalur = el("div", "adm-chart-track");
    jalur.setAttribute("role", "progressbar");
    jalur.setAttribute("aria-label", label);
    jalur.setAttribute("aria-valuemin", "0");
    jalur.setAttribute("aria-valuemax", String(maksimum));
    jalur.setAttribute("aria-valuenow", String(jumlah));
    const isi = el("div", "adm-chart-bar");
    isi.style.width = jumlah ? Math.max(4, jumlah / maksimum * 100) + "%" : "0%";
    jalur.appendChild(isi);
    baris.appendChild(jalur);
    baris.appendChild(el("strong", "adm-chart-value", String(jumlah)));
    grafik.appendChild(baris);
  });
}

function gambarForm(s) {
  const f = el("form", "adm-form");
  f.noValidate = true;
  const awal = sedangUbah >= 0 ? draf[aktif][sedangUbah] : {};
  f.appendChild(el("h4", "tanpa-margin", sedangUbah >= 0 ? "Ubah data" : "Tambah data baru"));
  const input = {};
  const pesan = el("div", "adm-msg");
  pesan.setAttribute("role", "alert");
  let fotoNilai = "";

  s.kolom.forEach((c) => {
    const id = "fld_" + c.k;
    const lb = el("label", null, c.l);
    lb.htmlFor = id;
    lb.className = "form-label";
    f.appendChild(lb);

    if (c.tipe === "foto") {
      fotoNilai = awal[c.k] || "";
      const kotak = el("div", "adm-foto");
      const av = el("div", "adm-foto-av");
      const info = el("div", "muted adm-foto-info");
      const gambarPratinjau = () => {
        av.replaceChildren();
        const u = urlFoto(fotoNilai);
        if (u) { const im = el("img"); im.src = u; im.alt = "Pratinjau foto"; av.appendChild(im); info.textContent = "Foto terpasang."; }
        else { av.textContent = "👤"; info.textContent = "Belum ada foto. Ikon orang akan dipakai."; }
      };
      const file = el("input");
      file.type = "file";
      file.className = "form-control";
      file.id = id;
      file.accept = "image/jpeg,image/png,image/webp";
      file.addEventListener("change", async () => {
        if (!file.files[0]) return;
        try {
          fotoNilai = await perkecil(file.files[0]);
          pesan.textContent = "";
          gambarPratinjau();
        } catch (err) {
          pesan.className = "adm-msg err";
          pesan.textContent = err.message || "Foto tidak bisa dibaca.";
        }
        file.value = "";
      });
      const hapus = tombol("Hapus foto", () => { fotoNilai = ""; gambarPratinjau(); });
      const kanan = el("div", "adm-foto-kanan");
      kanan.appendChild(file);
      kanan.appendChild(hapus);
      kanan.appendChild(info);
      kotak.appendChild(av);
      kotak.appendChild(kanan);
      f.appendChild(kotak);
      gambarPratinjau();
      return;
    }

    let i_;
    if (c.pilihan) {
      i_ = el("select");
      i_.className = "form-select";
      c.pilihan.forEach((o) => { const op = el("option", null, o); op.value = o; i_.appendChild(op); });
    } else {
      i_ = el(c.area ? "textarea" : "input");
      i_.className = "form-control";
      i_.maxLength = c.max;
      if (c.area) i_.rows = 3;
    }
    i_.id = id;
    i_.value = awal[c.k] || (c.pilihan ? c.pilihan[c.pilihan.length - 1] : "");
    input[c.k] = i_;
    f.appendChild(i_);
  });

  const baris = el("div", "adm-aksi");
  const kirim = el("button", "btn", sedangUbah >= 0 ? "Simpan perubahan" : "Tambah");
  kirim.type = "submit";
  baris.appendChild(kirim);
  if (sedangUbah >= 0) baris.appendChild(tombol("Batal", () => { sedangUbah = -1; gambar(); }));
  f.appendChild(baris);
  f.appendChild(pesan);
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const item = {};
    for (const c of s.kolom) {
      if (c.tipe === "foto") { item[c.k] = fotoNilai; continue; }
      let v = bersihkan(input[c.k].value);
      if (c.pilihan) { if (!c.pilihan.includes(v)) { pesan.className = "adm-msg err"; pesan.textContent = "Pilihan \"" + c.l + "\" tidak valid."; return; } }
      else v = v.slice(0, c.max);
      if (!v) { pesan.className = "adm-msg err"; pesan.textContent = "Kolom \"" + c.l + "\" wajib diisi."; return; }
      item[c.k] = v;
    }
    if (sedangUbah >= 0) draf[aktif][sedangUbah] = item;
    else if (aktif === "pengumuman") draf[aktif].unshift(item);   // pengumuman terbaru di atas
    else draf[aktif].push(item);
    sedangUbah = -1;
    simpan(aktif);
    gambar();
  });
  return f;
}

function gambar() {
  gambarRingkasan();
  gambarTab();
  const s = DATA[aktif];
  const p = $("panel");
  p.replaceChildren();
  p.appendChild(el("h3", "tanpa-margin", s.label + " (" + draf[aktif].length + ")"));

  const pencarianWrap = el("div", "adm-search");
  const kontrolCari = el("div", "adm-search-controls");
  const labelCari = el("label", "form-label", "Cari " + s.label.toLowerCase());
  labelCari.htmlFor = "cariData";
  const cari = el("input", "form-control");
  cari.type = "search";
  cari.id = "cariData";
  cari.placeholder = "Cari nama, judul, isi, atau peran";
  cari.value = pencarian[aktif] || "";
  const wadahInput = el("div");
  wadahInput.appendChild(labelCari);
  wadahInput.appendChild(cari);
  kontrolCari.appendChild(wadahInput);
  const kunciFilter = s.kolom.find((c) =>
    c.pilihan || ["bln", "bulan", "jabatan"].includes(c.k)
  );
  let filter;
  if (kunciFilter) {
    const nilaiFilter = Array.from(new Set(draf[aktif].map((x) => x[kunciFilter.k]).filter(Boolean)));
    if (filterData[aktif] && !nilaiFilter.includes(filterData[aktif])) filterData[aktif] = "";
    const wadahFilter = el("div");
    const labelFilter = el("label", "form-label", "Filter " + kunciFilter.l.replace(/\s*\(.*$/, "").toLowerCase());
    labelFilter.htmlFor = "filterData";
    filter = el("select", "form-select");
    filter.id = "filterData";
    const semua = el("option", null, "Semua");
    semua.value = "";
    filter.appendChild(semua);
    nilaiFilter.forEach((nilai) => {
      const opsi = el("option", null, nilai);
      opsi.value = nilai;
      opsi.selected = nilai === filterData[aktif];
      filter.appendChild(opsi);
    });
    filter.value = filterData[aktif] || "";
    wadahFilter.appendChild(labelFilter);
    wadahFilter.appendChild(filter);
    kontrolCari.appendChild(wadahFilter);
  }
  pencarianWrap.appendChild(kontrolCari);
  const jumlahHasil = el("p", "adm-search-count");
  jumlahHasil.setAttribute("aria-live", "polite");
  pencarianWrap.appendChild(jumlahHasil);
  p.appendChild(pencarianWrap);

  const daftar = el("ul", "adm-list");
  if (!draf[aktif].length) daftar.appendChild(el("li", "muted", "Belum ada data."));
  draf[aktif].forEach((x, i) => {
    const li = el("li");
    li.dataset.searchText = s.kolom
      .filter((c) => c.tipe !== "foto")
      .map((c) => x[c.k] || "")
      .join(" ")
      .toLowerCase();
    li.dataset.filterValue = kunciFilter ? String(x[kunciFilter.k] || "") : "";
    li.appendChild(el("span", "adm-teks", s.ringkas(x)));
    if (roleAktif !== "viewer") {
      const aksi = el("span", "adm-baris-aksi");
      const adaFilterAktif = Boolean((pencarian[aktif] || "").trim() || filterData[aktif]);
      const geser = (d) => () => {
        if ((pencarian[aktif] || "").trim() || filterData[aktif]) return;
        const j = i + d;
        if (j < 0 || j >= draf[aktif].length) return;
        [draf[aktif][i], draf[aktif][j]] = [draf[aktif][j], draf[aktif][i]];
        simpan(aktif); gambar();
      };
      const atas = tombol("↑", geser(-1));
      const bawahUrut = tombol("↓", geser(1));
      atas.dataset.urut = "true";
      bawahUrut.dataset.urut = "true";
      atas.disabled = bawahUrut.disabled = adaFilterAktif;
      if (adaFilterAktif) {
        atas.title = bawahUrut.title = "Kosongkan pencarian dan filter untuk mengurutkan.";
      }
      aksi.appendChild(atas);
      aksi.appendChild(bawahUrut);
      aksi.appendChild(tombol("Ubah", () => { sedangUbah = i; gambar(); }));
      aksi.appendChild(tombol("Hapus", () => {
        if (!confirm("Hapus data ini?")) return;
        draf[aktif].splice(i, 1); sedangUbah = -1; simpan(aktif); gambar();
      }, "bahaya"));
      li.appendChild(aksi);
    }
    daftar.appendChild(li);
  });
  const tidakAdaHasil = el("li", "muted", "Tidak ada data yang cocok dengan pencarian.");
  tidakAdaHasil.hidden = true;
  daftar.appendChild(tidakAdaHasil);
  const terapkanPencarian = () => {
    const kata = cari.value.trim().toLowerCase();
    let tampil = 0;
    daftar.querySelectorAll("li[data-search-text]").forEach((baris) => {
      const cocokKata = kata === "" || baris.dataset.searchText.includes(kata);
      const cocokFilter = !filterData[aktif] || baris.dataset.filterValue === filterData[aktif];
      baris.hidden = !cocokKata || !cocokFilter;
      if (!baris.hidden) tampil++;
    });
    const urutNonaktif = Boolean(kata || filterData[aktif]);
    daftar.querySelectorAll("button[data-urut]").forEach((button) => {
      button.disabled = urutNonaktif;
      if (urutNonaktif) button.title = "Kosongkan pencarian dan filter untuk mengurutkan.";
      else button.removeAttribute("title");
    });
    tidakAdaHasil.hidden = tampil > 0 || draf[aktif].length === 0;
    jumlahHasil.textContent = tampil + " dari " + draf[aktif].length + " data ditampilkan.";
  };
  cari.addEventListener("input", () => {
    pencarian[aktif] = cari.value;
    terapkanPencarian();
  });
  if (filter) {
    filter.addEventListener("change", () => {
      filterData[aktif] = filter.value;
      terapkanPencarian();
    });
  }
  terapkanPencarian();
  p.appendChild(daftar);
  if (roleAktif === "viewer") {
    p.appendChild(el("div", "alert alert-secondary", "Role Hanya Lihat: perubahan data dinonaktifkan."));
  } else {
    p.appendChild(gambarForm(s));
  }

  const bawah = el("div", "adm-aksi adm-bawah");
  const dl = el("button", "btn btn-primary", "Unduh file data (" + s.berkas + ")");
  dl.type = "button";
  dl.addEventListener("click", () => unduh(aktif));
  bawah.appendChild(dl);
  bawah.appendChild(tombol("Cetak / Simpan PDF", () => cetakPdf(aktif), "btn btn-outline-secondary"));
  if (roleAktif !== "viewer") {
    bawah.appendChild(tombol("Kembalikan ke data awal", () => {
      if (!confirm("Buang semua perubahan draf dan kembali ke data di website?")) return;
      try { localStorage.removeItem(kunciDraf(aktif)); } catch (e) { /* abaikan */ }
      draf[aktif] = salin(s.bawaan); sedangUbah = -1; gambar();
    }));
  }
  p.appendChild(bawah);
}

function formAkun() {
  $("fa").addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = $("amsg"), out = $("ahasil");
    const user = bersihkan($("au").value).toLowerCase(), nama = bersihkan($("an").value), sandi = $("ap").value;
    const role = $("arole").value;
    out.hidden = true;
    const salah = (t) => { m.className = "adm-msg err"; m.textContent = t; };
    if (!/^[a-z0-9._-]{3,40}$/.test(user)) return salah("Nama pengguna 3-40 karakter: huruf kecil, angka, titik, strip.");
    if (!nama) return salah("Isi nama tampilan.");
    if (sandi.length < 12) return salah("Kata sandi minimal 12 karakter.");
    try {
      out.value = await buatAkun(user, nama, sandi, role);
      out.hidden = false;
      $("ap").value = "";
      m.className = "adm-msg ok";
      m.textContent = "Salin kode ini ke daftar akun di js/data/admin.js, lalu unggah ulang website.";
    } catch (err) { salah("Gagal membuat kode. Pakai HTTPS atau Live Server."); }
  });
}

function muatProfil(user, namaDefault) {
  let tersimpan;
  try { tersimpan = localStorage.getItem("himaka_profil_" + user); }
  catch { throw new Error("profil-gagal-dibaca"); }
  if (tersimpan === null) return { nama: namaDefault, foto: "" };

  let profil;
  try { profil = JSON.parse(tersimpan); }
  catch { throw new Error("profil-rusak"); }
  if (!profil || typeof profil.nama !== "string" || !profil.nama.trim() || profil.nama.length > 60 ||
      typeof profil.foto !== "string" || (profil.foto && !urlFoto(profil.foto))) {
    throw new Error("profil-rusak");
  }
  return { nama: profil.nama, foto: profil.foto };
}

function perbaruiHeader(nama, user) {
  $("salam").textContent = "Masuk sebagai " + nama + ". Sesi berakhir otomatis setelah 30 menit.";
  $("akunAktif").textContent = nama + " (" + user + ")";
  $("roleBadge").textContent = LABEL_PERAN[roleAktif];
}

function formProfil(user, namaDefault) {
  const form = $("profileForm");
  const nama = $("profileName");
  const file = $("profilePhoto");
  const avatar = $("profileAvatar");
  const infoFoto = $("profilePhotoInfo");
  const pesan = $("profileMsg");
  let foto = "";
  let namaAwal = namaDefault;

  const gambarPratinjau = () => {
    avatar.replaceChildren();
    if (foto) {
      const gambar = el("img");
      gambar.src = foto;
      gambar.alt = "Foto profil " + nama.value;
      avatar.appendChild(gambar);
      infoFoto.textContent = "Foto profil tersedia.";
    } else {
      avatar.textContent = "👤";
      infoFoto.textContent = "Belum ada foto.";
    }
  };

  try {
    const profil = muatProfil(user, namaDefault);
    namaAwal = profil.nama;
    foto = profil.foto;
  } catch (err) {
    pesan.className = "adm-msg err";
    pesan.textContent = err.message === "profil-gagal-dibaca"
      ? "Profil tidak dapat dibaca dari penyimpanan browser."
      : "Data profil rusak. Isi ulang profil lalu simpan untuk memperbaikinya.";
  }
  nama.value = namaAwal;
  gambarPratinjau();

  file.addEventListener("change", async () => {
    if (!file.files[0]) return;
    try {
      foto = await perkecil(file.files[0]);
      pesan.className = "adm-msg";
      pesan.textContent = "";
      gambarPratinjau();
    } catch (err) {
      pesan.className = "adm-msg err";
      pesan.textContent = err.message || "Foto profil tidak bisa dibaca.";
    }
    file.value = "";
  });
  $("clearProfilePhoto").addEventListener("click", () => {
    foto = "";
    gambarPratinjau();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const namaBaru = bersihkan(nama.value).slice(0, 60);
    if (!namaBaru) {
      pesan.className = "adm-msg err";
      pesan.textContent = "Nama tampilan wajib diisi.";
      return;
    }
    try {
      localStorage.setItem("himaka_profil_" + user, JSON.stringify({ nama: namaBaru, foto }));
      pesan.className = "adm-msg ok";
      pesan.textContent = "Profil tersimpan di browser ini.";
      nama.value = namaBaru;
      perbaruiHeader(namaBaru, user);
      gambarPratinjau();
    } catch {
      pesan.className = "adm-msg err";
      pesan.textContent = "Profil tidak dapat disimpan di browser ini. Foto mungkin terlalu besar.";
    }
  });
  return namaAwal;
}

function aturRoleTampilan(role) {
  roleAktif = role;
  $("roleBadge").textContent = LABEL_PERAN[role];
  $("profileRole").textContent = LABEL_PERAN[role];
  $("roleManager").hidden = role !== "admin";
  $("akunBawaanAdmin").hidden = role !== "admin";
}

function gambarRoleLokal(user) {
  const daftar = $("localRoleList");
  const pesan = $("roleManagerMsg");
  daftar.replaceChildren();
  let akunLokal;
  try { akunLokal = daftarAkunLokal(); }
  catch {
    pesan.className = "adm-msg err";
    pesan.textContent = "Daftar akun lokal rusak atau tidak dapat dibaca.";
    return;
  }
  if (!akunLokal.length) {
    pesan.className = "adm-msg";
    pesan.textContent = "Belum ada akun lokal untuk diatur.";
    return;
  }
  pesan.textContent = "";

  akunLokal.forEach((akun) => {
    const baris = el("div", "adm-role-row");
    baris.appendChild(el("span", "adm-role-name", akun.nama + " (@" + akun.user + ")"));
    const pilih = el("select", "form-select");
    pilih.setAttribute("aria-label", "Role untuk " + akun.user);
    Object.entries(LABEL_PERAN).forEach(([nilai, label]) => {
      const opsi = el("option", null, label);
      opsi.value = nilai;
      opsi.selected = nilai === akun.role;
      pilih.appendChild(opsi);
    });
    baris.appendChild(pilih);
    baris.appendChild(tombol("Simpan role", () => {
      try {
        ubahRoleAkunLokal(akun.user, pilih.value);
        pesan.className = "adm-msg ok";
        pesan.textContent = "Role " + akun.user + " disimpan.";
        if (akun.user === user) {
          aturRoleTampilan(pilih.value);
          perbaruiHeader($("profileName").value, user);
          gambar();
        }
      } catch (err) {
        pesan.className = "adm-msg err";
        pesan.textContent = err.message === "penyimpanan-gagal"
          ? "Role tidak dapat disimpan di browser ini."
          : "Role akun gagal diperbarui.";
      }
    }, "btn btn-outline-primary"));
    daftar.appendChild(baris);
  });
}

function formResetSandi(user) {
  const form = $("resetSandiForm");
  const pesan = $("resetSandiMsg");
  const kode = $("resetSandiKode");
  const kirim = $("resetSandiSubmit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const sandi = $("resetSandiBaru").value;
    const konfirmasi = $("resetSandiKonfirmasi").value;
    kode.hidden = true;
    pesan.className = "adm-msg err";

    if (sandi.length < 12 || sandi.length > 100) {
      pesan.textContent = "Kata sandi harus 12-100 karakter.";
      return;
    }
    if (sandi !== konfirmasi) {
      pesan.textContent = "Konfirmasi kata sandi tidak cocok.";
      return;
    }

    kirim.disabled = true;
    try {
      const hasil = await resetSandiAkun(user, sandi);
      form.reset();
      if (hasil.lokal) {
        pesan.className = "adm-msg ok";
        pesan.textContent = "Kata sandi akun lokal berhasil direset di browser ini.";
      } else {
        kode.value = hasil.kode;
        kode.hidden = false;
        pesan.className = "adm-msg ok";
        pesan.textContent = "Ganti objek akun ini di js/data/admin.js dengan kode berikut, lalu unggah ulang website.";
      }
    } catch (err) {
      const alasan = {
        "akun-lokal-rusak": "Data akun lokal rusak. Hapus data situs lalu daftar kembali.",
        "akun-tidak-ditemukan": "Akun yang sedang masuk tidak ditemukan.",
        "penyimpanan-gagal": "Kata sandi tidak dapat disimpan di browser ini."
      };
      pesan.textContent = err.message === "tidak-aman"
        ? "Reset sandi butuh HTTPS atau Live Server (localhost)."
        : alasan[err.message] || "Kata sandi gagal direset. Coba lagi.";
    } finally {
      kirim.disabled = false;
    }
  });
}

function mulai() {
  const s = sesi();
  if (!s) { location.replace("../masukmin/"); return; }
  aturRoleTampilan(s.role || "admin");
  const namaProfil = formProfil(s.user, s.nama);
  perbaruiHeader(namaProfil, s.user);
  Object.keys(DATA).forEach((n) => { draf[n] = muat(n); });
  $("keluar").addEventListener("click", () => { keluar(); location.replace("../masukmin/"); });
  pasangToggleKataSandi();
  formAkun();
  formResetSandi(s.user);
  if (roleAktif === "admin") gambarRoleLokal(s.user);
  document.querySelectorAll("[data-admin-tab]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      pilihTab(a.dataset.adminTab, true);
    });
  });
  gambar();
  $("app").hidden = false;
  // Tutup dashboard otomatis saat sesi habis
  setTimeout(() => { keluar(); location.replace("../masukmin/"); }, Math.max(0, s.exp - Date.now()));
}

mulai();
