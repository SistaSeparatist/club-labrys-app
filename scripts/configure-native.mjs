import fs from 'fs';
import path from 'path';

// 1. Patch AndroidManifest.xml (Camera, Media, Notifications, Deep Links)
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');

  const perms = [
    '<uses-permission android:name="android.permission.CAMERA" />',
    '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
    '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
    '<uses-permission android:name="android.permission.RECORD_AUDIO" />'
  ];
  for (const perm of perms) {
    if (!manifest.includes(perm)) {
      manifest = manifest.replace('<uses-permission android:name="android.permission.INTERNET" />',
        '<uses-permission android:name="android.permission.INTERNET" />\n    ' + perm);
    }
  }

  const deepLinkIntent = `
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="clublabrys.com" />
            </intent-filter>`;

  if (!manifest.includes('android:host="clublabrys.com"')) {
    manifest = manifest.replace('</activity>', deepLinkIntent + '\n        </activity>');
  }

  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('Patched AndroidManifest.xml');
}

// 2. Patch Android MainActivity.java for OS-level FLAG_SECURE screenshot/recording block
const mainActPath = path.resolve('android/app/src/main/java/com/clublabrys/app/MainActivity.java');
if (fs.existsSync(mainActPath)) {
  let java = fs.readFileSync(mainActPath, 'utf8');
  if (!java.includes('FLAG_SECURE')) {
    java = `package com.clublabrys.app;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        );
    }
}
`;
    fs.writeFileSync(mainActPath, java, 'utf8');
    console.log('Patched MainActivity.java with FLAG_SECURE');
  }
}

// 3. Patch iOS Info.plist (Apple privacy usage strings + App Bound Domains + Export Compliance)
const infoPlistPath = path.resolve('ios/App/App/Info.plist');
if (fs.existsSync(infoPlistPath)) {
  let plist = fs.readFileSync(infoPlistPath, 'utf8');
  const additions = `
\t<key>NSCameraUsageDescription</key>
\t<string>Club Labrys uses your camera so you can take profile photos, share photos in posts, and join live video chat.</string>
\t<key>NSPhotoLibraryUsageDescription</key>
\t<string>Club Labrys accesses your photo library so you can upload avatars, feed photos, and shop product images.</string>
\t<key>NSPhotoLibraryAddUsageDescription</key>
\t<string>Club Labrys saves images to your photo library only when you explicitly choose to save them.</string>
\t<key>NSMicrophoneUsageDescription</key>
\t<string>Club Labrys uses your microphone when you choose to speak in Live Chat rooms.</string>
\t<key>ITSAppUsesNonExemptEncryption</key>
\t<false/>
\t<key>WKAppBoundDomains</key>
\t<array>
\t\t<string>clublabrys.com</string>
\t</array>
\t<key>UIBackgroundModes</key>
\t<array>
\t\t<string>remote-notification</string>
\t</array>`;

  if (!plist.includes('NSCameraUsageDescription')) {
    plist = plist.replace('</dict>\n</plist>', additions + '\n</dict>\n</plist>');
    fs.writeFileSync(infoPlistPath, plist, 'utf8');
    console.log('Patched iOS Info.plist');
  }
}

// 4. Write iOS Entitlements for Universal Links + Push Notifications
const entDir = path.resolve('ios/App/App');
if (fs.existsSync(entDir)) {
  const entPath = path.join(entDir, 'App.entitlements');
  if (!fs.existsSync(entPath)) {
    const ent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>aps-environment</key>
\t<string>production</string>
\t<key>com.apple.developer.associated-domains</key>
\t<array>
\t\t<string>applinks:clublabrys.com</string>
\t</array>
</dict>
</plist>
`;
    fs.writeFileSync(entPath, ent, 'utf8');
    console.log('Created iOS App.entitlements');
  }
}
