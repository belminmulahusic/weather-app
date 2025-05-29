export default [
  {
    ignores: ['node_modules'],
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: true,    // <--- Das ist wichtig!
        process: true,
        __dirname: true,
        __filename: true,
        require: true,      // nur falls du require irgendwo verwendest
        setInterval: true,     // <---- HIER HINZUFÜGEN!
        setTimeout: true,      // <---- optional, auch sehr sinnvoll
        clearInterval: true,   // <---- optional
        clearTimeout: true     // <---- optional
      }
    },
    env: { node: true },
    rules: {
      semi: ['error', 'always'],
      quotes: ['error', 'single'],
      'no-unused-vars': 'warn',
      'no-undef': 'error'
    }
  }
];
