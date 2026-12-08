/** Başlatıcı: modülleri doğru sırayla ayağa kaldırır. */
(() => {
  const safe = (name, fn) => {
    try { fn(); } catch (err) { console.error(`[${name}]`, err); }
  };

  safe("config", App.ui.bindConfig);
  safe("hero", App.hero.init);
  safe("listings", App.listingsUI.init);
  safe("sections", App.sections.init);
  safe("booking", App.booking.init);
  safe("valuation", App.valuation.init);
  safe("mortgage", App.mortgage.init);
  safe("select", () => App.select.enhanceAll());
  safe("header", App.ui.header);
  safe("menu", App.ui.mobileMenu);
  safe("motion", App.motion.init);

  // Açılış perdesi kalkınca ilk reveal'lar başlasın
  App.ui.preloader(() => App.motion.reveal());

  // Menü bağlantılarında sabit header payıyla yumuşak kaydırma
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else App.ui.scrollToId(id);
  });
})();
