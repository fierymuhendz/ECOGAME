// Giriş / Kayıt sayfası. Şimdilik yalnızca ön yüz: sunucu (backend) bağlanınca
// submit işleyicileri gerçek API çağrılarıyla değiştirilecek.
(function () {
  "use strict";

  /* ---------- Piyasa bandı ---------- */
  var MALLAR = [
    { sym: "BUĞDAY", price: 412.5 },
    { sym: "DEMİR", price: 1286.0 },
    { sym: "PETROL", price: 2945.75 },
    { sym: "ALTIN", price: 3120.4 },
    { sym: "KERESTE", price: 688.2 },
    { sym: "PAMUK", price: 254.9 },
    { sym: "BAKIR", price: 1742.3 },
    { sym: "KAHVE", price: 931.6 }
  ];
  var fmt = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function bandOlustur() {
    var track = document.getElementById("ticker-track");
    if (!track) return;
    var html = "";
    MALLAR.forEach(function (m) {
      var chg = (Math.random() * 6 - 3);
      m.price = m.price * (1 + chg / 100);
      var cls = chg >= 0 ? "up" : "down";
      var ok = chg >= 0 ? "▲" : "▼";
      html += '<span class="ticker-item"><span class="sym">' + m.sym + '</span>' +
        '<span class="price">₺' + fmt.format(m.price) + '</span>' +
        '<span class="chg ' + cls + '">' + ok + " " + fmt.format(Math.abs(chg)) + "%</span></span>";
    });
    // Kesintisiz kayma için içerik iki kez yazılır.
    track.innerHTML = html + html;
  }

  /* ---------- Altın grafiği ---------- */
  var seri = [];
  (function () {
    var v = 3000;
    for (var i = 0; i < 48; i++) { v += (Math.random() - 0.42) * 22; seri.push(v); }
  })();

  function grafikCiz() {
    var c = document.getElementById("sparkline");
    if (!c) return;
    var dpr = window.devicePixelRatio || 1;
    var w = c.clientWidth, h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    var ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    var min = Math.min.apply(null, seri), max = Math.max.apply(null, seri);
    var pad = 6;
    function x(i) { return pad + (i / (seri.length - 1)) * (w - pad * 2); }
    function y(v) { return pad + (1 - (v - min) / (max - min || 1)) * (h - pad * 2); }

    // ızgara
    ctx.strokeStyle = "rgba(239,230,207,0.06)";
    ctx.lineWidth = 1;
    for (var g = 1; g < 4; g++) {
      var gy = Math.round((h / 4) * g) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    // alan
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(214,168,67,0.35)");
    grad.addColorStop(1, "rgba(214,168,67,0)");
    ctx.beginPath();
    ctx.moveTo(x(0), h);
    seri.forEach(function (v, i) { ctx.lineTo(x(i), y(v)); });
    ctx.lineTo(x(seri.length - 1), h);
    ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    // çizgi
    ctx.beginPath();
    seri.forEach(function (v, i) { i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)); });
    ctx.strokeStyle = "#d6a843"; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke();
    // son nokta
    var lx = x(seri.length - 1), ly = y(seri[seri.length - 1]);
    ctx.beginPath(); ctx.arc(lx - 1, ly, 4, 0, Math.PI * 2); ctx.fillStyle = "#efe6cf"; ctx.fill();

    var son = seri[seri.length - 1], ilk = seri[0];
    var fark = ((son - ilk) / ilk) * 100;
    var el = document.getElementById("chart-value");
    if (el) {
      el.innerHTML = "₺" + fmt.format(son) +
        '<small class="' + (fark >= 0 ? "up" : "down") + '" style="color:var(--' + (fark >= 0 ? "up" : "down") + ')">' +
        (fark >= 0 ? "▲ " : "▼ ") + fmt.format(Math.abs(fark)) + "%</small>";
    }
  }

  function grafikIlerle() {
    var v = seri[seri.length - 1] + (Math.random() - 0.45) * 22;
    seri.push(v); seri.shift();
    grafikCiz();
  }

  /* ---------- Sekmeler ---------- */
  var tabs = document.querySelectorAll(".tab");
  var panels = { giris: document.getElementById("panel-giris"), kayit: document.getElementById("panel-kayit") };

  function sekmeGoster(ad, odak) {
    if (!panels[ad]) ad = "giris";
    tabs.forEach(function (t) {
      var aktif = t.dataset.tab === ad;
      t.setAttribute("aria-selected", aktif ? "true" : "false");
      t.tabIndex = aktif ? 0 : -1;
    });
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== ad; });
    if (location.hash !== "#" + ad) history.replaceState(null, "", "#" + ad);
    if (odak) { var ilk = panels[ad].querySelector("input"); if (ilk) ilk.focus(); }
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { sekmeGoster(t.dataset.tab, true); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var diger = t.dataset.tab === "giris" ? "kayit" : "giris";
        sekmeGoster(diger, false);
        document.querySelector('.tab[data-tab="' + diger + '"]').focus();
      }
    });
  });
  document.querySelectorAll("[data-goto]").forEach(function (b) {
    b.addEventListener("click", function () { sekmeGoster(b.dataset.goto, true); });
  });
  window.addEventListener("hashchange", function () { sekmeGoster(location.hash.slice(1), false); });

  /* ---------- Şifre göster/gizle ---------- */
  document.querySelectorAll(".toggle-pw").forEach(function (b) {
    b.addEventListener("click", function () {
      var inp = document.getElementById(b.dataset.for);
      var gizli = inp.type === "password";
      inp.type = gizli ? "text" : "password";
      b.textContent = gizli ? "Gizle" : "Göster";
      b.setAttribute("aria-pressed", gizli ? "true" : "false");
    });
  });

  /* ---------- Şifre gücü ---------- */
  var RENK = ["#e57a62", "#e5a062", "#d6a843", "#6fcf8e"];
  var ETIKET = ["Zayıf", "Orta", "İyi", "Güçlü"];
  function guc(pw) {
    var p = 0;
    if (pw.length >= 8) p++;
    if (/[A-ZÇĞİÖŞÜ]/.test(pw) && /[a-zçğıöşü]/.test(pw)) p++;
    if (/\d/.test(pw)) p++;
    if (/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(pw) || pw.length >= 12) p++;
    return p;
  }
  var kayitPw = document.getElementById("kayit-sifre");
  kayitPw.addEventListener("input", function () {
    var p = kayitPw.value ? Math.max(1, guc(kayitPw.value)) : 0;
    document.querySelectorAll("#strength span").forEach(function (s, i) {
      s.style.background = i < p ? RENK[p - 1] : "";
    });
    document.getElementById("strength-text").textContent =
      p ? "Şifre gücü: " + ETIKET[p - 1] : "En az 8 karakter; harf ve rakam karışık olsun.";
  });

  /* ---------- Doğrulama ---------- */
  function hata(id, mesaj) {
    var inp = document.getElementById(id);
    var field = inp.closest(".field");
    field.classList.toggle("invalid", !!mesaj);
    field.querySelector(".err").textContent = mesaj || "";
    inp.setAttribute("aria-invalid", mesaj ? "true" : "false");
    return !mesaj;
  }
  var EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function bildir(panelId, mesaj, tur) {
    var t = document.getElementById(panelId);
    t.textContent = mesaj;
    t.className = "toast" + (tur === "error" ? " error" : "");
    t.hidden = false;
  }

  function bekle(btn, metin, ms) {
    var eski = btn.textContent;
    btn.disabled = true; btn.textContent = metin;
    return new Promise(function (r) {
      setTimeout(function () { btn.disabled = false; btn.textContent = eski; r(); }, ms);
    });
  }

  document.getElementById("form-giris").addEventListener("submit", function (e) {
    e.preventDefault();
    var k = document.getElementById("giris-kullanici").value.trim();
    var s = document.getElementById("giris-sifre").value;
    var ok = hata("giris-kullanici", k ? "" : "Kullanıcı adını veya e-postanı yaz.");
    ok = hata("giris-sifre", s ? "" : "Şifreni yaz.") && ok;
    if (!ok) return;
    bekle(e.submitter || this.querySelector(".btn"), "Giriş yapılıyor…", 900).then(function () {
      bildir("toast-giris", "Hoş geldin " + k + "! (Önizleme: sunucu henüz bağlı değil, gerçek giriş yapılmadı.)");
    });
  });

  document.getElementById("form-kayit").addEventListener("submit", function (e) {
    e.preventDefault();
    var ad = document.getElementById("kayit-kullanici").value.trim();
    var sirket = document.getElementById("kayit-sirket").value.trim();
    var ep = document.getElementById("kayit-eposta").value.trim();
    var s1 = document.getElementById("kayit-sifre").value;
    var s2 = document.getElementById("kayit-sifre2").value;
    var kosul = document.getElementById("kayit-kosul").checked;

    var ok = hata("kayit-kullanici",
      !ad ? "Bir kullanıcı adı seç." :
      !/^[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]{3,16}$/.test(ad) ? "3–16 karakter; harf, rakam ve alt çizgi kullanabilirsin." : "");
    ok = hata("kayit-sirket", sirket.length >= 2 ? "" : "Şirketine en az 2 harfli bir ad ver.") && ok;
    ok = hata("kayit-eposta", EPOSTA.test(ep) ? "" : "Geçerli bir e-posta adresi yaz (ör. ad@ornek.com).") && ok;
    ok = hata("kayit-sifre", s1.length >= 8 ? "" : "Şifre en az 8 karakter olmalı.") && ok;
    ok = hata("kayit-sifre2", s2 && s2 === s1 ? "" : "Şifreler aynı değil.") && ok;
    var kosulHata = document.getElementById("kosul-err");
    kosulHata.textContent = kosul ? "" : "Devam etmek için oyun kurallarını kabul et.";
    ok = kosul && ok;
    if (!ok) return;

    bekle(e.submitter || this.querySelector(".btn"), "Şirket kuruluyor…", 1100).then(function () {
      bildir("toast-kayit", sirket + " kuruldu! Kasanda ₺10.000 başlangıç sermayesi var. (Önizleme: sunucu henüz bağlı değil, hesap kaydedilmedi.)");
    });
  });

  document.getElementById("sifremi-unuttum").addEventListener("click", function () {
    bildir("toast-giris", "Şifre sıfırlama, sunucu bağlandığında e-posta ile çalışacak. Şimdilik önizleme.");
  });

  /* ---------- Başlat ---------- */
  bandOlustur();
  grafikCiz();
  sekmeGoster(location.hash.slice(1) || "giris", false);
  setInterval(grafikIlerle, 1600);
  window.addEventListener("resize", grafikCiz);
})();
