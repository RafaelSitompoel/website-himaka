/* kepengurusan.js */
import { $ } from "../core/utils.js";
import { kartuOrang } from "../components/kartu.js";
import { pengurus } from "../data/pengurus.js";

pengurus.forEach((p) => $("org").appendChild(kartuOrang(p.jabatan, p.nama, "Periode 2026/2027", false, p.foto)));
