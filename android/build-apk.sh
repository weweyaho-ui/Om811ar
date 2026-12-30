#!/usr/bin/env bash
set -euo pipefail

# بناء وتوقيع تطبيق الأبراج تيليكوم (APK) — إصدار محصّن وخالٍ من ملفات الإدارة
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
BUILD_DIR="$ANDROID_DIR/build"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="${SDK_DIR}/build-tools/35.0.0"
PLATFORM_JAR="${SDK_DIR}/platforms/android-35/android.jar"
OUT_APK="$ROOT_DIR/dist/Al-Abraj-Telecom-v1.1.0.apk"

# يُمرَّر مسار مفتاح التوقيع وكلمة المرور عبر متغيرات البيئة لعدم حفظ الأسرار داخل المستودع
KEYSTORE="${ALABRAJ_KEYSTORE:-}"
KEY_ALIAS="${ALABRAJ_KEY_ALIAS:-alabraj_release}"
KEY_PASS="${ALABRAJ_KEY_PASS:-}"

echo "==> Preparing build directories..."
rm -rf "$BUILD_DIR" "$ROOT_DIR/dist"
mkdir -p "$BUILD_DIR/compiled_res" "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$BUILD_DIR/assets/www" "$ROOT_DIR/dist"

echo "==> Copying customer web storefront, legal pages, and videos into APK..."
cp "$ROOT_DIR/index.html" "$ROOT_DIR/privacy.html" "$ROOT_DIR/manifest.json" "$ROOT_DIR/sw.js" "$BUILD_DIR/assets/www/"
cp -r "$ROOT_DIR/assets" "$BUILD_DIR/assets/www/"
mkdir -p "$BUILD_DIR/assets/www/css" "$BUILD_DIR/assets/www/js"
cp "$ROOT_DIR/css/style.css" "$BUILD_DIR/assets/www/css/"
cp "$ROOT_DIR/js/config.js" "$ROOT_DIR/js/products.js" "$ROOT_DIR/js/app.js" "$BUILD_DIR/assets/www/js/"

echo "==> Compiling Android resources with aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$ANDROID_DIR/res" -o "$BUILD_DIR/compiled_res/res.zip"

echo "==> Linking resources and manifest..."
"$BUILD_TOOLS/aapt2" link \
  -o "$BUILD_DIR/unsigned.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$ANDROID_DIR/AndroidManifest.xml" \
  --java "$BUILD_DIR/gen" \
  --auto-add-overlay \
  "$BUILD_DIR/compiled_res/res.zip"

echo "==> Compiling Java sources..."
javac -source 8 -target 8 \
  -bootclasspath "$PLATFORM_JAR" \
  -classpath "$PLATFORM_JAR" \
  -d "$BUILD_DIR/classes" \
  "$BUILD_DIR/gen/com/alabraj/telecom/R.java" \
  "$ANDROID_DIR/src/com/alabraj/telecom/MainActivity.java"

echo "==> Converting bytecode to DEX with d8..."
"$BUILD_TOOLS/d8" \
  --lib "$PLATFORM_JAR" \
  --min-api 24 \
  --output "$BUILD_DIR/dex" \
  $(find "$BUILD_DIR/classes" -name "*.class")

echo "==> Packaging classes.dex and assets into APK..."
cp "$BUILD_DIR/unsigned.apk" "$BUILD_DIR/working.apk"
(cd "$BUILD_DIR/dex" && zip -q -u "$BUILD_DIR/working.apk" classes.dex)
(cd "$BUILD_DIR" && zip -q -r -u "$BUILD_DIR/working.apk" assets)

echo "==> Aligning APK..."
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/working.apk" "$BUILD_DIR/aligned.apk"

if [ -z "$KEYSTORE" ] || [ ! -f "$KEYSTORE" ]; then
  echo "ERROR: Set ALABRAJ_KEYSTORE and ALABRAJ_KEY_PASS to your private signing keystore."
  echo "Fallback: generating temporary local debug keystore outside the repo..."
  KEYSTORE="$HOME/.android/alabraj-debug-fallback.keystore"
  KEY_ALIAS="alabraj_debug"
  KEY_PASS="android"
  if [ ! -f "$KEYSTORE" ]; then
    mkdir -p "$HOME/.android"
    keytool -genkeypair -v \
      -keystore "$KEYSTORE" \
      -storepass "$KEY_PASS" \
      -alias "$KEY_ALIAS" \
      -keypass "$KEY_PASS" \
      -keyalg RSA -keysize 2048 -validity 10000 \
      -dname "CN=Al-Abraj Telecom, O=Al-Abraj Telecom, L=Al-Qatn, ST=Hadramout, C=YE" >/dev/null 2>&1
  fi
fi

echo "==> Signing APK..."
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass "pass:$KEY_PASS" \
  --ks-key-alias "$KEY_ALIAS" \
  --key-pass "pass:$KEY_PASS" \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD_DIR/aligned.apk"

echo "==> Verifying APK signature..."
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs "$OUT_APK" | head -n 18
ls -lh "$OUT_APK"
echo "==> Done! APK created at: $OUT_APK"
