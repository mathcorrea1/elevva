import { betterAuth } from 'better-auth';
import { bearer } from 'better-auth/plugins';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import { PostgresDialect } from 'kysely';
import { createMailer } from './mail.mjs';
import { mailFlowGuard } from './mail-policy.mjs';
import { rejectStudentAddresses } from './students.mjs';

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error('Configure a random BETTER_AUTH_SECRET (32+ chars) in identity/.env; never in the APK.');
}
const local = process.env.NODE_ENV === 'development' && !process.env.DATABASE_URL;
if (!local && !process.env.DATABASE_URL?.startsWith('postgres')) throw new Error('Configure PostgreSQL');
if (process.env.NODE_ENV === 'production' && !process.env.BETTER_AUTH_URL?.startsWith('https://')) throw new Error('Production identity requires HTTPS');
export const mail = createMailer();
const schemaName = process.env.DATABASE_SCHEMA || 'eleva_identity';
if (!/^[a-z][a-z0-9_]{0,62}$/.test(schemaName) || schemaName === 'neon_auth') throw new Error('Invalid identity schema');
export const identityPool = local ? null : new pg.Pool({connectionString: process.env.DATABASE_URL, max: 5});

export const auth = betterAuth({
  appName: 'Eleva', secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3001',
  database: local ? new DatabaseSync('identity-development.db') : {
    dialect: new PostgresDialect({pool: identityPool}), type: 'postgres', schemaName,
  },
  trustedOrigins: (process.env.TRUSTED_ORIGINS || '').split(',').filter(Boolean),
  emailAndPassword: {
    enabled: true, minPasswordLength: 10, revokeSessionsOnPasswordReset: true,
    requireEmailVerification: process.env.NODE_ENV === 'production',
    ...(mail ? {sendResetPassword: async ({user, url}) => {
      await mail.sendMail({from: process.env.SMTP_FROM, to: user.email, subject: 'Eleva — recuperar acesso', text: `Abra este link para redefinir sua senha: ${url}`});
    }} : {}),
  },
  ...(mail ? {emailVerification: {sendOnSignUp: true, sendVerificationEmail: async ({user, url}) => {
    await mail.sendMail({from: process.env.SMTP_FROM, to: user.email, subject: 'Eleva — confirmar e-mail', text: `Confirme seu e-mail neste link: ${url}`});
  }}} : {}),
  session: {cookieCache: {enabled: false}},
  hooks: {before: rejectStudentAddresses(mailFlowGuard())},
  plugins: [bearer()],
});
