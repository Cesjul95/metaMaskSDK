const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const defaultConfig = getDefaultConfig(__dirname);

function stripNodePrefixResolveRequest(context, moduleName, platform) {
  if (moduleName?.startsWith?.('node:')) {
    moduleName = moduleName.slice(5); // e.g., "node:crypto" -> "crypto"
  }
  return context.resolveRequest(context, moduleName, platform);
}

module.exports = mergeConfig(defaultConfig, {
  resolver: {
    extraNodeModules: {
      crypto: require.resolve('react-native-crypto'),
      stream: require.resolve('stream-browserify'),
      buffer: require.resolve('buffer'),
      events: require.resolve('events'),
      util: require.resolve('util'),
      process: require.resolve('process'),
      assert: require.resolve('assert'),
      path: require.resolve('path-browserify'),
    },
    resolveRequest: stripNodePrefixResolveRequest,
  },
});
