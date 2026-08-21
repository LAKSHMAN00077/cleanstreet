module.exports = {
  root: true,
  env: { node: true, es2022: true, jest: true },
  parserOptions: { ecmaVersion: 2022 },
  extends: ['eslint:recommended', 'prettier'],
  rules: {
    'no-console': 'error',
    'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }],
    eqeqeq: ['error', 'smart'],
  },
  overrides: [
    {
      files: ['**/__tests__/**/*.js'],
      rules: { 'no-unused-vars': 'off' },
    },
  ],
};
