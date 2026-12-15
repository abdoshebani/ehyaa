<#
  نشر نسخة جديدة من التطبيق على صفحة التحميل بأمر واحد.

  قبل التشغيل:
    - ابنِ النسخة:  flutter build apk --release  (بعد رفع الإصدار في pubspec.yaml)
    - GitHub CLI مثبت ومسجَّل الدخول:  gh auth status

  ما يفعله:
    1. update-apk.ps1: يتحقق من التوقيع، ويحسب الحجم والبصمة، ويكتب release.js.
    2. ينشئ إصداراً على GitHub Releases باسم v<الإصدار>-<البناء> ويرفع ehyaa.apk.
    3. يحفظ release.js في git ويرفعه، فتتحدث الصفحة خلال دقيقة أو اثنتين.

  رابط التحميل ثابت دائماً (releases/latest/download/ehyaa.apk)،
  فرمز QR المطبوع يبقى صالحاً مع كل نسخة جديدة.
#>
param(
  [string]$Apk = (Join-Path $PSScriptRoot "..\build\app\outputs\flutter-apk\app-release.apk"),
  [string]$Repo = "abdoshebani/ehyaa",
  [string]$Notes = ""
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$url = "https://github.com/$Repo/releases/latest/download/ehyaa.apk"
& (Join-Path $PSScriptRoot "update-apk.ps1") -Apk $Apk -Url $url

$rel = Get-Content (Join-Path $PSScriptRoot "release.js") -Raw -Encoding UTF8
$version = ([regex]::Match($rel, 'version: "([^"]+)"')).Groups[1].Value
$build = ([regex]::Match($rel, 'build: (\d+)')).Groups[1].Value
$tag = "v$version-$build"
if (-not $Notes) { $Notes = "إحياء $version (بناء $build)" }

gh release view $tag --repo $Repo *> $null
if ($LASTEXITCODE -eq 0) { throw "الإصدار $tag موجود مسبقاً. ارفع رقم البناء في pubspec.yaml ثم ابنِ من جديد." }

gh release create $tag (Join-Path $PSScriptRoot "downloads\ehyaa.apk") --repo $Repo --title "إحياء $version" --notes $Notes --latest
if ($LASTEXITCODE -ne 0) { throw "فشل إنشاء الإصدار على GitHub." }

git add release.js
git commit -m "release: $tag"
# الرفع بحساب GitHub CLI (يتجنب نافذة اختيار الحساب في Git Credential Manager)
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push
Write-Host "تم النشر: https://$($Repo.Split('/')[0]).github.io/$($Repo.Split('/')[1])/" -ForegroundColor Green
