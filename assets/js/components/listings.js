/** Portföy: kart listesi, filtreleme, favoriler, arama, ilan detay modalı. */
App.listingsUI = (() => {
  const { $, $$, esc, priceLabel, icon } = App.utils;
  const store = App.store;
  let grid, filter = { type: "all" };

  const card = (l, i) => `
    <article class="card" data-id="${l.id}" data-cursor-label="İncele" data-reveal style="--d:${(i % 3) * 0.12}s">
      <div class="card__media media">
        <img src="${App.img(l.cover, 900)}" alt="${esc(l.title)}" loading="lazy">
        <div class="card__badges">
          <span class="badge ${l.type === "satilik" ? "badge--accent" : ""}">${l.type === "satilik" ? "Satılık" : "Kiralık"}</span>
          <span class="badge">${esc(l.category)}</span>
        </div>
        <button class="fav${store.isFav(l.id) ? " is-on" : ""}" data-fav="${l.id}" aria-label="Favorilere ekle">
          <svg viewBox="0 0 24 24"><use href="#i-heart"/></svg>
        </button>
        <div class="card__price-tag">${priceLabel(l)}</div>
      </div>
      <div class="card__body">
        <div class="card__loc">${esc(l.district)} · ${esc(l.neighborhood)}</div>
        <h3 class="card__title">${esc(l.title)}</h3>
        <div class="specs">
          <span>${icon("bed")}${esc(l.rooms)}</span>
          <span>${icon("area")}${l.area} m²</span>
          <span>${icon("layers")}${esc(l.floor)}</span>
        </div>
      </div>
    </article>`;

  const matches = (l) => {
    if (filter.type === "fav") return store.isFav(l.id);
    if (filter.type !== "all" && l.type !== filter.type) return false;
    if (filter.district && l.district !== filter.district) return false;
    if (filter.category && l.category !== filter.category) return false;
    if (filter.rooms && parseInt(l.rooms, 10) < +filter.rooms) return false;
    return true;
  };

  const render = (animate = true) => {
    const items = App.listings.filter(matches);
    const active = [filter.district, filter.category, filter.rooms && `${filter.rooms}+ oda`].filter(Boolean);
    const bar = active.length
      ? `<div class="filter-bar"><span>${active.map(esc).join(" · ")} — <b>${items.length} ilan</b></span><button type="button" data-clear-filter>Filtreyi temizle ✕</button></div>`
      : "";
    const paint = () => {
      grid.innerHTML = bar + (items.length
        ? items.map(card).join("")
        : `<p class="lead" style="grid-column:1/-1;text-align:center;margin-inline:auto">${
            filter.type === "fav" ? "Henüz favori ilanınız yok. Kartlardaki ♡ simgesiyle ekleyebilirsiniz." : "Bu kriterlere uygun ilan bulunamadı. Talebinizi bırakın, portföy dışı seçenekleri size özel arayalım."
          }</p>`);
      App.motion.reveal(grid);
    };
    if (!animate) return paint();
    $$(".card", grid).forEach((c) => c.classList.add("is-hiding"));
    setTimeout(paint, 380);
  };

  const updateFavCount = () => {
    const n = store.favs().length;
    $("[data-fav-count]").textContent = n ? `(${n})` : "";
  };

  /* ---------- İlan detayı ---------- */
  const openDetail = (id) => {
    const l = App.listings.find((x) => x.id === id);
    if (!l) return;
    const html = `
      <div class="qv">
        ${App.gallery.markup(l)}
        <div class="qv__info">
          <span class="qv__id">İLAN NO ${l.id}</span>
          <h3 class="qv__title">${esc(l.title)}</h3>
          <div class="card__loc">${esc(l.district)} · ${esc(l.neighborhood)}</div>
          <div class="qv__price">${priceLabel(l)}</div>
          <div class="qv__grid">
            <div><small>Oda</small><b>${esc(l.rooms)}</b></div>
            <div><small>Alan</small><b>${l.area} m²</b></div>
            <div><small>Kat</small><b>${esc(l.floor)}</b></div>
            <div><small>Bina yaşı</small><b>${l.age}</b></div>
            <div><small>Tip</small><b>${esc(l.category)}</b></div>
            <div><small>Durum</small><b>${l.type === "satilik" ? "Satılık" : "Kiralık"}</b></div>
          </div>
          <p class="muted">${esc(l.desc)}</p>
          ${App.gallery.planMarkup(l)}
          <div class="qv__tags">${l.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div class="qv__actions">
            <button class="btn" data-qv-book>${icon("calendar")} Yer Gösterimi Planla</button>
            <button class="fav${store.isFav(l.id) ? " is-on" : ""}" style="position:static;width:54px;height:54px;border:1px solid var(--c-line)" data-fav="${l.id}" aria-label="Favorilere ekle"><svg viewBox="0 0 24 24"><use href="#i-heart"/></svg></button>
          </div>
        </div>
      </div>`;

    App.ui.modal.open(html, (root) => {
      App.gallery.mount(root, l);
      $("[data-qv-book]", root).addEventListener("click", () => {
        App.ui.modal.close();
        App.booking.preselect(l.id);
        App.ui.scrollToId("randevu");
      });
    });
  };

  const init = () => {
    grid = $("[data-listings]");
    render(false);
    updateFavCount();

    const listChips = App.ui.chips($('[data-chips="listings"]'), (v) => { filter = { type: v }; render(); });

    // Kart tıklama & favori (olay delegasyonu: modal içi butonlar da yakalanır)
    document.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        e.stopPropagation();
        const on = store.toggleFav(favBtn.dataset.fav);
        $$(`[data-fav="${favBtn.dataset.fav}"]`).forEach((b) => b.classList.toggle("is-on", on));
        App.ui.toast(on ? "Favorilerinize eklendi" : "Favorilerden çıkarıldı", "heart");
        updateFavCount();
        if (filter.type === "fav") render();
        return;
      }
      if (e.target.closest("[data-clear-filter]")) {
        filter = { type: filter.type };
        $("[data-search]").reset();
        render();
        return;
      }
      const c = e.target.closest(".card[data-id]");
      if (c) openDetail(c.dataset.id);
    });

    // Hero arama formu → portföyü filtrele ve oraya kaydır
    const form = $("[data-search]");
    const typeChips = App.ui.chips($('[data-chips="search"]'));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      filter = { type: typeChips.value(), district: fd.get("district"), category: fd.get("category"), rooms: fd.get("rooms") };
      // Portföy sekmelerini arama türüyle eşitle
      const tab = $(`[data-chips="listings"] .chip[data-value="${filter.type}"]`);
      $$('[data-chips="listings"] .chip').forEach((x) => x.classList.toggle("is-active", x === tab));
      listChips.sync();
      render();
      App.ui.scrollToId("portfoy");
      const n = App.listings.filter(matches).length;
      App.ui.toast(`${n} ilan bulundu`, "pin");
    });
  };

  return { init, openDetail };
})();
