const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Alias react-native-maps to the stub for web builds
  config.resolve.alias = {
    ...config.resolve.alias,
    'react-native-maps': require.resolve('./src/stubs/react-native-maps.js'),
  };

  return config;
};
