(function () {
  "use strict";
  var WA = "905352251028";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var waUrl = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };
  var tr = function (n) { return Math.round(n).toLocaleString("tr-TR"); };

  $("#year").textContent = new Date().getFullYear();

  /* WhatsApp bağlantıları */
  $$("[data-wa]").forEach(function (a) {
    a.href = waUrl(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener";
  });

  /* Menü */
  var nav = $("#nav"), burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var on = menu.classList.toggle("open");
    burger.classList.toggle("on", on); burger.setAttribute("aria-expanded", on);
  });
  $$("a", menu).forEach(function (a) {
    a.addEventListener("click", function () { menu.classList.remove("open"); burger.classList.remove("on"); burger.setAttribute("aria-expanded", "false"); });
  });

  /* Sayı sayma */
  function countUp(el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = null;
    (function st(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      el.textContent = tr(to * e) + suf;
      if (k < 1) requestAnimationFrame(st);
    })(performance.now());
  }

  /* Örnek rapor: grafik çizilir, sayılar sayar */
  var report = $(".report");
  setTimeout(function () {
    report.classList.add("in");
    $$("[data-count]", report).forEach(countUp);
  }, 450);

  /* Kaydırınca yumuşak beliriş */
  var rvs = $$(".rv");
  rvs.forEach(function (el) {
    var sibs = $$(":scope > .rv", el.parentNode), i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty("--d", Math.min(i, 5) * 80 + "ms");
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    rvs.forEach(function (el) { io.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add("in"); });

  /* Kaydırma: menü çizgisi, süreç çizgisi */
  var steps = $("#steps"), stepEls = $$("li", steps), ticking = false;
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 10);
    var r = steps.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.2)));
    steps.style.setProperty("--fill", p);
    var wide = innerWidth > 980;
    stepEls.forEach(function (li, i) {
      li.classList.toggle("lit", wide ? p >= i / 3 - 0.02 : li.getBoundingClientRect().top < innerHeight * 0.7);
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* Ciro hesabı */
  var ins = [1, 2, 3, 4, 5].map(function (n) { return $("#i" + n); });
  var cNow = $("#cNow"), cNew = $("#cNew"), cMult = $("#cMult"), calcWa = $("#calcWa");
  calcWa.target = "_blank"; calcWa.rel = "noopener";
  var shown = { a: 72000, b: 149299 };
  function tween(key, el, to) {
    var from = shown[key], t0 = null; cancelAnimationFrame(el._r);
    (function st(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 400), e = 1 - Math.pow(1 - k, 3); shown[key] = from + (to - from) * e; el.textContent = tr(shown[key]) + " TL"; if (k < 1) el._r = requestAnimationFrame(st); })(performance.now());
  }
  function calc() {
    var lead = +ins[0].value, conv = +ins[1].value, rep = +ins[2].value, bask = +ins[3].value, imp = +ins[4].value;
    $("#o1").textContent = tr(lead); $("#o2").textContent = "%" + conv; $("#o3").textContent = String(rep).replace(".", ","); $("#o4").textContent = tr(bask) + " TL"; $("#o5").textContent = "%" + imp; $("#cPct").textContent = "%" + imp;
    ins.forEach(function (r) { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); });
    var now = lead * conv / 100 * rep * bask, m = Math.pow(1 + imp / 100, 4);
    tween("a", cNow, now); tween("b", cNew, now * m);
    cMult.textContent = m.toFixed(2).replace(".", ",") + " kat";
    calcWa.href = waUrl("Merhaba, sitenizdeki hesapta rakamlarım: aylık " + lead + " müşteri adayı, %" + conv + " dönüşüm, müşteri başı " + String(rep).replace(".", ",") + " alım, ortalama sepet " + tr(bask) + " TL. Aylık ciro yaklaşık " + tr(now) + " TL. Ücretsiz ön görüşmede konuşmak istiyorum.");
  }
  ins.forEach(function (r) { r.addEventListener("input", calc); });
  calc();

  /* Çalışma şekli butonları formu doldurur */
  var sel = $("#hizmetSel");
  $$("[data-paket]").forEach(function (b) { b.addEventListener("click", function () { sel.value = b.dataset.paket; }); });

  /* Form WhatsApp'ta açılır */
  $("#form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    var msg = "Merhaba, web sitenizden yazıyorum.\nAd: " + f.ad.value + "\n" + (f.isletme.value ? "İşletme: " + f.isletme.value + "\n" : "") + "İletişim: " + f.iletisim.value + "\nKonu: " + sel.value + (f.mesaj.value ? "\nDurum: " + f.mesaj.value : "");
    window.open(waUrl(msg), "_blank", "noopener");
  });
})();
