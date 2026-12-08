// Student credentials: Better Auth owns hashing/verification; no student ever receives an identity session.
import {randomBytes, randomInt, timingSafeEqual} from 'node:crypto';
import {APIError, createAuthMiddleware} from 'better-auth/api';

export const STUDENT_DOMAIN = 'alunos.eleva.invalid';
const WORDS = ('abelha amora anel areia arvore balao banana barco bola bolo borboleta cacto caderno cajado ' +
  'caneta canoa casa cavalo ceu chuva cinema coelho coruja dado dedal doce escola estrela faca fada ' +
  'farol festa figo flauta flor fogo foguete folha formiga fruta gato girafa goiaba grilo ilha janela ' +
  'jardim joaninha lago lanterna lapis leao lima livro lobo lua luva macaco manga mapa mar melao mesa ' +
  'milho mochila moeda navio ninho nuvem onda ovelha panda pato pedra peixe pera pipa pipoca ponte ' +
  'queijo rato rede relogio rio robo rosa roda sapo sino sol sorvete suco tambor tatu teia tigre ' +
  'tomate trem uva vaca vela vento violao zebra').split(' ');

export const isStudentEmail = value => typeof value === 'string' && value.trim().toLowerCase().endsWith('@' + STUDENT_DOMAIN);
export const normalizeUsername = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const validUsername = value => /^[a-z0-9][a-z0-9.]{2,39}$/.test(value);

export function studentPassword() {
  return `${WORDS[randomInt(WORDS.length)]}-${WORDS[randomInt(WORDS.length)]}-${randomInt(10, 100)}`;
}

/** Public identity routes must never create, sign in or mail a reserved student address. */
export function rejectStudentAddresses(next) {
  return createAuthMiddleware(async ctx => {
    if (isStudentEmail(ctx.body?.email) || isStudentEmail(ctx.body?.newEmail))
      throw new APIError('FORBIDDEN', {code: 'STUDENT_ACCESS_ONLY', message: 'Este acesso é de estudante. Use a entrada Sou estudante.'});
    // A value returned by a before hook replaces the endpoint response: run the next guard, return nothing.
    await next?.(ctx);
  });
}

export function studentDirectory(auth) {
  let decoy;
  const context = () => auth.$context;
  const find = async (ctx, username) => ctx.internalAdapter.findUserByEmail(`${username}@${STUDENT_DOMAIN}`, {includeAccounts: true});
  async function studentById(ctx, userId) {
    const user = await ctx.internalAdapter.findUserById(userId);
    if (!user || !isStudentEmail(user.email)) throw new Error('not_found');
    return user;
  }
  return {
    async provision({username, name}) {
      username = normalizeUsername(username);
      if (!validUsername(username)) throw new Error('invalid');
      const ctx = await context();
      if (await find(ctx, username)) throw new Error('taken');
      const password = studentPassword();
      const hash = await ctx.password.hash(password);
      const user = await ctx.internalAdapter.createUser({
        name: String(name || 'Estudante').slice(0, 60), email: `${username}@${STUDENT_DOMAIN}`, emailVerified: true,
      });
      await ctx.internalAdapter.linkAccount({userId: user.id, providerId: 'credential', accountId: user.id, password: hash});
      return {user_id: user.id, username, password};
    },
    async reset({user_id: userId}) {
      const ctx = await context();
      const user = await studentById(ctx, userId);
      const password = studentPassword();
      await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(password));
      await ctx.internalAdapter.deleteUserSessions(userId);
      return {user_id: userId, username: user.email.split('@')[0], password};
    },
    async verify({username, password}) {
      username = normalizeUsername(username);
      const ctx = await context();
      const found = validUsername(username) ? await find(ctx, username) : null;
      const hash = found?.accounts.find(account => account.providerId === 'credential')?.password;
      // Hash work also happens for unknown names, so timing does not reveal which accounts exist.
      decoy ||= ctx.password.hash(randomBytes(24).toString('hex'));
      const valid = await ctx.password.verify({hash: hash || await decoy, password: String(password || '').trim().toLowerCase()});
      return valid && hash ? {user_id: found.user.id} : {user_id: null};
    },
  };
}

export function internalSecretMatches(received, configured) {
  if (!configured || configured.length < 32 || typeof received !== 'string') return false;
  const a = Buffer.from(received), b = Buffer.from(configured);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Server-to-server only. Responds 404 unless the shared secret is configured and presented. */
export function internalRoutes({auth, mail, env = process.env}) {
  const students = studentDirectory(auth);
  const actions = {
    '/internal/students/provision': students.provision,
    '/internal/students/reset': students.reset,
    '/internal/students/verify': students.verify,
    '/internal/commercial': async ({text}) => {
      const inbox = env.COMMERCIAL_INBOX?.trim();
      if (!inbox || !mail || env.EMAIL_TRANSPORT === 'disabled') return {sent: false};
      await mail.sendMail({from: env.SMTP_FROM || env.MAIL_FROM, to: inbox, subject: 'Eleva — solicitação de apresentação', text: String(text).slice(0, 4000)});
      return {sent: true};
    },
  };
  return async (req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'});
      res.end(JSON.stringify(body));
    };
    const action = Object.hasOwn(actions, req.url) ? actions[req.url] : null;
    if (!action || req.method !== 'POST' || !internalSecretMatches(req.headers['x-eleva-internal'], env.STUDENT_IDENTITY_SECRET))
      return reply(404, {code: 'NOT_FOUND'});
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 8192) return reply(413, {code: 'TOO_LARGE'});
      }
      return reply(200, await action(JSON.parse(raw)));
    } catch (error) {
      const status = {taken: 409, invalid: 422, not_found: 404}[error.message];
      return reply(status || 502, {code: status ? error.message.toUpperCase() : 'INTERNAL'});
    }
  };
}
