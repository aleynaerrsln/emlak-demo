/** Genel arayüz: preloader, header, menü, chips, modal, toast, config bağlama. */
App.ui = (() => {
  const { $, $$, icon } = App.utils;

  /* ---------- Config değerlerini sayfaya yaz ---------- */
  const bindConfig = () => {
    const { brand, contact, social } = App.config;
    const set = (sel, fn) => $$(sel).forEach(fn);
    set("[data-brand-name]", (el) => (el.textContent = brand.name));
    set("[data-brand-suffix]", (el) => (el.textContent = brand.suffix));
    set("[data-phone]", (el) => (el.textContent = contact.phone));
    set("[data-phone-link]", (el) => (el.href = `tel:${contact.phoneRaw}`));
    set("[data-email]", (el) => (el.textContent = contact.email));
    set("[data-email-link]", (el) => (el.href = `mailto:${contact.email}`));
    set("[data-address]", (el) => (el.textContent = contact.address));
    set("[data-hours]", (el) => (el.textContent = contact.hours));
    set("[data-year]", (el) => (el.textContent = new Date().getFullYear()));
    set("[data-years]", (el) => (el.textContent = new Date().getFullYear() - brand.founded));
    set("[data-founded]", (el) => (el.innerHTML = `${brand.founded}<small>KURULUŞ</small>`));
    set("[data-social]", (el) => (el.href = social[el.dataset.social] || "#"));
    set("[data-map]", (el) => (el.src = contact.mapEmbed));
    set("[data-whatsapp]", (el) => (el.href = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent("Merhaba, web siteniz üzerinden ulaşıyorum.")}`));
    set("[data-img]", (el) => (el.src = App.img(el.dataset.img, 1200)));
    document.title = `${brand.name} ${brand.suffix} — ${brand.tagline.replace(/\.$/, "")}`;

    const districts = [...new Set(App.listings.map((l) => l.district))].sort((a, b) => a.localeCompare(b, "tr"));
    set("[data-district-options]", (sel) => {
      sel.insertAdjacentHTML("beforeend", districts.map((d) => `<option>${d}</option>`).join(""));
    });
  };

  /* ---------- Preloader ---------- */
  const preloader = (onDone) => {
    const el = $("[data-preloader]");
    const finish = () => {
      el?.classList.add("is-done");
      document.body.classList.remove("is-locked");
      setTimeout(onDone, 350);
      setTimeout(() => el?.remove(), 1200);
    };
    const minTime = App.utils.reducedMotion() ? 0 : 1700;
    const start = performance.now();
    const go = () => setTimeout(finish, Math.max(0, minTime - (performance.now() - start)));
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    setTimeout(finish, 4500); // ağ yavaşsa bile siteyi açık tut
  };

  /* ---------- Header: kaydırınca küçül, aşağı inerken gizlen ---------- */
  const header = () => {
    const h = $("[data-header]");
    const top = $("[data-to-top]");
    let last = 0;
    const update = () => {
      const y = window.scrollY;
      h.classList.toggle("is-scrolled", y > 30);
      h.classList.toggle("is-hidden", y > 500 && y > last && !document.body.classList.contains("menu-open"));
      top?.classList.toggle("is-visible", y > 900);
      last = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    top?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Aktif menü bağlantısı
    const links = $$(".nav a");
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) obs.observe(s); });
  };

  const mobileMenu = () => {
    const btn = $("[data-burger]");
    const toggle = (open) => {
      document.body.classList.toggle("menu-open", open);
      document.body.classList.toggle("is-locked", open);
      btn.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    };
    btn.addEventListener("click", () => toggle(!document.body.classList.contains("menu-open")));
    $$("[data-mobile-menu] a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  };

  /* ---------- Kayan seçim hapı olan sekmeler ---------- */
  const chips = (root, onChange) => {
    const pill = $(".chips__pill", root);
    const items = $$(".chip", root);
    const move = (chip) => {
      pill.style.width = `${chip.offsetWidth}px`;
      pill.style.transform = `translateX(${chip.offsetLeft}px)`;
    };
    items.forEach((c) => c.addEventListener("click", () => {
      items.forEach((x) => x.classList.toggle("is-active", x === c));
      move(c);
      onChange?.(c.dataset.value);
    }));
    const sync = () => move($(".chip.is-active", root) || items[0]);
    requestAnimationFrame(sync);
    window.addEventListener("resize", sync);
    document.fonts?.ready.then(sync);
    return { value: () => $(".chip.is-active", root)?.dataset.value, sync };
  };

  /* ---------- Toast ---------- */
  const toast = (msg, ic = "check") => {
    const wrap = $("[data-toasts]");
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${icon(ic)}<span>${msg}</span>`;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 400); }, 3200);
  };

  /* ---------- Modal ---------- */
  const modal = (() => {
    const el = $("[data-modal]");
    const body = $("[data-modal-body]");
    let lastFocus;
    const close = () => {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      lastFocus?.focus();
    };
    const open = (html, onMount) => {
      lastFocus = document.activeElement;
      body.innerHTML = html;
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      onMount?.(body);
      $(".modal__close", el).focus();
    };
    el.addEventListener("click", (e) => { if (e.target.closest("[data-modal-close]")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && el.classList.contains("is-open")) close(); });
    return { open, close };
  })();

  /** Sabit header'ı hesaba katarak bölüme kaydır */
  const scrollToId = (id) => {
    const t = document.getElementById(id);
    if (!t) return;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 20, behavior: "smooth" });
  };

  return { bindConfig, preloader, header, mobileMenu, chips, toast, modal, scrollToId };
})();
