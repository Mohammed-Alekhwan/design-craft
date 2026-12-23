#!/bin/bash
# bash probe/app/build.sh: builds and installs the small web view app with the tools GitHub's computer already has.
set -euo pipefail; cd "$(dirname "$0")"; T=$(ls -d $ANDROID_HOME/build-tools/3[4-9]* | sort -V | tail -1); J=$(ls -d $ANDROID_HOME/platforms/android-3[5-9]*/android.jar | sort -V | tail -1); O=$(mktemp -d)
javac -nowarn -source 11 -target 11 -classpath "$J" -d $O/c lab/page/*.java 2>&1 | grep -v -i "warning\|note" || true
"$T/d8" --lib "$J" --min-api 30 --output $O $(find $O/c -name '*.class')
"$T/aapt2" compile --dir res -o $O/res.zip; "$T/aapt2" link $O/res.zip -o $O/a.apk -I "$J" --manifest AndroidManifest.xml --min-sdk-version 30 --target-sdk-version 35; (cd $O && zip -q a.apk classes.dex)
"$T/zipalign" -f 4 $O/a.apk $O/b.apk; keytool -genkeypair -keystore $O/k.jks -storepass android -keypass android -alias k -dname CN=lab -keyalg RSA -validity 30 2>/dev/null
"$T/apksigner" sign --ks $O/k.jks --ks-pass pass:android $O/b.apk; adb install -r $O/b.apk | tail -1 | sed 's/^/RESULT app: /'
