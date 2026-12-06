/* layout.js - Memasukkan header dan footer yang sama ke semua halaman.
   Isi header/footer ada di folder partials/. */
import { $, el } from "./utils.js";
import { initNavbar } from "../components/navbar.js";

const root = document.body.dataset.root || "";   // "" di index.html, "../" di folder pages/
const halaman = document.body.dataset.page;

async function ambil(nama) {
  const r = await fetch(root + "partials/" + nama + ".html");
  if (!r.ok) throw new Error("Gagal memuat " + nama);
  return (await r.text()).replaceAll("{{root}}", root);
}

function tandaiMenuAktif() {
  document.querySelectorAll("nav [data-page]").forEach((a) => {
    const aktif = a.dataset.page === halaman;
    a.classList.toggle("on", aktif);
    if (aktif && a.closest(".sub")) $("dd").classList.add("on");
  });
}

export async function muatLayout() {
  try {
    const [header, footer] = await Promise.all([ambil("header"), ambil("footer")]);
    $("site-header").outerHTML = header;   // ganti penampung, supaya navbar bisa menempel di atas
    $("site-footer").outerHTML = footer;
    tandaiMenuAktif();
    initNavbar();
  } catch (e) {
    const info = el("div", "notice",
      "Menu tidak dapat dimuat. Buka website lewat Live Server atau hosting, bukan dengan klik dua kali file.");
    document.body.prepend(info);
  }
}
