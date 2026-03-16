const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Web-only module overrides via resolveRequest.
//
// 1. Zustand ships ESM files (./esm/*.mjs) that contain `import.meta.env`
//    (a Vite convention). Metro bundles web as a non-module script, so
//    `import.meta` is a SyntaxError in the browser. Force CJS builds.
//
// 2. react-native-maps uses codegenNativeComponent which is native-only and
//    unavailable in react-native-web. Redirect to a no-op stub on web.
const WEB_MODULE_OVERRIDES = {
  'react-native-maps': path.resolve(
    __dirname,
    'src/shared/stubs/react-native-maps.web.tsx',
  ),
  'react-native-mmkv': path.resolve(
    __dirname,
    'src/shared/stubs/react-native-mmkv.web.ts',
  ),
};

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (WEB_MODULE_OVERRIDES[moduleName]) {
      return { type: 'sourceFile', filePath: WEB_MODULE_OVERRIDES[moduleName] };
    }
    if (moduleName.startsWith('zustand')) {
      const subpath = moduleName.replace(/^zustand\/?/, '') || 'index';
      const cjsPath = path.resolve(
        __dirname,
        'node_modules/zustand',
        `${subpath}.js`,
      );
      return { type: 'sourceFile', filePath: cjsPath };
    }
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
