/** Konut kredisi hesaplayıcı (anüite formülü). */
App.mortgage = (() => {
  const { $, $$, money, moneyShort } = App.utils;

  const monthlyPayment = (principal, ratePct, months) => {
    const r = ratePct / 100;
    if (r === 0) return principal / months;
    return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  };

  const init = () => {
    const box = $("[data-mortgage]");
    const inputs = Object.fromEntries($$("[data-m]", box).map((el) => [el.dataset.m, el]));
    const out = (k) => $(`[data-m-out="${k}"]`, box);
    const res = (k) => $(`[data-m-res="${k}"]`, box);
    const { defaultRate, defaultTerm, defaultDownPct } = App.config.mortgage;
    inputs.rate.value = defaultRate;
    inputs.term.value = defaultTerm;
    inputs.down.value = defaultDownPct;

    let shown = 0;
    const animateTo = (el, to) => {
      const from = shown, start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 500);
        shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
        el.textContent = money(shown);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const calc = () => {
      const price = +inputs.price.value, down = +inputs.down.value, term = +inputs.term.value, rate = +inputs.rate.value;
      Object.values(inputs).forEach((el) => el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`));
      out("price").textContent = moneyShort(price);
      out("down").textContent = `%${down}`;
      out("term").textContent = `${term} ay`;
      out("rate").textContent = `%${rate.toFixed(2).replace(".", ",")}`;

      const downAmt = (price * down) / 100;
      const loan = price - downAmt;
      const m = monthlyPayment(loan, rate, term);
      animateTo(res("monthly"), m);
      res("loan").textContent = money(loan);
      res("downAmt").textContent = money(downAmt);
      res("total").textContent = money(m * term);
    };

    Object.values(inputs).forEach((el) => el.addEventListener("input", calc));
    calc();
  };

  return { init, monthlyPayment };
})();
