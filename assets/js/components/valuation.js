/** Ücretsiz değerleme: 3 adımlı mini form → store'a talep olarak kaydedilir. */
App.valuation = (() => {
  const { $, $$, validPhone } = App.utils;

  const init = () => {
    const form = $("[data-valuation]");
    const steps = $$("[data-vstep]", form);
    const bars = $$(".steps-indicator i", form);
    let cur = 0;

    const go = (n) => {
      cur = n;
      steps.forEach((s, i) => s.classList.toggle("is-active", i === n));
      bars.forEach((b, i) => b.classList.toggle("is-on", i <= n));
    };

    form.addEventListener("click", (e) => {
      if (e.target.closest("[data-vnext]")) {
        if (cur === 1 && !(+form.varea.value >= 20)) {
          form.varea.classList.add("is-invalid");
          App.ui.toast("Lütfen metrekare bilgisini girin", "area");
          return;
        }
        form.varea.classList.remove("is-invalid");
        go(cur + 1);
      }
      if (e.target.closest("[data-vprev]")) go(cur - 1);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const okName = form.vname.value.trim().length >= 3;
      const okPhone = validPhone(form.vphone.value);
      form.vname.classList.toggle("is-invalid", !okName);
      form.vphone.classList.toggle("is-invalid", !okPhone);
      if (!okName || !okPhone) return App.ui.toast("Lütfen ad ve telefon bilgisini kontrol edin", "close");

      App.store.addLead(Object.fromEntries(new FormData(form)));
      App.ui.toast("Talebiniz alındı — raporunuz 48 saat içinde hazır", "check");
      form.reset();
      go(0);
    });
  };

  return { init };
})();
