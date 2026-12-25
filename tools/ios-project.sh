#!/bin/sh
# Makes the Xcode project (only possible on a Mac) and adds the privacy statement Apple asks for.
set -e
cd "$(dirname "$0")/../src-tauri"
tauri ios init --ci
cp icons/ios/* gen/apple/Assets.xcassets/AppIcon.appiconset/ 2>/dev/null || true
D=$(ls -d gen/apple/*_iOS | head -1); cp PrivacyInfo.xcprivacy "$D/"
cd gen/apple && xcodegen generate
