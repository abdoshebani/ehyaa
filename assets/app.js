// صفحة إحياء: تقرأ بيانات الإصدار من release.js (يكتبها سكربت التحديث).
(function () {
  "use strict";

  var R = window.EHYAA_RELEASE || {};
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // متصفحات داخل التطبيقات (فيسبوك، إنستغرام، ماسنجر...) قد تمنع تنزيل الملفات
  var isInApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Snapchat|TikTok|; wv\)/i.test(ua);
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- بيانات الإصدار ---------- */
  function fmtSize(bytes) {
    if (!bytes) return "";
    var mb = bytes / (1024 * 1024);
    return (mb >= 10 ? Math.round(mb) : mb.toFixed(1)) + " م.ب";
  }
  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso + "T12:00:00");
    try {
      return d.toLocaleDateString("ar-LY-u-nu-latn", { year: "numeric", month: "long", day: "numeric" });
    } catch (e) {
      return iso;
    }
  }
  var values = {
    version: R.version ? "الإصدار " + R.version : "",
    size: fmtSize(R.sizeBytes),
    sizeShort: R.version ? "أندرويد · " + fmtSize(R.sizeBytes) : "أندرويد",
    minAndroid: R.minAndroid || "7.0",
    sha256: R.sha256 || "—",
    date: fmtDate(R.date)
  };
  $$("[data-release]").forEach(function (el) {
    var v = values[el.getAttribute("data-release")];
    if (v) el.textContent = v;
  });

  /* ---------- زر التحميل ---------- */
  var fileName = "ehyaa-" + (R.version || "latest") + ".apk";
  $$(".js-download").forEach(function (a) {
    if (R.url) {
      a.href = R.url;
      a.setAttribute("download", fileName);
    }
    a.addEventListener("click", function (e) {
      if (!R.url) {
        e.preventDefault();
        toast("رابط التحميل غير متاح حالياً، حاول بعد قليل.");
        return;
      }
      if (isIOS) {
        e.preventDefault();
        toast("هذا الملف لأجهزة أندرويد فقط. نسخة آيفون قريباً.");
        return;
      }
      toast("بدأ التحميل… بعد اكتماله افتح الملف لتثبيته.");
      var install = document.getElementById("install");
      if (install) setTimeout(function () { install.scrollIntoView({ behavior: "smooth" }); }, 1400);
    });
  });
  if (isIOS) $(".notice--ios").hidden = false;
  if (isInApp && !isIOS) $(".notice--inapp").hidden = false;

  /* ---------- نسخ البصمة ---------- */
  var copyBtn = $(".js-copy-hash");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = R.sha256 || "";
      if (!text) return;
      var done = function () { toast("نُسخت البصمة"); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var t = document.createElement("textarea");
        t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(t);
      }
    });
  }

  /* ---------- القائمة على الهاتف ---------- */
  var topbar = $(".topbar");
  var menuBtn = $(".menu-btn");
  function setMenu(open) {
    topbar.classList.toggle("nav-open", open);
    // شريط التحميل السفلي يختفي ما دامت القائمة مفتوحة حتى لا يغطيها
    document.documentElement.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(!topbar.classList.contains("nav-open")); });
    $$(".topbar__nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) { if (!topbar.contains(e.target)) setMenu(false); });
  }

  /* ---------- شريط حالة iPhone فوق كل لقطة (لا يغطي شيئاً من التطبيق) ---------- */
  var statusbar =
    '<div class="statusbar" aria-hidden="true"><span class="statusbar__time">9:41</span><span class="island"></span>' +
    '<span class="statusbar__icons">' +
    '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>' +
    '<svg viewBox="0 0 16 12"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4 10.4 10.4 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.6.5 3.5 1.4l1.3-1.3A6.7 6.7 0 0 0 8 4 6.7 6.7 0 0 0 3.2 5.9l1.3 1.3c.9-.9 2.2-1.4 3.5-1.4Zm0 3.6c.4 0 .8.1 1.1.4L8 11.6 6.9 9.8c.3-.3.7-.4 1.1-.4Z"/></svg>' +
    '<span class="sb-battery"><i></i></span></span></div><span class="home-indicator" aria-hidden="true"></span>';
  $$(".phone__screen").forEach(function (s) { s.insertAdjacentHTML("beforeend", statusbar); });

  /* ---------- الآية على سطر واحد ----------
     يُقاس عرض السطر فعلياً ويُصغَّر الخط بقدر ما يلزم، فيعمل مع أي عرض شاشة
     ومع تكبير الخط من إعدادات الهاتف. إن صار الخط صغيراً جداً تعود لسطرين متوازنين. */
  var ayah = $(".ayah__text");
  var ayahLine = $(".ayah__line");
  function fitAyah() {
    if (!ayah || !ayahLine) return;
    ayah.style.fontSize = "";
    ayah.classList.remove("is-fit");
    var base = parseFloat(getComputedStyle(ayah).fontSize);
    ayah.classList.add("is-fit");
    // قياس ثم تصحيح متكرر: يتقارب حتى لو ضرب المتصفح أحجام الخط في معامل
    // تكبير النص من إعدادات أندرويد (العرض الفعلي يتناسب طردياً مع الحجم)
    var size = base;
    for (var i = 0; i < 5; i++) {
      var avail = ayah.clientWidth;
      var need = ayahLine.getBoundingClientRect().width;
      if (!avail || !need || need <= avail) break;
      size = Math.floor(size * (avail / need) * 0.97 * 10) / 10;
      ayah.style.fontSize = size + "px";
    }
    if (size < base * 0.6 || ayahLine.getBoundingClientRect().width > ayah.clientWidth) {
      // أصغر من أن يُقرأ براحة: سطران متوازنان بدل سطر واحد
      ayah.style.fontSize = "";
      ayah.classList.remove("is-fit");
    }
  }
  fitAyah();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAyah);
  var fitTimer;
  window.addEventListener("resize", function () {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitAyah, 120);
  });

  /* ---------- الظهور عند التمرير ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- الشريط الثابت: بعد المقدمة، ويختفي عند قسم التحميل وما بعده ---------- */
  var sticky = $(".sticky-cta");
  var hero = $(".hero");
  var download = document.getElementById("download");
  if (sticky && hero && download && "IntersectionObserver" in window) {
    var pastHero = false, nearDownload = false;
    var update = function () {
      var show = pastHero && !nearDownload;
      sticky.classList.toggle("show", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      var link = sticky.querySelector("a");
      if (link) link.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (en) {
      pastHero = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      update();
    }).observe(hero);
    new IntersectionObserver(function (en) {
      // من بداية قسم التحميل حتى نهاية الصفحة لا حاجة للشريط
      nearDownload = en[0].isIntersecting || en[0].boundingClientRect.top < 0;
      update();
    }).observe(download);
  }

  /* ---------- تمييز القسم الحالي في القائمة (الحاسوب) ---------- */
  var navLinks = $$(".topbar__nav a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = byId[en.target.id];
        if (a && en.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("is-active"); });
          a.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
    // أعلى الصفحة: لا قسم محدد
    var heroEl = $(".hero");
    if (heroEl) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) navLinks.forEach(function (l) { l.classList.remove("is-active"); });
      }, { rootMargin: "-45% 0px -50% 0px" }).observe(heroEl);
    }
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var toastEl = $(".toast");
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }
})();
