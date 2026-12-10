import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.clublabrys.app',
  appName: 'Club Labrys',
  webDir: 'www',
  server: {
    url: 'https://clublabrys.com',
    cleartext: false,
    allowNavigation: ['clublabrys.com', '*.clublabrys.com']
  },
  appendUserAgent: 'ClubLabrysApp/1.0',
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: false,
    limitsNavigationsToAppBoundDomains: true
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1800,
      launchAutoHide: true,
      backgroundColor: '#07030A',
      showSpinner: false
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#07030A'
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    PrivacyScreen: {
      enable: true,
      imageName: 'Splash',
      contentMode: 'scaleAspectFit',
      preventScreenshots: true
    }
  }
};

export default config;
