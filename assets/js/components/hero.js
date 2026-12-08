/** Hero: görsel slayt gösterisi, öne çıkan ilan kartı, sosyal kanıt, marquee. */
App.hero = (() => {
  const { $, esc, moneyShort } = App.utils;
  const DURATION = 6000;

  const slider = () => {
    const frame = $("[data-hero-slides]");
    const dots = $("[data-hero-dots]");
    const slides = App.content.heroSlides;

    frame.innerHTML = slides
      .map((id, i) => `<div class="hero__slide${i === 0 ? " is-active" : ""}"><img src="${App.img(id, 1600)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>`)
      .join("");
    dots.innerHTML = slides.map((_, i) => `<button aria-label="Görsel ${i + 1}"${i === 0 ? ' class="is-active"' : ""}><i></i></button>`).join("");

    const els = frame.children;
    const btns = dots.children;
    let cur = 0, timer;
    const go = (n) => {
      els[cur].classList.remove("is-active");
      btns[cur].classList.remove("is-active");
      cur = (n + slides.length) % slides.length;
      // Animasyonu yeniden başlatmak için reflow
      void els[cur].offsetWidth;
      els[cur].classList.add("is-active");
      btns[cur].classList.add("is-active");
      clearTimeout(timer);
      timer = setTimeout(() => go(cur + 1), DURATION);
    };
    [...btns].forEach((b, i) => b.addEventListener("click", () => go(i)));
    timer = setTimeout(() => go(1), DURATION);
  };

  const featureCard = () => {
    const l = App.listings.find((x) => x.featured);
    const el = $("[data-hero-feature]");
    el.innerHTML = `
      <div class="media"><img src="${App.img(l.cover, 300)}" alt=""></div>
      <div><small>Haftanın İlanı</small><b>${esc(l.title)}</b><span>${moneyShort(l.price)}</span></div>`;
    el.addEventListener("click", () => App.listingsUI.openDetail(l.id));
  };

  const avatars = () => {
    $("[data-avatars]").innerHTML = App.content.team
      .map((m) => `<img src="${App.img(m.img, 120)}" alt="">`)
      .join("");
  };

  const marquee = () => {
    const words = App.content.marquee;
    const one = words.map((w) => `<span class="marquee__item">${esc(w)} <svg viewBox="0 0 24 24"><use href="#i-star"/></svg></span>`).join("");
    $("[data-marquee]").innerHTML = one + one; // kesintisiz döngü için iki kopya
  };

  return { init() { slider(); featureCard(); avatars(); marquee(); } };
})();
