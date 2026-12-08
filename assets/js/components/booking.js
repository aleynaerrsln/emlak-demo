/**
 * Online randevu: 3 adımlı akış (tarih/saat → bilgiler → onay).
 * Dolu saatler store üzerinden kontrol edilir; panel.html aynı veriyi okur.
 */
App.booking = (() => {
  const { $, $$, esc, dateKey, TR_DAYS, TR_MONTHS, longDate, maskPhone, validPhone } = App.utils;
  const cfg = App.config.booking;
  const state = { date: null, time: null, listing: "ofis" };
  let root;

  const days = () => {
    const out = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    for (let i = 0; out.length < cfg.daysAhead; i++) {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      out.push(x);
    }
    return out;
  };

  /** Bugün için geçmiş saatleri ve dolu saatleri kapat */
  const slotAvailable = (date, time) => {
    const [h, m] = time.split(":").map(Number);
    const t = new Date(date);
    t.setHours(h, m, 0, 0);
    if (t.getTime() < Date.now() + 60 * 60 * 1000) return false;
    return !App.store.isSlotTaken(dateKey(date), time);
  };
  const freeCount = (date) => cfg.slots.filter((s) => slotAvailable(date, s)).length;

  const selectFirstDay = () => {
    const d = days().find((x) => !cfg.closedWeekdays.includes(x.getDay()) && freeCount(x) > 0);
    state.date = d ? dateKey(d) : null;
  };

  const renderDays = () => {
    const list = days();
    $("[data-b-days]", root).innerHTML = list
      .map((d) => {
        const closed = cfg.closedWeekdays.includes(d.getDay()) || freeCount(d) === 0;
        const key = dateKey(d);
        return `<button type="button" class="day${state.date === key ? " is-selected" : ""}" data-day="${key}" ${closed ? "disabled" : ""}>
          <small>${TR_DAYS[d.getDay()]}</small><b>${d.getDate()}</b><em>${closed ? "Kapalı" : `${freeCount(d)} boş`}</em></button>`;
      })
      .join("");
    const first = list[0], last = list[list.length - 1];
    $("[data-b-month]", root).textContent =
      first.getMonth() === last.getMonth() ? `${TR_MONTHS[first.getMonth()]} ${first.getFullYear()}` : `${TR_MONTHS[first.getMonth()]} – ${TR_MONTHS[last.getMonth()]}`;
  };

  const renderSlots = () => {
    const box = $("[data-b-slots]", root);
    if (!state.date) { box.innerHTML = ""; return; }
    const d = new Date(state.date + "T00:00:00");
    box.innerHTML = cfg.slots
      .map((s) => `<button type="button" class="slot${state.time === s ? " is-selected" : ""}" data-slot="${s}" ${slotAvailable(d, s) ? "" : "disabled"}>${s}</button>`)
      .join("");
  };

  const updateFoot = () => {
    const ok = state.date && state.time;
    $("[data-b-next]", root).disabled = !ok;
    $("[data-b-hint]", root).textContent = ok ? `${longDate(new Date(state.date + "T00:00:00"))} · ${state.time}` : state.date ? "Bir saat seçin" : "Bir gün ve saat seçin";
  };

  const step = (n) => {
    $$("[data-bpane]", root).forEach((p) => p.classList.toggle("is-active", +p.dataset.bpane === n));
    $$("[data-bstep-label]", root).forEach((s) => s.classList.toggle("is-on", +s.dataset.bstepLabel <= n));
  };

  const listingName = () => {
    if (state.listing === "ofis") return "Ofiste tanışma görüşmesi";
    if (state.listing === "online") return "Online görüntülü görüşme";
    const l = App.listings.find((x) => x.id === state.listing);
    return l ? `Yer gösterimi: ${l.title}` : "";
  };

  const fillListingSelect = () => {
    const sel = $("[data-b-listing]", root);
    sel.innerHTML =
      `<option value="ofis">Ofiste tanışma görüşmesi</option><option value="online">Online görüntülü görüşme</option>` +
      `<optgroup label="Yerinde gösterim">${App.listings.map((l) => `<option value="${l.id}">${esc(l.title)} · ${esc(l.district)}</option>`).join("")}</optgroup>`;
    sel.addEventListener("change", () => (state.listing = sel.value));
  };

  /** İlan modalından gelindiğinde ilgili ilanı seçili getir */
  const preselect = (id) => {
    state.listing = id;
    const sel = $("[data-b-listing]", root);
    sel.value = id;
    sel.dispatchEvent(new Event("change"));
    step(0);
    root.animate([{ boxShadow: "0 0 0 0 rgba(176,138,82,.6)" }, { boxShadow: "0 0 0 14px rgba(176,138,82,0)" }], { duration: 1200, delay: 700 });
  };

  const init = () => {
    root = $("[data-booker]");
    fillListingSelect();
    selectFirstDay();
    renderDays();
    renderSlots();
    updateFoot();

    root.addEventListener("click", (e) => {
      const d = e.target.closest("[data-day]");
      if (d && !d.disabled) {
        state.date = d.dataset.day;
        state.time = null;
        $$(".day", root).forEach((x) => x.classList.toggle("is-selected", x === d));
        renderSlots();
        updateFoot();
      }
      const s = e.target.closest("[data-slot]");
      if (s && !s.disabled) {
        state.time = s.dataset.slot;
        $$(".slot", root).forEach((x) => x.classList.toggle("is-selected", x === s));
        updateFoot();
      }
    });

    $("[data-b-next]", root).addEventListener("click", () => {
      $("[data-b-summary]", root).textContent = `${listingName()} — ${longDate(new Date(state.date + "T00:00:00"))}, saat ${state.time}`;
      step(1);
      setTimeout(() => $("#b-name").focus({ preventScroll: true }), 300);
    });
    $("[data-b-back]", root).addEventListener("click", () => step(0));

    const form = $("[data-b-form]", root);
    $$("[data-phone-mask]").forEach(maskPhone);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = form.elements;
      const name = f.name.value.trim();
      const phone = f.phone.value.trim();
      f.name.classList.toggle("is-invalid", name.length < 3);
      f.phone.classList.toggle("is-invalid", !validPhone(phone));
      if (name.length < 3 || !validPhone(phone)) { App.ui.toast("Lütfen ad ve telefon bilgisini kontrol edin", "close"); return; }

      const rec = App.store.addBooking({
        date: state.date, time: state.time, listing: state.listing, listingName: listingName(),
        name, phone, email: f.email.value.trim(), note: f.note.value.trim(),
      });
      $("[data-b-success-text]", root).textContent =
        `${name.split(" ")[0]}, ${longDate(new Date(rec.date + "T00:00:00"))} saat ${rec.time} için randevunuz alındı. Danışmanımız kısa süre içinde ${phone} numarasından sizi arayarak teyit edecek.`;
      $("[data-b-code]", root).textContent = `Randevu kodu: ${rec.code}`;
      step(2);
      App.ui.toast("Randevunuz oluşturuldu", "calendar");
    });

    $("[data-b-reset]", root).addEventListener("click", () => {
      form.reset();
      state.time = null;
      selectFirstDay();
      renderDays(); renderSlots(); updateFoot(); step(0);
    });
  };

  return { init, preselect };
})();
