import { createApp } from './app.js';
import { logger } from './config/logger.js';

const { app, db, config } = createApp();

const server = app.listen(config.port, () => {
  logger.info('server_started', {
    port: config.port,
    nodeEnv: config.nodeEnv,
    databasePath: config.databasePath,
  });
});

function shutdown(signal) {
  logger.info('server_shutting_down', { signal });
  server.close(() => {
    try {
      db.close();
    } catch {
      // ignore close errors
    }
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
