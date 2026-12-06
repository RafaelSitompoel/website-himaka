/* navbar.js - Perilaku menu: tombol hamburger dan dropdown About Us */
import { $ } from "../core/utils.js";

export function initNavbar() {
  $("burger").onclick = function () {
    const buka = $("nav").classList.toggle("show");
    this.setAttribute("aria-expanded", String(buka));
  };

  $("dd").onclick = function (e) {
    e.stopPropagation();
    const buka = $("has").classList.toggle("open");
    this.setAttribute("aria-expanded", String(buka));
  };

  document.addEventListener("click", () => {
    $("has").classList.remove("open");
    $("dd").setAttribute("aria-expanded", "false");
  });
}
