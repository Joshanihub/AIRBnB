const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Maps feature activated - removed static stub
// config.resolver.alias = {
//   'react-native-maps': require.resolve('./src/stubs/react-native-maps.js'),
// };

module.exports = config;
