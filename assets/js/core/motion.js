/**
 * Hareket motoru: scroll reveal, satır bölme, parallax, sayaç, özel imleç.
 * Tek bir requestAnimationFrame döngüsü tüm scroll tabanlı efektleri besler.
 */
App.motion = (() => {
  const { $$, lerp, reducedMotion, isTouch } = App.utils;
  const frameFns = new Set();

  /* ---------- Tek rAF döngüsü ---------- */
  const loop = () => {
    frameFns.forEach((fn) => fn());
    requestAnimationFrame(loop);
  };
  const onFrame = (fn) => frameFns.add(fn);

  /* ---------- Başlıkları satırlara böl ---------- */
  const splitLines = (root = document) => {
    $$("[data-split]:not([data-split-done])", root).forEach((el) => {
      const lines = el.innerHTML.split(/<br\s*\/?>/i);
      el.innerHTML = lines
        .map((html, i) => `<span class="split-line"><span style="--i:${i}">${html.trim()}</span></span>`)
        .join("");
      el.setAttribute("data-split-done", "");
    });
  };

  /* ---------- Görünür olunca göster ---------- */
  let io;
  const proxies = new Map();
  const reveal = (root = document) => {
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      $$("[data-reveal],[data-split]", root).forEach((el) => el.classList.add("is-in"));
      return;
    }
    io = io || new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (proxies.get(e.target) || [e.target]).forEach((el) => el.classList.add("is-in"));
        proxies.delete(e.target);
        io.unobserve(e.target);
      }),
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    $$("[data-reveal]:not(.is-in),[data-split]:not(.is-in)", root).forEach((el) => {
      // clip-path ile tamamen kırpılmış öğe "görünmez" sayılır; onun yerine ebeveyni izlenir
      if (el.dataset.reveal === "clip") {
        const p = el.parentElement;
        proxies.set(p, [...(proxies.get(p) || []), el]);
        io.observe(p);
      } else io.observe(el);
    });
  };

  /* ---------- Parallax ---------- */
  const parallax = () => {
    if (reducedMotion()) return;
    const items = $$("[data-parallax]").map((el) => ({ el, f: parseFloat(el.dataset.parallax) || 0.1, y: 0 }));
    onFrame(() => {
      const vh = window.innerHeight;
      items.forEach((it) => {
        const r = it.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const target = (r.top + r.height / 2 - vh / 2) * it.f;
        it.y = lerp(it.y, target, 0.12);
        it.el.style.translate = `0 ${it.y.toFixed(2)}px`;
      });
    });
  };

  /* ---------- Sayaç ---------- */
  const countUp = (el, to, suffix = "", dur = 1800) => {
    if (reducedMotion()) { el.textContent = to.toLocaleString("tr-TR") + suffix; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * eased).toLocaleString("tr-TR") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = () => {
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      countUp(el, +el.dataset.count, el.dataset.suffix || "");
      obs.unobserve(el);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => obs.observe(el));
  };

  /* ---------- Özel imleç ---------- */
  const cursor = () => {
    const el = document.querySelector("[data-cursor]");
    if (!el || isTouch()) return;
    const label = el.firstElementChild;
    let x = -200, y = -200, cx = x, cy = y;
    window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    onFrame(() => {
      cx = lerp(cx, x, 0.2); cy = lerp(cy, y, 0.2);
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    });
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-cursor-label]");
      if (t && !e.target.closest("button, .fav")) {
        label.textContent = t.dataset.cursorLabel;
        el.classList.add("is-active");
      } else {
        el.classList.remove("is-active");
      }
    });
  };

  const init = () => {
    splitLines();
    parallax();
    counters();
    cursor();
    requestAnimationFrame(loop);
  };

  return { init, reveal, splitLines, onFrame, countUp };
})();
