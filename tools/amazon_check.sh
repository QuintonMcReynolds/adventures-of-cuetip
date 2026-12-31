#!/bin/bash
# Installs the built APK, opens it, and saves screenshots and a log.
# Fails if the game crashed, or never got far enough to ask AdMob for an ad.
mkdir -p check
PKG=$(sed -n "s/^package: name='\([^']*\)'.*/\1/p" out/info.txt)
adb install out/*.apk || exit 1
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
sleep 45
adb exec-out screencap -p > check/start.png
adb logcat -d > check/log.txt
if grep -q "FATAL EXCEPTION" check/log.txt; then echo "Game crashed"; exit 1; fi
adb shell pidof "$PKG" || { echo "Game is not running"; exit 1; }
grep -q "sent from a test device" check/log.txt || { echo "Game never asked for an ad"; exit 1; }
echo "Game started and asked for ads"
