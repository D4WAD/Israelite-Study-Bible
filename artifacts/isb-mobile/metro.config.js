const { publicBuildEnv } = require('./scripts/public-build-env.cjs');
// This also runs in Expo Launch, which does not use our dev/build scripts.
// Set these before Metro captures the EXPO_PUBLIC_* substitutions.
Object.assign(process.env, publicBuildEnv(process.env));
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
// The preserved website uses React 18, generated workspace libraries React 19,
// and this SDK pins its own React/RN pair. Resolve renderer/context singletons
// from this app while preserving normal pnpm resolution for every other module.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (/^(?:react|react-dom|react-native)(?:\/|$)|^@tanstack\/react-query(?:\/|$)/.test(moduleName)) {
    return context.resolveRequest({ ...context, originModulePath: path.join(__dirname, 'package.json') }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};
module.exports = config;
