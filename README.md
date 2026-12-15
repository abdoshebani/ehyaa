# صفحة تحميل إحياء

صفحة ثابتة (HTML وCSS وJavaScript، بلا أي إطار أو حزمة) يدخلها الناس من رمز QR لتحميل نسخة أندرويد.

## الملفات

| الملف | ما فيه |
|---|---|
| `index.html` | محتوى الصفحة: الواجهة والآية والمزايا وخطوات التثبيت والأسئلة |
| `assets/styles.css` | التصميم، بألوان التطبيق نفسها من `lib/core/theme/app_colors.dart` |
| `assets/app.js` | يملأ الإصدار والحجم والبصمة، ويتعامل مع آيفون ومتصفحات التطبيقات (فيسبوك وغيره) |
| `release.js` | بيانات الإصدار الحالي. **يكتبه السكربت، لا تعدّله يدوياً** |
| `update-apk.ps1` | يحدّث النسخة بأمر واحد |
| `downloads/ehyaa.apk` | ملف التطبيق عند الاستضافة الذاتية (مستثنى من git) |
| `assets/img/` | الشعار والأيقونات وصورة المشاركة، مأخوذة من `assets/images/logo.png` |
| `assets/img/app-feed.png` | لقطة شاشة النداءات داخل إطار الهاتف: مرسومة من ويدجتات التطبيق الحقيقية (اختبار ويدجت ببيانات توضيحية) بدقة 3× ومقاس iPhone (393×852) مع هامش شريط الحالة |

## الاستضافة

- الصفحة: GitHub Pages على `https://abdoshebani.github.io/ehyaa/` (مستودع `abdoshebani/ehyaa`، فرع `main`).
- ملف التطبيق: GitHub Releases. رابط التحميل ثابت ويشير دائماً لآخر نسخة:
  `https://github.com/abdoshebani/ehyaa/releases/latest/download/ehyaa.apk`

## نشر نسخة جديدة (الطريقة المعتادة)

بعد رفع الإصدار في `pubspec.yaml` والبناء، من مجلد `landing`:
```powershell
.\publish.ps1
```
يتحقق من التوقيع، ويرفع الملف كإصدار جديد على GitHub، ويحدّث الصفحة. يحتاج GitHub CLI مسجَّل الدخول (`gh auth status`).

## تحديث نسخة التطبيق (يدوياً، دون نشر)

1. ارفع رقم الإصدار في `pubspec.yaml` (مثلاً `1.0.1+2`)، ثم ابنِ:
   ```powershell
   flutter build apk --release
   ```
2. من مجلد `landing`:
   ```powershell
   .\update-apk.ps1
   ```
   السكربت:
   - يرفض أي نسخة موقّعة بمفتاح debug.
   - يقرأ الإصدار من `pubspec.yaml`.
   - يحسب الحجم وبصمة SHA-256.
   - ينسخ الملف إلى `downloads/ehyaa.apk`.
   - يكتب `release.js`.
3. انشر المجلد من جديد.

إذا كان الملف مستضافاً في مكان آخر، مثل GitHub Releases، مرّر الرابط:
```powershell
.\update-apk.ps1 -Url "https://github.com/OWNER/REPO/releases/latest/download/ehyaa.apk"
```

## تعديل النصوص والتصميم

- **النصوص:** في `index.html` مباشرة. الآية مكتوبة بالرسم العثماني كما هي في المصحف (المصدر: نص `quran-uthmani` لسورة المائدة، الآية 32). لا تعدّلها يدوياً.
- **الألوان:** في أول `assets/styles.css` (المتغيرات `--primary` وما بعده).
- **زر آيفون:** حين تجهز نسخة iOS، استبدل عنصر `store--ios` في `index.html` برابط App Store.

## المعاينة المحلية

أي خادم ملفات ثابتة يكفي. مع Node:
```powershell
npx --yes http-server . -p 8765
```
ملاحظة: يحتاج هذا تنزيل حزمة من npm. البديل بلا تنزيل: فتح `index.html` في المتصفح مباشرة. هكذا تظهر الصفحة كاملة، لكن زر التحميل يعمل فقط عبر خادم.
