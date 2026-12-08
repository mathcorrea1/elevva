import { createServer } from 'node:http';
import { toNodeHandler } from 'better-auth/node';
import { auth, mail } from './auth.mjs';
import { internalRoutes } from './students.mjs';
import { mailCapabilities } from './mail-policy.mjs';
const origins = (process.env.TRUSTED_ORIGINS || '').split(',');
const handler = toNodeHandler(auth);
const internal = internalRoutes({auth, mail});
createServer((req, res) => {
  // No CORS headers: browsers can never call the server-to-server routes.
  if (req.url?.startsWith('/internal/')) {internal(req, res); return;}
  if (req.method === 'GET' && req.url?.split('?')[0] === '/api/auth/eleva-capabilities') {
    const origin = req.headers.origin;
    if (origin && origins.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.writeHead(200, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
    res.end(JSON.stringify(mailCapabilities()));
    return;
  }
  if (req.method === 'GET' && req.url === '/__eleva/health') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({service: 'eleva-identity', environment: process.env.NODE_ENV,
      database: process.env.DATABASE_URL ? 'postgresql' : 'sqlite',
      email_transport: process.env.EMAIL_TRANSPORT || (process.env.SMTP_HOST ? 'smtp' : 'unconfigured')}));
    return;
  }
  const origin = req.headers.origin;
  if (origin && origins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'set-auth-token');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') {res.writeHead(204); res.end(); return;}
  handler(req, res);
}).listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1', () => console.log('Eleva identity listening. No credentials logged.'));
