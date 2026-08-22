module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  plugins: ['react'],
  settings: { react: { version: 'detect' } },
  rules: {
    'no-console': 'error',
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
  },
  overrides: [
    {
      files: ['**/__tests__/**/*.{js,jsx}', 'src/lib/logger.js'],
      env: { node: true },
      rules: { 'no-console': 'off', 'no-unused-vars': 'off' },
    },
  ],
};
