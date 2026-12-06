/* pengumuman.js */
import { $ } from "../core/utils.js";
import { kartuTanggal } from "../components/kartu.js";
import { pengumuman } from "../data/pengumuman.js";

pengumuman.forEach((a) => $("annlist").appendChild(kartuTanggal(a.tgl, a.bln, a.judul, a.isi)));
