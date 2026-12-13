module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    '\\.(css|png|jpg|jpeg|svg)$': '<rootDir>/src/__mocks__/fileMock.js',
    // import.meta.env is Vite-only, so Jest swaps in a plain-object stand-in.
    '(^|/)viteEnv$': '<rootDir>/src/__mocks__/viteEnv.js',
  },
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx',
    '!src/__mocks__/**',
    '!src/setupTests.js',
    '!src/test-utils.jsx',
  ],
  coverageThreshold: { global: { statements: 70, branches: 55, functions: 65, lines: 70 } },
};
