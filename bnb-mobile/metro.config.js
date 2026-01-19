const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
  config.resolver.alias = {
    'react-native-maps': require.resolve('./src/stubs/react-native-maps.js'),
  };
}

module.exports = config;
