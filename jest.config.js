export default {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/test/empty.ts',
    // Jest cannot read import.meta.env, so tests use fixed settings.
    '/config/env$': '<rootDir>/src/test/env.ts',
    // The browser version of axios uses a module type Jest does not load.
    '^axios$': '<rootDir>/node_modules/axios/dist/browser/axios.cjs',
  },
  transform: {
    '^.+\\.tsx?$': [
      '@swc/jest',
      {
        jsc: {
          target: 'es2023',
          parser: { syntax: 'typescript', tsx: true },
          transform: { react: { runtime: 'automatic' } },
        },
        module: { type: 'commonjs' },
      },
    ],
  },
};
