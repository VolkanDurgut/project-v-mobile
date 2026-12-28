export default {
  name: 'Project V', slug: 'project-v-mobile', version: '3.0.0',
  orientation: 'portrait', userInterfaceStyle: 'dark',
  platforms: ['android', 'ios'],
  plugins: [
    ['expo-image-picker', {
      photosPermission: 'Selfie, kombin veya örnek video seçmek için arşivini aç.',
      cameraPermission: 'Selfie veya kombin fotoğrafı çekmek için kamerayı aç.',
      microphonePermission: false,
    }],
    'expo-video',
  ],
  android: { blockedPermissions: ['android.permission.RECORD_AUDIO'] },
};
