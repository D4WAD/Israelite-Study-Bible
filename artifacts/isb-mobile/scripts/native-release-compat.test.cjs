const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const appRoot = path.resolve(__dirname, '..');
const resolvePackage = (name) =>
  require.resolve(`${name}/package.json`, { paths: [appRoot] });

test('React Native matches the installed Expo native runtime requirement', () => {
  const expoRoot = path.dirname(resolvePackage('expo'));
  const required = require(path.join(expoRoot, 'bundledNativeModules.json'));
  assert.equal(require(resolvePackage('react-native')).version, required['react-native']);
  assert.equal(
    require(resolvePackage('@react-native/metro-config')).version,
    require(resolvePackage('react-native')).version,
  );
});

test('the native status-bar implementation required by Expo is present', () => {
  const rnRoot = path.dirname(resolvePackage('react-native'));
  const implementation = fs.readFileSync(
    path.join(rnRoot, 'React/Base/RCTStatusBarAppearance.mm'), 'utf8',
  );
  assert.match(implementation, /@implementation RCTStatusBarAppearance\b/);
});

test('audio asset peer is declared directly and native purchase pin is retained', () => {
  const manifest = require(path.join(appRoot, 'package.json'));
  assert.ok(manifest.dependencies['expo-asset']);
  assert.equal(manifest.dependencies['react-native-purchases'], '11.1.0');
});
