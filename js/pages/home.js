/* home.js - Beranda: angka statistik mengikuti data */
import { $ } from "../core/utils.js";
import { orang } from "../data/dosen.js";
import { kegiatan } from "../data/kegiatan.js";

$("statPimpinan").textContent = String(orang.length);   // Dekan + Kaprodi + dosen
$("statKegiatan").textContent = String(kegiatan.length);
