import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {betterAuth} from 'better-auth';
import {bearer} from 'better-auth/plugins';
import {getMigrations} from 'better-auth/db/migration';

test('native bearer sessions work without browser cookies or Origin; logout isolates accounts', async () => {
  // Disposable in-memory identity provider. No production env, e-mail or remote DB.
  const database = new DatabaseSync(':memory:');
  const baseURL = 'https://identity.example.test';
  const auth = betterAuth({
    baseURL, database, secret: randomBytes(48).toString('hex'),
    trustedOrigins: [baseURL, 'alfabeta://'],
    emailAndPassword: {enabled: true, minPasswordLength: 10},
    session: {cookieCache: {enabled: false}},
    plugins: [bearer()],
    logger: {disabled: true},
  });
  try {
    const {runMigrations} = await getMigrations(auth.options);
    await runMigrations();
    const request = (path, {body, token, cookie, origin} = {}) => auth.handler(new Request(baseURL + '/api/auth' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? {Authorization: 'Bearer ' + token} : {}),
        ...(cookie ? {Cookie: cookie} : {}),
        ...(origin ? {Origin: origin} : {}),
      },
      ...(body ? {body: JSON.stringify(body)} : {}),
    }));
    const accounts = [];
    for (const name of ['Adult A', 'Adult B']) {
      const email = name.endsWith('A') ? 'a@example.test' : 'b@example.test';
      const password = randomBytes(24).toString('hex');
      const response = await request('/sign-up/email', {body: {
        name, email, password,
      }});
      assert.equal(response.status, 200);
      const result = await response.json();
      const initialToken = response.headers.get('set-auth-token');
      assert.ok(initialToken);
      assert.equal((await request('/sign-out', {body: {}, token: initialToken})).status, 200);
      const signedIn = await request('/sign-in/email', {body: {email, password}});
      assert.equal(signedIn.status, 200);
      const token = signedIn.headers.get('set-auth-token');
      assert.ok(token, 'native session token is exposed by bearer plugin');
      accounts.push({token, id: result.user.id});
    }
    assert.notEqual(accounts[0].id, accounts[1].id);
    for (const account of accounts) {
      const response = await request('/get-session', {token: account.token});
      assert.equal(response.status, 200);
      assert.equal((await response.json()).user.id, account.id);
    }
    // Browser cookie protection remains enabled; native support does not bypass CSRF.
    const hostile = await request('/sign-out', {body: {},
      cookie: '__Secure-better-auth.session_token=' + accounts[1].token,
      origin: 'https://untrusted.example.test'});
    assert.equal(hostile.status, 403);
    const logout = await request('/sign-out', {body: {}, token: accounts[0].token});
    assert.equal(logout.status, 200);
    assert.equal(await (await request('/get-session', {token: accounts[0].token})).json(), null);
    assert.equal((await (await request('/get-session', {token: accounts[1].token})).json()).user.id, accounts[1].id);
    await request('/sign-out', {body: {}, token: accounts[1].token});
  } finally {
    database.close();
  }
});
