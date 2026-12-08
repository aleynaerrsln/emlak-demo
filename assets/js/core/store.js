/**
 * Kalıcı veri katmanı (demo: localStorage).
 * Gerçek kurulumda yalnızca bu dosya bir API istemcisiyle değiştirilir;
 * bileşenler aynı fonksiyonları kullanmaya devam eder.
 */
App.store = (() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* gizli mod vb. */ }
  };

  const FAV_KEY = "velora.favs";
  const LEAD_KEY = "velora.leads";
  const bookingKey = () => App.config.booking.storageKey;

  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  return {
    onChange: (fn) => listeners.add(fn),

    /* Favoriler */
    favs: () => read(FAV_KEY, []),
    isFav: (id) => read(FAV_KEY, []).includes(id),
    toggleFav(id) {
      const f = read(FAV_KEY, []);
      const next = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      write(FAV_KEY, next);
      emit();
      return next.includes(id);
    },

    /* Randevular */
    bookings: () => read(bookingKey(), []),
    isSlotTaken: (date, time) => read(bookingKey(), []).some((b) => b.date === date && b.time === time && b.status !== "iptal"),
    addBooking(b) {
      const all = read(bookingKey(), []);
      const code = "RV-" + Math.random().toString(36).slice(2, 7).toUpperCase();
      const rec = { ...b, code, status: "bekliyor", createdAt: new Date().toISOString() };
      write(bookingKey(), [...all, rec]);
      emit();
      return rec;
    },
    updateBooking(code, patch) {
      write(bookingKey(), read(bookingKey(), []).map((b) => (b.code === code ? { ...b, ...patch } : b)));
      emit();
    },

    /* Değerleme talepleri */
    leads: () => read(LEAD_KEY, []),
    addLead(l) {
      write(LEAD_KEY, [...read(LEAD_KEY, []), { ...l, createdAt: new Date().toISOString() }]);
      emit();
    },
  };
})();
