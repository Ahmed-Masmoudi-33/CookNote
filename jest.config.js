module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns:
    require('jest-expo/jest-preset').transformIgnorePatterns.map((rule) =>
      rule.replace('.pnpm|', '.pnpm|@noble|'),
    ),
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}
