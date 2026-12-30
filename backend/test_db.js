const { Client } = require('pg');
require('dotenv').config({ path: require('node:path').join(__dirname, '.env') });
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required');
const client = new Client({ connectionString: url });
client.connect()
  .then(() => {
    console.log('Connected successfully');
    client.end();
  })
  .catch(err => {
    console.error('Connection error', err.stack);
  });
