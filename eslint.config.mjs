import expoConfig from 'eslint-config-expo/flat';

export default [
  ...expoConfig,
  {
    ignores: [
      'node_modules/**',
      '.expo/**',
      'dist/**',
      'web-build/**',
      'android/**',
    ],
  },
];
