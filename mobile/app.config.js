export default {
  name: 'Project V', slug: 'project-v-mobile', version: '4.0.19',
  orientation: 'portrait', userInterfaceStyle: 'dark',
  icon: './brand/icon.png',
  backgroundColor: '#0D0A13',
  platforms: ['android', 'ios'],
  plugins: [
    ['expo-image-picker', {
      photosPermission: 'Selfie, kombin veya örnek video seçmek için arşivini aç.',
      cameraPermission: 'Selfie veya kombin fotoğrafı çekmek için kamerayı aç.',
      microphonePermission: false,
    }],
    'expo-video',
  ],
  android: {
    adaptiveIcon: { foregroundImage: './brand/foreground.png', backgroundColor: '#0D0A13' },
    blockedPermissions: ['android.permission.RECORD_AUDIO'] },
};
