const SVG_NS = "http://www.w3.org/2000/svg";

function gambarIkon(tombol, terlihat) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const mata = document.createElementNS(SVG_NS, "path");
  mata.setAttribute("d", "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z");
  svg.appendChild(mata);

  if (terlihat) {
    const garis = document.createElementNS(SVG_NS, "path");
    garis.setAttribute("d", "m3 3 18 18");
    svg.appendChild(garis);
  } else {
    const pupil = document.createElementNS(SVG_NS, "circle");
    pupil.setAttribute("cx", "12");
    pupil.setAttribute("cy", "12");
    pupil.setAttribute("r", "3");
    svg.appendChild(pupil);
  }

  tombol.replaceChildren(svg);
}

export function pasangToggleKataSandi(root = document) {
  root.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.closest(".password-field")) return;

    const field = document.createElement("span");
    field.className = "password-field";
    input.before(field);
    field.appendChild(input);

    const tombol = document.createElement("button");
    tombol.className = "password-toggle";
    tombol.type = "button";
    tombol.setAttribute("aria-label", "Tampilkan kata sandi");
    tombol.setAttribute("aria-pressed", "false");
    tombol.title = "Tampilkan kata sandi";

    const ubahVisibilitas = (terlihat) => {
      input.type = terlihat ? "text" : "password";
      const label = terlihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi";
      tombol.setAttribute("aria-label", label);
      tombol.setAttribute("aria-pressed", String(terlihat));
      tombol.title = label;
      gambarIkon(tombol, terlihat);
    };

    tombol.addEventListener("click", () => ubahVisibilitas(input.type === "password"));
    field.appendChild(tombol);
    gambarIkon(tombol, false);
    input.form?.addEventListener("reset", () => ubahVisibilitas(false));
  });
}
