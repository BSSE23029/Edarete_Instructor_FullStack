// `npm run db`: start MongoDB for this project, as a one-member replica set ("rs0"), which is
// what transactions need. Uses MONGOD_BIN and MONGOD_DBPATH from .env. Leave it running.
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const bin = process.env.MONGOD_BIN;
const dbPath = process.env.MONGOD_DBPATH;
if (!bin || !fs.existsSync(bin)) {
  console.error(`mongod not found at "${bin}". Set MONGOD_BIN in .env (see .env.example).`);
  process.exit(1);
}
fs.mkdirSync(dbPath, { recursive: true });

const port = (/:(\d+)/.exec(process.env.MONGO_URL || '') || [])[1] || '27017';
const child = spawn(bin, ['--dbpath', dbPath, '--port', port, '--bind_ip', '127.0.0.1', '--replSet', 'rs0', '--quiet'], {
  stdio: 'inherit',
});
console.log(`mongod starting on 127.0.0.1:${port}, data in ${dbPath} (Ctrl+C to stop)`);
child.on('exit', code => process.exit(code ?? 0));
process.on('SIGINT', () => child.kill('SIGINT'));
