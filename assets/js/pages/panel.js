/**
 * Danışman paneli: siteden gelen randevu ve değerleme taleplerini listeler.
 * Demo'da veri tarayıcıda (localStorage) tutulur; gerçek kurulumda store.js API'ye bağlanır.
 */
(() => {
  const { $, $$, esc, icon, longDate, dateKey } = App.utils;
  const store = App.store;
  let tab = "bookings";

  $$("[data-brand-name]").forEach((el) => (el.textContent = App.config.brand.name));
  $("[data-today]").textContent = longDate(new Date());

  const STATUS = { bekliyor: "Bekliyor", onaylandi: "Onaylandı", iptal: "İptal" };

  const kpis = (items) => [
    ["Toplam", items.length],
    ["Bekleyen", items.filter((b) => b.status === "bekliyor").length],
    ["Onaylı", items.filter((b) => b.status === "onaylandi").length],
    ["Bugün", items.filter((b) => b.date === dateKey(new Date())).length],
  ];

  const renderBookings = () => {
    const items = store.bookings().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    $("[data-kpis]").innerHTML = kpis(items).map(([k, v], i) => `<div class="kpi" style="animation-delay:${i * 0.06}s"><small>${k}</small><b>${v}</b></div>`).join("");

    if (!items.length) {
      $("[data-list]").innerHTML = `<div class="empty">${icon("calendar")}<p>Henüz randevu yok. Siteden bir randevu oluşturun ya da “Örnek veri ekle”ye tıklayın.</p></div>`;
      return;
    }
    $("[data-list]").innerHTML =
      `<div class="row row--head"><span>Tarih</span><span>Müşteri</span><span>Görüşme</span><span>Durum</span><span></span></div>` +
      items.map((b, i) => `
        <div class="row" style="animation-delay:${i * 0.04}s">
          <div class="when"><b>${b.time}</b><span class="muted">${longDate(new Date(b.date + "T00:00:00"))}</span></div>
          <div><b>${esc(b.name)}</b><span class="muted">${esc(b.phone)}</span></div>
          <div><b>${esc(b.listingName)}</b><span class="muted">${b.note ? esc(b.note) : "—"} · ${b.code}</span></div>
          <div><span class="status status--${b.status}">${STATUS[b.status]}</span></div>
          <div class="row__actions">
            ${b.status !== "onaylandi" ? `<button data-act="onaylandi" data-code="${b.code}">${icon("check")} Onayla</button>` : ""}
            ${b.status !== "iptal" ? `<button data-act="iptal" data-code="${b.code}">${icon("close")} İptal</button>` : ""}
          </div>
        </div>`).join("");
  };

  const renderLeads = () => {
    const items = store.leads().reverse();
    $("[data-kpis]").innerHTML = [["Toplam talep", items.length], ["Bu hafta", items.filter((l) => Date.now() - new Date(l.createdAt) < 7 * 864e5).length]]
      .map(([k, v]) => `<div class="kpi"><small>${k}</small><b>${v}</b></div>`).join("");
    $("[data-list]").innerHTML = items.length
      ? `<div class="row row--head"><span>Tarih</span><span>Müşteri</span><span>Mülk</span><span>Alan</span><span></span></div>` +
        items.map((l) => `
          <div class="row">
            <div class="when"><span class="muted">${new Date(l.createdAt).toLocaleDateString("tr-TR")}</span></div>
            <div><b>${esc(l.vname)}</b><span class="muted">${esc(l.vphone)}</span></div>
            <div><b>${esc(l.vtype)} · ${esc(l.vrooms)}</b><span class="muted">${esc(l.vdistrict)} · Bina yaşı ${esc(l.vage)}</span></div>
            <div><b>${esc(l.varea)} m²</b></div><div></div>
          </div>`).join("")
      : `<div class="empty">${icon("calendar")}<p>Henüz değerleme talebi yok.</p></div>`;
  };

  const render = () => {
    $("[data-title]").textContent = tab === "bookings" ? "Randevular" : "Değerleme Talepleri";
    $("[data-demo]").style.display = tab === "bookings" ? "" : "none";
    tab === "bookings" ? renderBookings() : renderLeads();
  };

  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    tab = b.dataset.tab;
    $$("[data-tab]").forEach((x) => x.classList.toggle("is-active", x === b));
    render();
  }));

  $("[data-list]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    store.updateBooking(btn.dataset.code, { status: btn.dataset.act });
    render();
  });

  // Sunum için örnek randevular
  $("[data-demo]").addEventListener("click", () => {
    const names = [["Zeynep Yılmaz", "0532 418 22 90"], ["Mert Demir", "0544 301 77 12"], ["Hande Koç", "0505 612 48 30"]];
    names.forEach(([name, phone], i) => {
      const d = new Date(); d.setDate(d.getDate() + i + 1);
      if (d.getDay() === 0) d.setDate(d.getDate() + 1);
      const l = App.listings[i];
      store.addBooking({ date: dateKey(d), time: App.config.booking.slots[i * 2 + 1], listing: l.id, listingName: `Yer gösterimi: ${l.title}`, name, phone, email: "", note: i === 0 ? "Hafta içi akşam tercih ederim" : "" });
    });
    render();
  });

  window.addEventListener("storage", render); // site başka sekmede açıkken anlık güncelle
  render();
})();
