const fs = require('fs');
const path = require('path');
const Redis = require('ioredis');

function parseEnv(file) {
  const s = fs.readFileSync(file, 'utf8');
  const out = {};
  for (const line of s.split(/\r?\n/)) {
    const t = line.replace(/#.*/,'').trim();
    if (!t) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    let k = t.slice(0,i).trim();
    let v = t.slice(i+1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1,-1);
    out[k] = v;
  }
  return out;
}

(async function(){
  try{
    const env = parseEnv(path.join(process.cwd(), '.env'));
    console.log('Loaded REDIS_HOST=%s REDIS_PORT=%s REDIS_SSL=%s', env.REDIS_HOST, env.REDIS_PORT, env.REDIS_SSL);
    const conf = {
      host: env.REDIS_HOST,
      port: parseInt(env.REDIS_PORT||'6379'),
      password: (env.REDIS_PASSWORD||'').replace(/^"|"$/g,''),
      tls: { rejectUnauthorized: false }
    };
    console.log('Attempting Redis connection to %s:%s', conf.host, conf.port);
    const r = new Redis(conf);
    r.on('error', e => { console.error('Redis error', e.message); process.exit(1); });
    const pong = await r.ping();
    console.log('PING ->', pong);
    r.quit();
  }catch(e){
    console.error('Redis check failed', e.message);
    console.error(e);
    process.exit(1);
  }
})();
