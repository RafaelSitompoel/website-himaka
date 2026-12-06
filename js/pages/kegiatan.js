/* kegiatan.js */
import { $ } from "../core/utils.js";
import { kartuTanggal } from "../components/kartu.js";
import { kegiatan } from "../data/kegiatan.js";

kegiatan.forEach((k, i) => {
  const no = (i < 9 ? "0" : "") + (i + 1);
  $("keg").appendChild(kartuTanggal(no, k.bulan, k.judul, k.isi));
});
