const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function parseEnv(file) {
  const s = fs.readFileSync(file, 'utf8');
  const out = {};
  for (const line of s.split(/\r?\n/)) {
    const trimmed = line.replace(/#.*/,'').trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    let k = trimmed.slice(0, eq).trim();
    let v = trimmed.slice(eq+1).trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1,-1);
    if (v.startsWith("'") && v.endsWith("'")) v = v.slice(1,-1);
    out[k] = v;
  }
  return out;
}

(async function(){
  try{
    const env = parseEnv(path.join(process.cwd(), '.env'));
    console.log('Loaded env vars: DB_HOST=%s DB_PORT=%s DB_USER=%s DB_DB=%s DB_SSL=%s', env.DB_HOST, env.DB_PORT, env.DB_USERNAME, env.DB_DATABASE, env.DB_SSL);
    const conf = {
      host: env.DB_HOST,
      port: parseInt(env.DB_PORT||'5432'),
      user: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      database: env.DB_DATABASE,
      ssl: { rejectUnauthorized: false }
    };
    console.log('Attempting TLS connection to %s:%s with user %s', conf.host, conf.port, conf.user);
    const c = new Client(conf);
    await c.connect();
    console.log('Connected OK');
    await c.end();
  }catch(e){
    console.error('Connection failed:', e.message);
    console.error(e);
    process.exit(1);
  }
})();
