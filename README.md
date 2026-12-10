# Club Labrys Mobile App (Android & iOS)

Official Capacitor mobile app for **Club Labrys** (`https://clublabrys.com`), built and maintained by the **International Womyn's Resource Initiative** (`https://iwrinet.org`).

## Included Native Features
- Full-screen native app shell with Club Labrys App Icon & Splash Screen
- 5-tab Native Bottom Navigation Bar (`Feed`, `Live`, `Shop`, `Account`, `Help`) with haptics
- Push Notifications (Android FCM & iOS APNs) synced to `club-labrys-app-bridge`
- Native Camera & Photo Picker permissions
- Deep Links (`https://clublabrys.com` Android App Links + iOS Universal Links)
- Native Screen-Capture Protection (`FLAG_SECURE` on Android + Privacy Screen veil on iOS)
- Native Share Sheet & Branded Offline Reconnect Screen
- Apple App Store Compliance: Self-service Account Deletion on `/account/`, one-tap Block/Report API, and `ITSAppUsesNonExemptEncryption = false`

## Step 1: Install the WordPress Companion Plugin
1. In WordPress Admin (`clublabrys.com/wp-admin`), go to **Plugins -> Add New -> Upload Plugin**.
2. Upload `club-labrys-app-bridge.zip` and click **Activate**.
3. Open **Club App** in the WP Admin sidebar to confirm your 5 tab URLs.

## Step 2: Build Your First Android Test App on GitHub (Free, Chromebook-Friendly)
1. Create a new **Private** GitHub repository named `club-labrys-app`.
2. Open it in **GitHub Codespaces** (just like before), drag `club-labrys-mobile-app.zip` into the sidebar, and run:
   ```bash
   unzip -o club-labrys-mobile-app.zip && rm -f club-labrys-mobile-app.zip && git add . && git commit -m "Initial Club Labrys mobile app" && git push
   ```
3. Click the **Actions** tab in your `club-labrys-app` repo, open **Build Club Labrys Android App**, and download **`club-labrys-android-test-apk`** when the green checkmark appears!

## Step 3: Publishing to Apple App Store & Google Play
- **Google Play Console ($25 one-time):** Generate an Android upload keystore, add the 4 `ANDROID_KEYSTORE_*` secrets in GitHub Repo Settings -> Secrets -> Actions, re-run **Build Club Labrys Android App**, and upload the `.aab` file to Google Play.
- **Apple App Store ($99/year):**
  1. Enroll at `developer.apple.com` and create App ID `com.clublabrys.app` (enable **Associated Domains** and **Push Notifications**).
  2. Enter your **Apple Team ID** in WP Admin -> **Club App** so `/.well-known/apple-app-site-association` is live.
  3. In App Store Connect, set Age Rating to **17+**, provide a test member login for Apple's reviewer, and link your Privacy Policy (`https://clublabrys.com/privacy-policy/`).
