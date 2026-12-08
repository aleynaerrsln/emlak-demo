/**
 * İlan galerisi: oda sekmeleri, ileri/geri, sayaç, küçük resimler,
 * klavye (← →), kaydırma (mobil) ve tam ekran.
 */
App.gallery = (() => {
  const { $, $$, esc, icon } = App.utils;

  /** Bir ilanın galerisindeki oda adları (sırasıyla, tekrarsız) */
  const roomsOf = (l) => [...new Set(l.gallery.map((g) => g.room))];

  const markup = (l) => {
    const rooms = roomsOf(l);
    return `
      <div class="qv__gallery" data-gallery>
        <div class="gal__stage" data-gal-stage>
          ${l.gallery.map((g, i) => `<img src="${App.img(g.img, 1600)}" alt="${esc(l.title)} — ${esc(g.room)}"${i === 0 ? ' class="is-active"' : ' loading="lazy"'}>`).join("")}
        </div>
        <div class="gal__rooms" data-gal-rooms>
          ${rooms.map((r, i) => `<button type="button" data-room="${esc(r)}"${i === 0 ? ' class="is-active"' : ""}>${esc(r)} <i>${l.gallery.filter((g) => g.room === r).length}</i></button>`).join("")}
        </div>
        <div class="gal__tools"><span class="gal__label" data-gal-label></span></div>
        <button type="button" class="gal__full" data-gal-full aria-label="Tam ekran">${icon("expand")}</button>
        <button type="button" class="gal__nav gal__nav--prev" data-gal-prev aria-label="Önceki fotoğraf">${icon("arrow-left")}</button>
        <button type="button" class="gal__nav gal__nav--next" data-gal-next aria-label="Sonraki fotoğraf">${icon("arrow")}</button>
        <div class="gal__thumbs" data-gal-thumbs>
          ${l.gallery.map((g, i) => `<button type="button" data-thumb="${i}"${i === 0 ? ' class="is-active"' : ""} aria-label="${esc(g.room)} fotoğrafı"><img src="${App.img(g.img, 240)}" alt=""><span>${esc(g.room)}</span></button>`).join("")}
        </div>
      </div>`;
  };

  /** Oda dağılımı listesi; galeride karşılığı olan satıra tıklanınca o odaya gider */
  const planMarkup = (l) => {
    if (!l.plan?.length) return "";
    const rooms = roomsOf(l);
    const max = Math.max(...l.plan.map((p) => p[1]));
    return `
      <div class="plan">
        <div class="plan__head"><span>Oda dağılımı</span><span>Net m²</span></div>
        ${l.plan.map(([name, m2]) => {
          const room = rooms.find((r) => name.includes(r.split(" ")[0]));
          return `<button type="button" class="plan__row"${room ? ` data-room="${esc(room)}"` : " disabled"}>
            <span class="plan__name">${esc(name)}${room ? icon("image") : ""}</span>
            <span class="plan__bar"><i style="--w:${Math.max(8, (m2 / max) * 100)}%"></i></span>
            <b>${m2} m²</b>
          </button>`;
        }).join("")}
      </div>`;
  };

  const mount = (root, l) => {
    const gal = $("[data-gallery]", root);
    const imgs = $$("[data-gal-stage] img", gal);
    const thumbs = $$("[data-thumb]", gal);
    const roomBtns = $$("[data-gal-rooms] [data-room]", gal);
    const label = $("[data-gal-label]", gal);
    let cur = 0;
    const centerIn = (el) => {
      if (!el) return;
      const box = el.parentElement;
      box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
    };

    const go = (n) => {
      cur = (n + imgs.length) % imgs.length;
      const room = l.gallery[cur].room;
      imgs.forEach((im, k) => im.classList.toggle("is-active", k === cur));
      thumbs.forEach((t, k) => t.classList.toggle("is-active", k === cur));
      roomBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.room === room));
      const same = l.gallery.filter((g) => g.room === room);
      const idx = l.gallery.slice(0, cur + 1).filter((g) => g.room === room).length;
      label.innerHTML = `<b>${esc(room)}</b>${same.length > 1 ? ` ${idx}/${same.length}` : ""} <em>· ${cur + 1} / ${imgs.length}</em>`;
      // scrollIntoView galerinin kendisini de kaydırdığı için yalnızca şeritleri kaydır
      centerIn(thumbs[cur]);
      centerIn(roomBtns.find((b) => b.dataset.room === room));
    };
    const goRoom = (room) => go(l.gallery.findIndex((g) => g.room === room));

    $("[data-gal-prev]", gal).addEventListener("click", () => go(cur - 1));
    $("[data-gal-next]", gal).addEventListener("click", () => go(cur + 1));
    thumbs.forEach((t, i) => t.addEventListener("click", () => go(i)));
    // Hem galerideki oda sekmeleri hem de "Oda dağılımı" satırları
    $$("[data-room]", root).forEach((b) => b.addEventListener("click", () => goRoom(b.dataset.room)));

    // Tam ekran
    const fullBtn = $("[data-gal-full]", gal);
    const setFull = (on) => {
      gal.classList.toggle("is-full", on);
      fullBtn.innerHTML = icon(on ? "close" : "expand");
      fullBtn.setAttribute("aria-label", on ? "Tam ekrandan çık" : "Tam ekran");
    };
    fullBtn.addEventListener("click", () => setFull(!gal.classList.contains("is-full")));
    $("[data-gal-stage]", gal).addEventListener("click", () => setFull(true));

    // Klavye: ← → gezinme, Esc önce tam ekrandan çıkar
    const onKey = (e) => {
      if (!document.body.contains(gal)) return document.removeEventListener("keydown", onKey, true);
      if (e.key === "ArrowRight") go(cur + 1);
      if (e.key === "ArrowLeft") go(cur - 1);
      if (e.key === "Escape" && gal.classList.contains("is-full")) { e.stopImmediatePropagation(); setFull(false); }
    };
    document.addEventListener("keydown", onKey, true);

    // Mobilde parmakla kaydırma
    let x0 = null;
    gal.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    gal.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    go(0);
  };

  return { markup, planMarkup, mount };
})();
