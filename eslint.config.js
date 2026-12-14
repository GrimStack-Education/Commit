// Конфиг ESLint по способу Expo: https://docs.expo.dev/guides/using-eslint/
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  globalIgnores(['.expo/', 'android/', 'ios/', 'dist/', '.claude/', 'node_modules/']),
  {
    // ТЗ курса: без any (плагин из конфига Expo подключён только для ts/tsx)
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      // объединение деклараций React Navigation: interface RootParamList extends RootStackParamList {}
      '@typescript-eslint/no-empty-object-type': ['warn', { allowInterfaces: 'with-single-extends' }],
    },
  },
  {
    // jest.setup.js выполняется в Jest: глобал jest
    files: ['jest.setup.js'],
    languageOptions: { globals: { jest: 'readonly' } },
  },
]);
