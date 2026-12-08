/**
 * Firma ayarları — siteyi başka bir emlakçıya uyarlamak için
 * yalnızca bu dosyayı ve data/ klasörünü değiştirmek yeterlidir.
 */
window.App = window.App || {};

App.config = {
  brand: {
    name: "Velora",
    suffix: "Gayrimenkul",
    tagline: "Yaşamın yeni adresi.",
    founded: 2009,
  },
  contact: {
    phone: "+90 212 555 01 20",
    phoneRaw: "+902125550120",
    whatsapp: "905325550120",
    email: "merhaba@velora.com.tr",
    address: "Levazım Mah. Koru Sok. No:2, Beşiktaş / İstanbul",
    hours: "Pzt – Cmt · 09:00 – 19:00",
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=29.005%2C41.065%2C29.035%2C41.085&layer=mapnik&marker=41.075%2C29.02",
  },
  social: {
    instagram: "#",
    linkedin: "#",
    youtube: "#",
  },
  booking: {
    daysAhead: 14,
    closedWeekdays: [0], // 0 = Pazar
    slots: ["09:30", "10:30", "11:30", "13:30", "14:30", "15:30", "16:30", "17:30"],
    storageKey: "velora.bookings",
  },
  mortgage: {
    defaultRate: 2.79, // aylık faiz %
    defaultTerm: 120,  // ay
    defaultDownPct: 30,
  },
};
