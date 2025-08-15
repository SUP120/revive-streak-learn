import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.18b542adc01f45f7aa22e3aeccc8864f',
  appName: 'revive-streak-learn',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    url: 'https://18b542ad-c01f-45f7-aa22-e3aeccc8864f.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    }
  }
};

export default config;