<#
  تحديث نسخة APK في صفحة التحميل بأمر واحد.

  ما يفعله:
    1. يتأكد أن الملف موقَّع بمفتاح الإصدار، ويرفض نسخة debug.
    2. يقرأ رقم الإصدار من pubspec.yaml.
    3. يحسب الحجم وبصمة SHA-256.
    4. ينسخ الملف إلى downloads\ehyaa.apk (إلا إن أعطيته رابطاً خارجياً بـ -Url).
    5. يكتب release.js الذي تقرأ منه الصفحة الإصدار والحجم والبصمة والرابط.

  الاستعمال (من مجلد landing):
    .\update-apk.ps1
    .\update-apk.ps1 -Apk "C:\path\to\app-release.apk"
    .\update-apk.ps1 -Url "https://github.com/OWNER/REPO/releases/latest/download/ehyaa.apk"
#>
param(
  [string]$Apk = (Join-Path $PSScriptRoot "..\build\app\outputs\flutter-apk\app-release.apk"),
  [string]$Url = "",
  [string]$MinAndroid = "7.0"
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$project = Split-Path $root -Parent

if (-not (Test-Path $Apk)) { throw "لم أجد ملف APK: $Apk`nابنِه أولاً: flutter build apk --release" }
$Apk = (Resolve-Path $Apk).Path

# 1) التوقيع: لا ننشر نسخة موقّعة بمفتاح debug أبداً
$sdk = $null
$localProps = Join-Path $project "android\local.properties"
if (Test-Path $localProps) {
  $line = Select-String -Path $localProps -Pattern '^sdk\.dir=(.+)$' | Select-Object -First 1
  if ($line) { $sdk = $line.Matches[0].Groups[1].Value -replace '\\\\', '\' -replace '\\:', ':' }
}
if (-not $sdk) { $sdk = $env:ANDROID_HOME }
$apksigner = $null
if ($sdk -and (Test-Path "$sdk\build-tools")) {
  $bt = Get-ChildItem "$sdk\build-tools" -Directory | Sort-Object Name | Select-Object -Last 1
  if ($bt) { $apksigner = Join-Path $bt.FullName "apksigner.bat" }
}
if ($apksigner -and (Test-Path $apksigner)) {
  $certs = & $apksigner verify --print-certs $Apk 2>&1 | Out-String
  if ($LASTEXITCODE -ne 0) { throw "فشل التحقق من توقيع الملف:`n$certs" }
  if ($certs -match "CN=Android Debug") {
    throw "الملف موقّع بمفتاح debug. ابنِه بعد وجود android\key.properties."
  }
  $dn = ([regex]::Match($certs, 'certificate DN: (.+)')).Groups[1].Value.Trim()
  Write-Host "التوقيع: $dn"
} else {
  Write-Warning "لم أجد apksigner، فلم أتحقق من التوقيع."
}

# 2) الإصدار من pubspec.yaml
$version = "1.0.0"; $build = 1
$pub = Select-String -Path (Join-Path $project "pubspec.yaml") -Pattern '^version:\s*([0-9.]+)\+?([0-9]*)' | Select-Object -First 1
if ($pub) {
  $version = $pub.Matches[0].Groups[1].Value
  if ($pub.Matches[0].Groups[2].Value) { $build = [int]$pub.Matches[0].Groups[2].Value }
}

# 3) الحجم والبصمة
$size = (Get-Item $Apk).Length
$sha = (Get-FileHash -Algorithm SHA256 $Apk).Hash.ToLower()

# 4) نسخة محلية دائماً (publish.ps1 يرفعها من هنا)، والرابط محلي إن لم يُعطَ غيره
$dlDir = Join-Path $root "downloads"
New-Item -ItemType Directory -Force $dlDir | Out-Null
Copy-Item $Apk (Join-Path $dlDir "ehyaa.apk") -Force
if (-not $Url) {
  # معامل الإصدار يمنع المتصفحات والشبكات من تقديم نسخة قديمة محفوظة
  $Url = "downloads/ehyaa.apk?v=$version-$build-$($sha.Substring(0, 8))"
}

# 5) كتابة release.js
$date = Get-Date -Format "yyyy-MM-dd"
$js = @"
// يُكتب تلقائياً بواسطة update-apk.ps1، لا تعدّله يدوياً.
window.EHYAA_RELEASE = {
  version: "$version",
  build: $build,
  date: "$date",
  sizeBytes: $size,
  sha256: "$sha",
  minAndroid: "$MinAndroid",
  url: "$Url"
};
"@
[IO.File]::WriteAllText((Join-Path $root "release.js"), $js + "`n", (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "تم تحديث صفحة التحميل:" -ForegroundColor Green
Write-Host ("  الإصدار : {0} (بناء {1})" -f $version, $build)
Write-Host ("  الحجم   : {0:N1} م.ب" -f ($size / 1MB))
Write-Host ("  البصمة  : {0}" -f $sha)
Write-Host ("  الرابط  : {0}" -f $Url)
