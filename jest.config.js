module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js', '**/*.test.js', '!**/cuny-friends/**'],
  collectCoverageFrom: [
    '**/*.js',
    '!**/node_modules/**',
    '!**/.github/**',
    '!**/coverage/**',
    '!**/cuny-friends/**'
  ],
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
  },
};