import { env } from './config/env.js';
import { initDatabase } from './db/index.js';
import { seedDatabase } from './db/seed.js';
import app from './app.js';
import { verifyMailer } from './services/mailer.js';
import { isCloudinaryConfigured } from './config/env.js';
import { uploadProvider } from './services/uploadService.js';

async function start() {
  initDatabase();

  if (env.seedOnStart) seedDatabase();

  app.listen(env.port, () => {
    console.log('');
    console.log('  Dine Market API');
    console.log(`  ➜ Local:    http://localhost:${env.port}/api`);
    console.log(`  ➜ Health:   http://localhost:${env.port}/api/health`);
    console.log(`  ➜ Client:   ${env.clientUrl}`);
    console.log(`  ➜ Database: ${env.sqlitePath}`);
    console.log(
      `  ➜ Uploads:  ${uploadProvider()}${isCloudinaryConfigured ? ' (Cloudinary configured)' : ' (add CLOUDINARY_* to use Cloudinary)'}`
    );
    console.log('');
    void verifyMailer();
  });
}

start().catch((error) => {
  console.error('Failed to start Dine Market API:', error);
  process.exit(1);
});
