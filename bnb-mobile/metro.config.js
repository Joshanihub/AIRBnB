const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Always use stub for react-native-maps on web platform
config.resolver.alias = {
  'react-native-maps': require.resolve('./src/stubs/react-native-maps.js'),
};

module.exports = config;
