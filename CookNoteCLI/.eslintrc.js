module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    // Components share the Expo app's co-located theme-aware styles.
    'react-native/no-inline-styles': 'off',
  },
};
