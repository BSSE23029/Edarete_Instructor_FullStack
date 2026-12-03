// `npm run db:init` (once, after the first `npm run db`): turn the fresh mongod into the
// one-member replica set "rs0", so multi-document transactions work.
const path = require('path');
const { MongoClient } = require('mongodb');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

async function main() {
  const port = (/:(\d+)/.exec(process.env.MONGO_URL || '') || [])[1] || '27017';
  // connect straight to this one server (it is not a replica set member yet)
  const client = new MongoClient(`mongodb://127.0.0.1:${port}/?directConnection=true`, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const admin = client.db('admin');
  try {
    const status = await admin.command({ replSetGetStatus: 1 });
    console.log(`Replica set "${status.set}" is already set up.`);
  } catch (err) {
    if (err.codeName !== 'NotYetInitialized') throw err;
    await admin.command({ replSetInitiate: { _id: 'rs0', members: [{ _id: 0, host: `127.0.0.1:${port}` }] } });
    console.log('Replica set "rs0" created. Transactions are ready.');
  }
  await client.close();
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
