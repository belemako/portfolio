import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      DB_PATH: ':memory:',
      ADMIN_PASSWORD: 'test-password',
      OPENAI_API_KEY: '',
      SMTP_HOST: '',
    },
  },
});
