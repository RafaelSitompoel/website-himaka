/* struktur.js - Pimpinan (Dekan, Kaprodi) dan daftar dosen */
import { $ } from "../core/utils.js";
import { kartuOrang } from "../components/kartu.js";
import { orang } from "../data/dosen.js";

const KETERANGAN = {
  Dekan: "Pimpinan Fakultas",
  Kaprodi: "Ketua Program Studi Informatika",
  Dosen: "Dosen Informatika"
};

["Dekan", "Kaprodi"].forEach((peran) => {
  orang.filter((o) => o.peran === peran)
    .forEach((o) => $("lead").appendChild(kartuOrang(peran, o.nama, KETERANGAN[peran], false, o.foto)));
});

const dosen = orang.filter((o) => o.peran === "Dosen");
$("jmlDosen").textContent = String(dosen.length);
dosen.forEach((o) => $("dosen").appendChild(kartuOrang("", o.nama, KETERANGAN.Dosen, true, o.foto)));
