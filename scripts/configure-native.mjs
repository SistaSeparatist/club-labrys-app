import fs from 'fs';
import path from 'path';

// 1. Patch AndroidManifest.xml (Camera, Mic, Audio Routing, Media, Notifications, Deep Links)
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');

  const perms = [
    '<uses-permission android:name="android.permission.CAMERA" />',
    '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
    '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />',
    '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
    '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
    '<uses-feature android:name="android.hardware.camera" android:required="false" />',
    '<uses-feature android:name="android.hardware.microphone" android:required="false" />'
  ];
  for (const perm of perms) {
    if (!manifest.includes(perm)) {
      manifest = manifest.replace(
        '<uses-permission android:name="android.permission.INTERNET" />',
        '<uses-permission android:name="android.permission.INTERNET" />\n    ' + perm
      );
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

// 2. Patch Android MainActivity.java:
//    - OS-level FLAG_SECURE screenshot/recording block
//    - WebView WebChromeClient onPermissionRequest() override so Broadcast / Go On Cam
//      (getUserMedia camera + mic) works seamlessly on Android!
const mainActPath = path.resolve('android/app/src/main/java/com/clublabrys/app/MainActivity.java');
if (fs.existsSync(mainActPath)) {
  const java = `package com.clublabrys.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final int REQ_MEDIA_PERMS = 9021;
    private PermissionRequest pendingWebPermissionRequest = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Block screenshots and screen recording at OS level
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        );

        // Request notification permission on Android 13+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9022);
            }
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        // Grant WebRTC getUserMedia (Camera & Mic) for clublabrys.com Live Chat / Broadcast
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
            this.bridge.getWebView().setWebChromeClient(new BridgeWebChromeClient(this.bridge) {
                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    runOnUiThread(() -> {
                        List<String> needed = new ArrayList<>();
                        for (String res : request.getResources()) {
                            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) {
                                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                                    needed.add(Manifest.permission.CAMERA);
                                }
                            } else if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)) {
                                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                    needed.add(Manifest.permission.RECORD_AUDIO);
                                }
                            }
                        }
                        if (needed.isEmpty()) {
                            request.grant(request.getResources());
                        } else {
                            pendingWebPermissionRequest = request;
                            ActivityCompat.requestPermissions(
                                MainActivity.this,
                                needed.toArray(new String[0]),
                                REQ_MEDIA_PERMS
                            );
                        }
                    });
                }
            });
        }

    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_MEDIA_PERMS && pendingWebPermissionRequest != null) {
            PermissionRequest req = pendingWebPermissionRequest;
            pendingWebPermissionRequest = null;
            boolean anyGranted = false;
            for (int r : grantResults) {
                if (r == PackageManager.PERMISSION_GRANTED) {
                    anyGranted = true;
                    break;
                }
            }
            if (anyGranted) {
                req.grant(req.getResources());
            } else {
                req.deny();
            }
        }
    }
}
`;
  fs.writeFileSync(mainActPath, java, 'utf8');
  console.log('Patched MainActivity.java with FLAG_SECURE + WebRTC Camera/Mic grant');
}

// 3. Patch iOS Info.plist
const infoPlistPath = path.resolve('ios/App/App/Info.plist');
if (fs.existsSync(infoPlistPath)) {
  let plist = fs.readFileSync(infoPlistPath, 'utf8');
  const additions = `
\t<key>NSCameraUsageDescription</key>
\t<string>Club Labrys uses your camera so you can take profile photos, share photos in posts, and broadcast on cam in Live Chat.</string>
\t<key>NSPhotoLibraryUsageDescription</key>
\t<string>Club Labrys accesses your photo library so you can upload avatars, feed photos, and shop product images.</string>
\t<key>NSPhotoLibraryAddUsageDescription</key>
\t<string>Club Labrys saves images to your photo library only when you explicitly choose to save them.</string>
\t<key>NSMicrophoneUsageDescription</key>
\t<string>Club Labrys uses your microphone when you choose to broadcast or speak in Live Chat rooms.</string>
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

// 4. Write iOS Entitlements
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
