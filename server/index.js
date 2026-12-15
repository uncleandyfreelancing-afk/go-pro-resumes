try {
  process.loadEnvFile();
} catch {
  // Environment variables can also be supplied by the hosting platform.
}

const { createApp } = await import('./app.js');
const port = Number(process.env.PORT || 3001);
const app = createApp();

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Go Pro Resumes API listening on http://0.0.0.0:${port}`);
  console.log(`Generation mode: ${process.env.ANTHROPIC_API_KEY ? 'AI with built-in fallback' : 'built-in platform-aware engine'}`);
});

const cleanup = setInterval(() => {
  Promise.resolve(app.locals.store.cleanup()).catch((error) => console.error('Scheduled cleanup failed:', error.message));
}, 60 * 60 * 1000);
cleanup.unref();

function shutdown() {
  clearInterval(cleanup);
  server.close(() => process.exit(0));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
