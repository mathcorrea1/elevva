// Explicit opt-in only. Does not load or alter the local development database.
import {parseArgs} from 'node:util';
import {getMigrations} from 'better-auth/db/migration';
const {values} = parseArgs({options: {
  'expected-host': {type: 'string'}, 'expected-database': {type: 'string'}, apply: {type: 'boolean', default: false},
}});
const url = new URL(process.env.DATABASE_URL || 'invalid:');
const schema = process.env.DATABASE_SCHEMA || 'eleva_identity';
if (!['postgres:', 'postgresql:'].includes(url.protocol) || !/^[a-z][a-z0-9_]{0,62}$/.test(schema) || ['public', 'neon_auth'].includes(schema)) throw new Error('Use a dedicated Eleva identity schema in PostgreSQL.');
const expectedHost = values['expected-host'] || process.env.DATABASE_EXPECTED_HOST;
const expectedDatabase = values['expected-database'] || process.env.DATABASE_EXPECTED_NAME;
if (url.hostname !== expectedHost || decodeURIComponent(url.pathname.slice(1)) !== expectedDatabase) throw new Error('Explicit expected host/database must match. No migration executed.');
const {auth, identityPool} = await import('./auth.mjs');
try {
  const migration = await getMigrations(auth.options);
  // Deliberately do not print SQL/connection strings/user records.
  console.log(JSON.stringify({target: {host: url.hostname, database: url.pathname.slice(1), schema}, mode: values.apply ? 'apply' : 'dry-run'}));
  if (values.apply) await migration.runMigrations();
  console.log(values.apply ? 'Identity schema migration completed.' : 'Plan validated. Nothing applied; pass --apply to execute.');
} finally {await identityPool.end();}
