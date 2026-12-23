#!/bin/bash
# bash probe/phone.sh <system image>: installs the image without accepting any license, makes a phone, starts it, waits.
set -uo pipefail; IMG=$1; S=$(ls -d $ANDROID_HOME/cmdline-tools/*/bin/sdkmanager | tail -1); T=$(dirname "$S")
export ANDROID_AVD_HOME=$HOME/avds ANDROID_USER_HOME=$HOME/.android; mkdir -p $ANDROID_AVD_HOME $ANDROID_USER_HOME
echo "ANDROID_AVD_HOME=$ANDROID_AVD_HOME" >> $GITHUB_ENV; echo "$ANDROID_HOME/platform-tools" >> $GITHUB_PATH; export PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH
"$S" emulator platform-tools "$IMG" < /dev/null > install.txt 2>&1 || { echo "RESULT install failed"; grep -iE "licen|accept|error" install.txt | sort -u | head -8 | cut -c1-300 | sed 's/^/RESULT says /'; exit 1; }
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules > /dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; sleep 1
echo no | "$T/avdmanager" create avd -n phone -k "$IMG" -d "${DEVICE:-pixel_7}" > avd.txt 2>&1 || { tail -4 avd.txt | sed 's/^/RESULT avd /'; exit 1; }
sed -i 's/^disk.dataPartition.size=.*/disk.dataPartition.size=6G/; s/^hw.keyboard=.*/hw.keyboard=no/' $ANDROID_AVD_HOME/phone.avd/config.ini; grep -q '^hw.keyboard=' $ANDROID_AVD_HOME/phone.avd/config.ini || echo 'hw.keyboard=no' >> $ANDROID_AVD_HOME/phone.avd/config.ini
nohup emulator -avd phone -no-window -gpu swiftshader_indirect -no-boot-anim -no-snapshot -no-metrics -memory 4096 -cores 4 > emu.txt 2>&1 & E=$!
B=$(date +%s); while :; do [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break
  kill -0 $E 2>/dev/null || { echo "RESULT the emulator ended by itself"; tail -12 emu.txt | cut -c1-260 | sed 's/^/RESULT emu /'; exit 1; }
  [ $(($(date +%s) - B)) -gt 600 ] && { echo "RESULT not started after 10 minutes"; tail -12 emu.txt | cut -c1-260 | sed 's/^/RESULT emu /'; exit 1; }; sleep 4; done
adb root > /dev/null 2>&1 || true; sleep 4; adb wait-for-device; sleep 6; adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell svc power stayon true; adb shell input keyevent 82
echo "RESULT started in $(($(date +%s) - B)) s: Android $(adb shell getprop ro.build.version.release | tr -d '\r'), $(adb shell wm size | tr -d '\r'), $(adb shell wm density | tr -d '\r')"
