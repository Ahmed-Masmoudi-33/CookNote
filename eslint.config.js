const expo = require('eslint-config-expo/flat')
module.exports = [
  ...expo,
  { ignores: ['android/**', 'ios/**', 'dist/**'] },
  { rules: { '@typescript-eslint/no-explicit-any': 'error' } },
  {
    files: ['src/store/storage.ts', 'src/components/organisms/CameraView.tsx'],
    rules: {
      '@typescript-eslint/no-require-imports': [
        'error',
        {
          allow: [
            '^react-native-mmkv$',
            '^@react-native-async-storage/async-storage$',
            '^\\./(Go|Native)Camera$',
          ],
        },
      ],
    },
  },
]
