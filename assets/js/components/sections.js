/** İçerik bölümleri: istatistik, bölgeler (yatay scroll), hizmetler, ekip, yorumlar. */
App.sections = (() => {
  const { $, esc, icon, clamp, reducedMotion } = App.utils;

  const stats = () => {
    $("[data-stats]").innerHTML = App.content.stats
      .map((s, i) => `<div class="stat" data-reveal style="--d:${i * 0.08}s"><b data-count="${s.value}" data-suffix="${s.suffix}">0</b><span>${esc(s.label)}</span></div>`)
      .join("");
  };

  /* ---------- Bölgeler: dikey scroll → yatay hareket ---------- */
  const regions = () => {
    const pin = $("[data-regions-pin]");
    const track = $("[data-regions]");
    const bar = $("[data-regions-progress]");

    track.innerHTML = App.content.regions
      .map((r, i) => `
        <article class="region media" data-region="${esc(r.name)}" data-cursor-label="Keşfet" data-reveal style="--d:${Math.min(i, 3) * 0.1}s">
          <img src="${App.img(r.img, 900)}" alt="${esc(r.name)}" loading="lazy">
          <div class="region__info">
            <div><div class="region__name">${esc(r.name)}</div><div class="region__note">${esc(r.note)}</div></div>
            <div class="region__count"><span><b>${r.count}</b>ilan</span></div>
          </div>
        </article>`)
      .join("");

    // Bölge kartına tıklayınca o bölgenin ilanlarını göster
    track.addEventListener("click", (e) => {
      const r = e.target.closest("[data-region]");
      if (!r) return;
      const sel = $("#s-district");
      sel.value = r.dataset.region;
      sel.dispatchEvent(new Event("change"));
      $("[data-search]").requestSubmit();
    });

    let distance = 0;
    const mq = window.matchMedia("(min-width: 1100px)");
    const setup = () => {
      const native = !mq.matches || reducedMotion();
      pin.classList.toggle("is-native", native);
      if (native) { pin.style.height = ""; track.style.transform = ""; return; }
      distance = Math.max(0, track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track).paddingLeft));
      pin.style.height = `${window.innerHeight + distance}px`;
    };
    setup();
    window.addEventListener("resize", setup);
    window.addEventListener("load", setup);

    let x = 0;
    App.motion.onFrame(() => {
      if (pin.classList.contains("is-native")) return;
      const r = pin.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - window.innerHeight || 1), 0, 1);
      x += (p * distance - x) * 0.14;
      track.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    });
  };

  const services = () => {
    $("[data-services]").innerHTML = App.content.services
      .map((s, i) => `
        <a href="#${i === 2 ? "degerleme" : "randevu"}" class="service" data-service="${i}" data-reveal style="--d:${i * 0.08}s">
          <span class="service__no">${s.no}</span>
          <h3 class="service__title">${esc(s.title)}</h3>
          <p class="service__text">${esc(s.text)}</p>
          <span class="service__arrow">${icon("arrow")}</span>
        </a>`)
      .join("");
    servicePreview();
  };

  /** Hizmet satırlarında imleci takip eden fotoğraf önizlemesi (yalnızca masaüstü) */
  const servicePreview = () => {
    const box = $("[data-service-preview]");
    if (!box || App.utils.isTouch()) return;
    const inner = box.firstElementChild;
    inner.innerHTML = App.content.services.map((s) => `<img src="${App.img(s.img, 700)}" alt="">`).join("");
    const imgs = [...inner.children];
    let x = 0, y = 0, cx = 0, cy = 0, active = false;

    const list = $("[data-services]");
    list.addEventListener("mousemove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!active) { cx = x; cy = y; }
      const row = e.target.closest("[data-service]");
      if (!row) return;
      active = true;
      box.classList.add("is-active");
      imgs.forEach((im, k) => im.classList.toggle("is-on", k === +row.dataset.service));
    });
    list.addEventListener("mouseleave", () => { active = false; box.classList.remove("is-active"); });
    window.addEventListener("scroll", () => { if (active) { active = false; box.classList.remove("is-active"); } }, { passive: true });

    App.motion.onFrame(() => {
      const dx = x - cx;
      cx += dx * 0.14; cy += (y - cy) * 0.14;
      // Hız kadar hafif eğim: önizleme imleci "sürükleniyor" gibi takip eder
      box.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${Math.max(-8, Math.min(8, dx * 0.05)).toFixed(2)}deg)`;
    });
  };

  const team = () => {
    $("[data-team]").innerHTML = App.content.team
      .map((m, i) => `
        <article class="member" data-reveal style="--d:${i * 0.1}s">
          <div class="member__media media"><img src="${App.img(m.img, 700)}" alt="${esc(m.name)}" loading="lazy"></div>
          <h3 class="member__name">${esc(m.name)}</h3>
          <p class="member__role">${esc(m.role)}</p>
        </article>`)
      .join("");
  };

  const testimonials = () => {
    const stage = $("[data-quote-stage]");
    const list = App.content.testimonials;
    stage.innerHTML = list
      .map((t, i) => `<figure class="quote__item${i === 0 ? " is-active" : ""}" style="margin:0"><blockquote class="quote__text" style="margin:0">${esc(t.text)}</blockquote><figcaption class="quote__who">${esc(t.name)}<span>${esc(t.meta)}</span></figcaption></figure>`)
      .join("");
    const items = stage.children;
    let cur = 0, timer;
    const go = (n) => {
      items[cur].classList.remove("is-active");
      cur = (n + list.length) % list.length;
      items[cur].classList.add("is-active");
      clearInterval(timer);
      timer = setInterval(() => go(cur + 1), 7000);
    };
    $("[data-quote-prev]").addEventListener("click", () => go(cur - 1));
    $("[data-quote-next]").addEventListener("click", () => go(cur + 1));
    timer = setInterval(() => go(cur + 1), 7000);
  };

  return { init() { stats(); regions(); services(); team(); testimonials(); } };
})();
