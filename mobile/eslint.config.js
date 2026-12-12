// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', '.expo-export-test/*'],
    rules: {
      // Data-fetching screens legitimately show a loading state while an
      // effect starts a request; the rule is stricter than this app needs.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
