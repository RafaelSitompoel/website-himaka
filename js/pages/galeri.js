/* galeri.js - Daftar album dan tampilan foto + deskripsi saat album diklik */
import { $, el } from "../core/utils.js";
import { ubinAlbum, urlFoto } from "../components/kartu.js";
import { galeri } from "../data/galeri.js";

const dlg = $("dlg");
let album = null;
let iBagian = 0;
let iFoto = 0;

function gambarFoto(b) {
  const kotak = $("dFoto");
  kotak.replaceChildren();
  const daftar = b.foto || [];
  if (!daftar.length) return;
  const f = daftar[iFoto];
  const img = el("img", "v-img");
  img.src = urlFoto(f.src);
  img.alt = f.ket || b.judul;
  kotak.appendChild(img);
  if (f.ket) kotak.appendChild(el("p", "muted v-ket", f.ket));
  if (daftar.length > 1) {
    const th = el("div", "v-thumb");
    daftar.forEach((x, i) => {
      const tb = el("button", "v-th" + (i === iFoto ? " on" : ""));
      tb.type = "button";
      tb.setAttribute("aria-label", "Foto " + (i + 1) + " dari " + daftar.length);
      const im = el("img");
      im.src = urlFoto(x.src);
      im.alt = "";
      tb.appendChild(im);
      tb.addEventListener("click", () => { iFoto = i; gambarFoto(b); });
      th.appendChild(tb);
    });
    kotak.appendChild(th);
  }
}

function gambarTeks(b) {
  const t = $("dTeks");
  t.replaceChildren();
  t.appendChild(el("h4", "v-sub", b.judul));
  (b.teks || []).forEach((x) => {
    if (Array.isArray(x)) {
      const dl = el("dl", "v-info");
      x.forEach(([k, v]) => { dl.appendChild(el("dt", null, k)); dl.appendChild(el("dd", null, v)); });
      t.appendChild(dl);
    } else {
      t.appendChild(el("p", null, x));
    }
  });
}

function gambarBagian() {
  const b = album.bagian[iBagian];
  const tab = $("dTab");
  tab.replaceChildren();
  tab.hidden = album.bagian.length < 2;
  if (album.bagian.length > 1) album.bagian.forEach((x, i) => {
    const tb = el("button", "adm-tab" + (i === iBagian ? " on" : ""), "Bagian " + (i + 1));
    tb.type = "button";
    tb.setAttribute("role", "tab");
    tb.setAttribute("aria-selected", String(i === iBagian));
    tb.addEventListener("click", () => { iBagian = i; iFoto = 0; gambarBagian(); });
    tab.appendChild(tb);
  });
  gambarFoto(b);
  gambarTeks(b);
}

function buka(g) {
  album = g;
  iBagian = 0;
  iFoto = 0;
  $("dJudul").textContent = g.judul;
  gambarBagian();
  dlg.showModal();
  dlg.scrollTop = 0;
}

galeri.forEach((g) => $("gal").appendChild(ubinAlbum(g, buka)));
$("dTutup").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // klik di luar kotak = tutup
