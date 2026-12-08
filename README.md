# Velora Gayrimenkul — Demo Site

Kurulum gerektirmez: `index.html` dosyasına çift tıklayın. (Görseller ve fontlar internetten yüklenir.)

## Sayfalar
- `index.html` — ana site
- `panel.html` — danışman paneli (siteden alınan randevular ve değerleme talepleri)

## Klasör yapısı
```
assets/
  css/
    tokens.css       renk, font, boşluk, hareket değişkenleri (tema buradan değişir)
    base.css         reset, tipografi, yardımcı sınıflar
    animations.css   keyframe'ler, scroll reveal
    components.css   buton, header, kart, form, modal, toast
    sections.css     ana sayfa bölümleri + duyarlı tasarım
    panel.css        danışman paneli
  js/
    config.js        firma adı, telefon, adres, randevu saatleri  ← müşteriye uyarlarken
    data/            ilanlar ve sayfa içerikleri                    ← bu iki yer değişir
    core/            utils, store (veri katmanı), motion (animasyon motoru)
    components/      hero, ilanlar, bölgeler, randevu, değerleme, kredi
    pages/panel.js   panel sayfası
    main.js          başlatıcı
```

## Başka bir emlakçıya uyarlama
1. `assets/js/config.js` → isim, iletişim, harita, randevu saatleri
2. `assets/js/data/listings.js` ve `content.js` → ilanlar, bölgeler, ekip, yorumlar
3. Renkler için `assets/css/tokens.css`

## Not
Demo'da veriler tarayıcıda (localStorage) tutulur. Canlıya alırken yalnızca
`core/store.js` bir API'ye bağlanır; bileşenler değişmez.
