import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { initializeDatabase, pool } from './config/db.js';

validateEnv();
await initializeDatabase();

const server = app.listen(env.port, () => {
  console.log(`Markdown Notes API running on http://localhost:${env.port}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Closing server...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
