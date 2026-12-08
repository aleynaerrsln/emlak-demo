/** Küçük, bağımlılıksız yardımcılar. */
App.utils = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const tl = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
  const money = (n) => `₺${tl.format(Math.round(n))}`;
  /** 68.500.000 → "68,5 Mn ₺" gibi kısa yazım */
  const moneyShort = (n) => {
    if (n >= 1e6) return `${(n / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} Mn ₺`;
    return `${tl.format(n)} ₺`;
  };
  const priceLabel = (l) => (l.type === "kiralik" ? `${money(l.price)}<small>/ay</small>` : money(l.price));

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = () => window.matchMedia("(hover: none)").matches;

  const pad = (n) => String(n).padStart(2, "0");
  const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const TR_DAYS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const TR_MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const longDate = (d) => `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][d.getDay()]}`;

  /** Telefon alanını 05xx xxx xx xx biçiminde maskele */
  const maskPhone = (input) => {
    input.addEventListener("input", () => {
      const d = input.value.replace(/\D/g, "").slice(0, 11);
      const parts = [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean);
      input.value = parts.join(" ");
    });
  };
  const validPhone = (v) => /^05\d{9}$/.test(v.replace(/\D/g, ""));

  const icon = (id) => `<svg><use href="#i-${id}"/></svg>`;

  return { $, $$, esc, money, moneyShort, priceLabel, clamp, lerp, reducedMotion, isTouch, dateKey, TR_DAYS, TR_MONTHS, longDate, maskPhone, validPhone, icon };
})();
