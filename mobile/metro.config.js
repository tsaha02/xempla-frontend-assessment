// Metro (the React Native bundler) configuration.
//
// Why this file exists: the mobile app imports code from the web project
// (../src/shared and the ../src/web hooks), so web and mobile share types,
// rules, the mock API and hooks. Metro only looks inside mobile/ by default.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

// 1. Also watch the parent folder, so Metro can bundle ../src and
//    reloads the app when a shared file changes.
config.watchFolders = [repoRoot];

// 2. When a SHARED file (outside mobile/) imports a package such as "react",
//    resolve it as if it were imported from mobile/. Otherwise
//    ../src/web/useApiData.ts would pick up the web app's React 18 from
//    ../node_modules, and two copies of React in one app crash with
//    "Invalid hook call". Files inside mobile/ resolve normally.
const isInsideMobile = (file) => file.startsWith(projectRoot + path.sep);
const isPackageImport = (name) => !name.startsWith(".") && !path.isAbsolute(name);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (!isInsideMobile(context.originModulePath) && isPackageImport(moduleName)) {
    return context.resolveRequest(
      { ...context, originModulePath: path.join(projectRoot, "index.ts") },
      moduleName,
      platform,
    );
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
