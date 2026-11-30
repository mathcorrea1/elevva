import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMailer} from '../mail.mjs';

const env = {NODE_ENV: 'production', EMAIL_TRANSPORT: 'resend', RESEND_API_KEY: 'test-only', MAIL_FROM: 'Eleva <noreply@example.org>'};
test('development without delivery stays local; production fails closed', () => {
  assert.equal(createMailer({NODE_ENV: 'development'}), null);
  assert.throws(() => createMailer({NODE_ENV: 'production'}), /Configure/);
  assert.throws(() => createMailer({...env, EMAIL_TRANSPORT: 'unknown'}), /Unknown/);
});

test('explicit local demo disables all deliveries and cannot disable production mail', () => {
  assert.equal(createMailer({...env, NODE_ENV: 'development', EMAIL_TRANSPORT: 'disabled'}), null);
  assert.throws(() => createMailer({...env, EMAIL_TRANSPORT: 'disabled'}), /Unknown/);
});
test('Resend uses HTTPS and only the configured sender', async () => {
  let calls = 0;
  const mail = createMailer(env, async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(options.headers.Authorization, 'Bearer test-only');
    assert.deepEqual(JSON.parse(options.body), {from: env.MAIL_FROM, to: ['test@example.org'], subject: 'Confirmar', text: 'Private link'});
    assert.ok(options.signal);
    return new Response(JSON.stringify({id: 'provider-id'}));
  });
  assert.deepEqual(await mail.sendMail({from: 'ignored@example.org', to: 'test@example.org', subject: 'Confirmar', text: 'Private link'}), {messageId: 'provider-id'});
  assert.equal(calls, 1);
});
test('provider rejection, timeout and malformed acknowledgement do not leak bodies or retry', async () => {
  for (const fetcher of [async () => new Response('secret-token', {status: 429}), async () => {throw new Error('private-key');}, async () => new Response('{}')]) {
    let calls = 0;
    const mail = createMailer(env, (...args) => {calls++; return fetcher(...args);});
    await assert.rejects(mail.sendMail({to: 'test@example.org', subject: 'Reset', text: 'secret-token'}), (error) => !/secret-token|private-key/.test(error.message));
    assert.equal(calls, 1);
  }
});
