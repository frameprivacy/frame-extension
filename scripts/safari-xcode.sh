#!/bin/sh
# Wraps the Safari build in an Xcode project (macOS and iOS app + extension).
# macOS only: needs Xcode 14.3 or later and its command line tools.
# Output: safari-xcode/Frame/ (ignored by git). See docs/safari.md for the rest.
set -eu

APP_NAME="Frame"
APP_BUNDLE_ID="com.frameprivacy.safari"
EXT_BUNDLE_ID="com.frameprivacy.safari.extension"
PROJECT_DIR="safari-xcode"
BUILD_DIR=".output/safari-mv3"
IOS_TARGET="16.4"

if [ "$(uname -s)" != "Darwin" ]; then
  echo "safari:xcode runs on macOS only. Run 'npm run build:safari' here and finish on a Mac (docs/safari.md)." >&2
  exit 1
fi
if ! command -v xcrun >/dev/null 2>&1; then
  echo "xcrun not found. Install Xcode, then run: xcode-select --install" >&2
  exit 1
fi
if ! xcode-select -p >/dev/null 2>&1; then
  echo "Xcode command line tools are not selected. Run: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer" >&2
  exit 1
fi
if ! command -v xcodebuild >/dev/null 2>&1; then
  echo "xcodebuild not found. Install Xcode from the Mac App Store, then open it once to accept the license." >&2
  exit 1
fi

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  npm run build:safari
fi
if [ ! -f "$BUILD_DIR/manifest.json" ]; then
  echo "No Safari build at $BUILD_DIR. Run 'npm run build:safari' first." >&2
  exit 1
fi

# Confirm this is the Safari bundle, not a Chrome or Firefox output copied by mistake.
if ! grep -q '"strict_min_version"' "$BUILD_DIR/manifest.json"; then
  echo "$BUILD_DIR/manifest.json is missing browser_specific_settings.safari.strict_min_version." >&2
  exit 1
fi
if grep -q '"privacy"' "$BUILD_DIR/manifest.json" || grep -q '"identity"' "$BUILD_DIR/manifest.json" || grep -q '"browsingData"' "$BUILD_DIR/manifest.json"; then
  echo "$BUILD_DIR/manifest.json asks for a permission Safari does not have. Rebuild with npm run build:safari." >&2
  exit 1
fi

# Xcode 15+ ships safari-web-extension-packager; older Xcode calls it safari-web-extension-converter.
if xcrun --find safari-web-extension-packager >/dev/null 2>&1; then
  TOOL="safari-web-extension-packager"
elif xcrun --find safari-web-extension-converter >/dev/null 2>&1; then
  TOOL="safari-web-extension-converter"
else
  echo "Neither safari-web-extension-packager nor safari-web-extension-converter is available. Update Xcode." >&2
  exit 1
fi

# The project references $BUILD_DIR rather than copying it, so after the first run
# 'npm run build:safari' plus a rebuild in Xcode picks up changes, and your signing
# settings survive. FORCE=1 regenerates the project from scratch (signing is lost).
if [ -d "$PROJECT_DIR/$APP_NAME" ] && [ "${FORCE:-0}" != "1" ]; then
  echo "$PROJECT_DIR/$APP_NAME already exists. Rebuild in Xcode, or run with FORCE=1 to regenerate it." >&2
  exit 0
fi

if [ "${FORCE:-0}" = "1" ] && [ -d "$PROJECT_DIR" ]; then
  rm -rf "$PROJECT_DIR"
fi

echo "Packaging $BUILD_DIR with $TOOL into $PROJECT_DIR/ ..."
# --copy-resources is omitted on purpose: the project should keep pointing at the
# build folder so later `npm run build:safari` runs are picked up in Xcode.
set -- "$BUILD_DIR" \
  --project-location "$PROJECT_DIR" \
  --app-name "$APP_NAME" \
  --bundle-identifier "$APP_BUNDLE_ID" \
  --swift \
  --no-open \
  --no-prompt \
  --force

# Newer packagers accept an iOS deployment target. Older converters ignore unknown flags poorly,
# so only pass it when the tool lists it.
if xcrun "$TOOL" --help 2>&1 | grep -q -- '--ios-deployment-target'; then
  set -- "$@" --ios-deployment-target "$IOS_TARGET"
fi

xcrun "$TOOL" "$@"

PROJECT="$PROJECT_DIR/$APP_NAME/$APP_NAME.xcodeproj"
if [ ! -d "$PROJECT" ]; then
  echo "The packager finished but $PROJECT is missing." >&2
  exit 1
fi

echo
echo "Done. Next (docs/safari.md):"
echo "  1. open \"$PROJECT\""
echo "  2. Set your Team on all four targets (macOS and iOS app + extension)."
echo "  3. Set both extension targets' bundle id to $EXT_BUNDLE_ID."
echo "  4. Set iOS deployment target to $IOS_TARGET or later if the packager left it lower."
echo "  5. Build, run, and turn Frame on in Safari's Extensions settings."
