import { createApp } from './app.js';
import { config } from './config.js';
import { aiEnabled } from './services/ai.js';
import { emailEnabled } from './services/mailer.js';

createApp().listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
  console.log(`  AI chat: ${aiEnabled ? `LLM (${config.ai.model})` : 'offline responder (set OPENAI_API_KEY for LLM)'}`);
  console.log(`  Email:   ${emailEnabled ? `notifications to ${config.mail.notifyEmail}` : 'disabled (set SMTP_* in server/.env)'}`);
  console.log(`  Admin:   ${config.admin.password ? 'enabled at /admin' : 'disabled (set ADMIN_PASSWORD)'}`);
});
