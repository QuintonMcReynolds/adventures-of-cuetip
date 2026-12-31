#!/bin/bash
# Installs the built APK, opens it, and saves a screenshot and log. Fails if the game crashed.
mkdir -p check
PKG=$(sed -n "s/^package: name='\([^']*\)'.*/\1/p" out/info.txt)
adb install out/*.apk || exit 1
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
sleep 30
adb exec-out screencap -p > check/start.png
adb logcat -d > check/log.txt
grep -iE "Ads|admob|Capacitor|chromium|AndroidRuntime" check/log.txt | tail -60
if grep -q "FATAL EXCEPTION" check/log.txt; then echo "Game crashed"; exit 1; fi
adb shell pidof "$PKG" || { echo "Game is not running"; exit 1; }
