const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Force the project root to be the bnb-mobile directory
const projectRoot = __dirname;

const config = getDefaultConfig(projectRoot);

// Ensure we're not picking up files from parent directories
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

// Block parent directories from being watched
config.watchFolders = [projectRoot];

// Ensure proper resolution of project files
config.resolver.assetExts.push('db');

module.exports = config;