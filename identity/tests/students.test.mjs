import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {betterAuth} from 'better-auth';
import {bearer} from 'better-auth/plugins';
import {getMigrations} from 'better-auth/db/migration';
import {mailFlowGuard} from '../mail-policy.mjs';
import {STUDENT_DOMAIN, internalRoutes, rejectStudentAddresses, studentDirectory} from '../students.mjs';

test('student credentials use Better Auth hashing and never create a public identity session', async () => {
  const database = new DatabaseSync(':memory:');
  const baseURL = 'https://identity.example.test';
  const auth = betterAuth({
    baseURL, database, secret: randomBytes(48).toString('hex'), logger: {disabled: true},
    emailAndPassword: {enabled: true, minPasswordLength: 10}, session: {cookieCache: {enabled: false}},
    hooks: {before: rejectStudentAddresses(mailFlowGuard({NODE_ENV: 'development'}))}, plugins: [bearer()],
  });
  const secret = randomBytes(32).toString('hex');
  const server = createServer(internalRoutes({auth, mail: null, env: {STUDENT_IDENTITY_SECRET: secret}}));
  try {
    await (await getMigrations(auth.options)).runMigrations();
    const students = studentDirectory(auth);
    const created = await students.provision({username: 'Lia.Souza', name: 'Lia'});
    assert.equal(created.username, 'lia.souza');
    assert.match(created.password, /^[a-z]+-[a-z]+-\d\d$/);
    await assert.rejects(students.provision({username: 'lia.souza', name: 'Outra'}), /taken/);
    await assert.rejects(students.provision({username: '../x', name: 'Outra'}), /invalid/);
    const stored = database.prepare('SELECT password FROM account WHERE userId = ?').get(created.user_id);
    assert.ok(stored.password && !stored.password.includes(created.password));
    assert.equal((await students.verify({username: 'LIA.SOUZA', password: created.password})).user_id, created.user_id);
    assert.equal((await students.verify({username: 'lia.souza', password: 'errada-errada-11'})).user_id, null);
    assert.equal((await students.verify({username: 'ninguem', password: created.password})).user_id, null);

    const email = `lia.souza@${STUDENT_DOMAIN}`;
    for (const [path, body] of [
      ['/sign-in/email', {email, password: created.password}],
      ['/sign-up/email', {email: `novo@${STUDENT_DOMAIN.toUpperCase()}`, password: 'long-password-123', name: 'x'}],
      ['/request-password-reset', {email}],
    ]) {
      const response = await auth.handler(new Request(baseURL + '/api/auth' + path, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}));
      assert.equal(response.status, 403, path);
      assert.equal(response.headers.get('set-auth-token'), null);
    }
    assert.equal(database.prepare('SELECT count(*) AS n FROM session').get().n, 0);

    // Adult sign-up and sign-in keep their normal responses through the composed guards.
    for (const path of ['/sign-up/email', '/sign-in/email']) {
      const response = await auth.handler(new Request(baseURL + '/api/auth' + path, {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: 'adulto@example.test', password: 'long-password-123', name: 'Adulto'})}));
      const value = await response.json();
      assert.equal(value.user?.email, 'adulto@example.test', path);
      assert.ok(value.token, path);
    }
    const next = await students.reset({user_id: created.user_id});
    assert.equal((await students.verify({username: 'lia.souza', password: next.password})).user_id, created.user_id);
    if (next.password !== created.password)
      assert.equal((await students.verify({username: 'lia.souza', password: created.password})).user_id, null);

    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const call = (path, headers, body) => fetch(`http://127.0.0.1:${server.address().port}${path}`,
      {method: 'POST', headers, body: JSON.stringify(body)});
    assert.equal((await call('/internal/students/provision', {}, {username: 'intruso'})).status, 404);
    assert.equal((await call('/internal/students/provision', {'x-eleva-internal': 'a'.repeat(64)}, {username: 'intruso'})).status, 404);
    assert.equal((await call('/internal/students/provision', {'x-eleva-internal': secret}, {username: 'lia.souza'})).status, 409);
    const commercial = await call('/internal/commercial', {'x-eleva-internal': secret}, {text: 'x'});
    assert.deepEqual(await commercial.json(), {sent: false});
  } finally {
    server.close();
    database.close();
  }
});
