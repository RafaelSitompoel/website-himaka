/* utils.js - Fungsi bantu yang dipakai banyak file */

export const $ = (id) => document.getElementById(id);

// Buat elemen dengan teks aman (textContent, bukan innerHTML)
export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// Buang karakter kontrol dan tanda < >
export function bersihkan(s) {
  return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, "").trim();
}

export function emailValid(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}
