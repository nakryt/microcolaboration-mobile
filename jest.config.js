/** @type {import('jest').Config} */
const config = {
  projects: [
    // React component tests (uses expo preset)
    {
      displayName: 'components',
      preset: 'jest-expo',
      testMatch: ['**/__tests__/**/*.test.tsx'],
      setupFiles: ['<rootDir>/src/__mocks__/setup.js'],
      setupFilesAfterEnv: [],
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|react-navigation|@react-navigation/.*|lucide-react-native|nativewind|tailwindcss|class-variance-authority|clsx|tailwind-merge))',
      ],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
      },
    },
    // Pure unit tests (no React Native, fast)
    {
      displayName: 'unit',
      testEnvironment: 'node',
      testMatch: ['**/__tests__/**/*.test.ts'],
      transform: {
        '^.+\\.tsx?$': ['ts-jest', { tsconfig: { jsx: 'react' } }],
      },
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
      },
    },
  ],
};

module.exports = config;
