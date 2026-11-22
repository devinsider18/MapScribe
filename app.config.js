import 'dotenv/config';

export default ({ config }) => ({
  ...config,
  name: 'MapScribe',
  slug: 'mapscribe',
  scheme: 'mapscribe',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  splash: {
    image: './assets/images/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  android: {
    ...config.android,
    package: 'ua.com.devinsider.mapscribe',
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    permissions: [
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
      'FOREGROUND_SERVICE',
    ],
  },
  web: {
    ...config.web,
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    [
      'expo-status-bar',
      {
        style: 'dark',
      },
    ],
    [
      'expo-navigation-bar',
      {
        style: 'dark',
        enforceContrast: false,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'MapScribe uses access to let you add photos to saved places.',
        cameraPermission: 'MapScribe uses the camera to add photos to saved places.',
      },
    ],
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
      },
    ],
  ],
});