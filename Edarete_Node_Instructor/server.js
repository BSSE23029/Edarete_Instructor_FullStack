// Start the server: connect to MongoDB first, then listen for HTTP requests (app.listen starts
// the server loop). If the database is not reachable, say how to start it and stop.
const app = require('./src/app');
const config = require('./src/config');
const mongo = require('./src/db/mongo');

async function main() {
  try {
    await mongo.connect();
  } catch (err) {
    console.error(`Cannot reach MongoDB at ${config.mongoUrl}: ${err.message}`);
    console.error('Start it with `npm run db` (and once, `npm run db:init`), then try again.');
    process.exit(1);
  }
  const server = app.listen(config.port, () => {
    console.log(`Edarete instructor API on http://localhost:${config.port}/api`);
  });

  // Ctrl+C: stop taking requests, then close the database pool
  const stop = async () => {
    server.close();
    await mongo.close();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main();
