import { env } from './config/env.js';
import { closeDatabase, databaseTarget, initDatabase } from './db/index.js';
import { seedDatabase } from './db/seed.js';
import app from './app.js';
import { verifyMailer } from './services/mailer.js';
import { isCloudinaryConfigured } from './config/env.js';
import { uploadProvider } from './services/uploadService.js';

async function start() {
  await initDatabase();

  if (env.seedOnStart) await seedDatabase();

  const server = app.listen(env.port, () => {
    console.log('');
    console.log('  Dine Market API');
    console.log(`  ➜ Local:    http://localhost:${env.port}/api`);
    console.log(`  ➜ Health:   http://localhost:${env.port}/api/health`);
    console.log(`  ➜ Client:   ${env.clientUrl}`);
    console.log(`  ➜ Database: ${databaseTarget()}`);
    console.log(
      `  ➜ Uploads:  ${uploadProvider()}${isCloudinaryConfigured ? ' (Cloudinary configured)' : ' (add CLOUDINARY_* to use Cloudinary)'}`
    );
    console.log('');
    void verifyMailer();
  });

  const shutdown = (signal) => {
    console.log(`\n[server] ${signal} received — shutting down`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch(async (error) => {
  console.error('Failed to start Dine Market API:', error);
  await closeDatabase();
  process.exit(1);
});
