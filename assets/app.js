// صفحة تحميل إحياء: تقرأ بيانات الإصدار من release.js (يكتبها سكربت التحديث).
(function () {
  "use strict";

  var R = window.EHYAA_RELEASE || {};
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // متصفحات داخل التطبيقات (فيسبوك، إنستغرام، ماسنجر...) قد تمنع تنزيل الملفات
  var isInApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Snapchat|TikTok|; wv\)/i.test(ua);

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
  document.querySelectorAll("[data-release]").forEach(function (el) {
    var v = values[el.getAttribute("data-release")];
    if (v) el.textContent = v;
  });

  // روابط التحميل
  var fileName = "ehyaa-" + (R.version || "latest") + ".apk";
  document.querySelectorAll(".js-download").forEach(function (a) {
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
      if (install && a.getAttribute("data-placement") !== "footer") {
        setTimeout(function () { install.scrollIntoView({ behavior: "smooth" }); }, 1400);
      }
    });
  });

  if (isIOS) document.querySelector(".notice--ios").hidden = false;
  if (isInApp && !isIOS) document.querySelector(".notice--inapp").hidden = false;

  // نسخ البصمة
  var copyBtn = document.querySelector(".js-copy-hash");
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

  // الشريط الثابت يظهر حين يختفي زر الواجهة عن الشاشة
  var sticky = document.querySelector(".sticky-cta");
  var heroCta = document.getElementById("download");
  if (sticky && heroCta && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var hidden = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      sticky.classList.toggle("show", hidden);
      document.body.classList.toggle("sticky-on", hidden);
      sticky.setAttribute("aria-hidden", hidden ? "false" : "true");
      var link = sticky.querySelector("a");
      if (link) link.tabIndex = hidden ? 0 : -1;
    }).observe(heroCta);
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var toastEl = document.querySelector(".toast");
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }
})();
