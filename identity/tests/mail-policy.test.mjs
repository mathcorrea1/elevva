import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {betterAuth} from 'better-auth';
import {getMigrations} from 'better-auth/db/migration';
import {mailCapabilities, mailFlowGuard} from '../mail-policy.mjs';

test('public signup fails before account creation when test sender cannot deliver; identity stays usable', async () => {
  const env={NODE_ENV:'production',MAIL_FROM:'Eleva <onboarding@resend.dev>',REGISTRATION_OPEN:'true',EMAIL_TEST_RECIPIENT:'owner@example.test'};
  assert.equal(mailCapabilities(env).registration_open,false);
  assert.equal(mailCapabilities({...env,MAIL_FROM:'hello@verified.example.test'}).registration_open,true);
  const database=new DatabaseSync(':memory:');
  const auth=betterAuth({baseURL:'https://identity.example.test',database,secret:randomBytes(48).toString('hex'),
    emailAndPassword:{enabled:true},hooks:{before:mailFlowGuard(env)},logger:{disabled:true}});
  try {
    await (await getMigrations(auth.options)).runMigrations();
    const request=(path,body)=>auth.handler(new Request('https://identity.example.test/api/auth'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));
    const signup=await request('/sign-up/email',{name:'Fictício',email:'friend@example.test',password:randomBytes(18).toString('hex')});
    assert.equal(signup.status,503);
    assert.equal((await signup.json()).code,'REGISTRATION_UNAVAILABLE');
    assert.equal(database.prepare('SELECT count(*) AS n FROM user').get().n,0);
    for(const path of ['/request-password-reset','/send-verification-email']) {
      const response=await request(path,{email:'friend@example.test'});
      assert.equal(response.status,503);
      assert.equal((await response.json()).code,'EMAIL_DELIVERY_UNAVAILABLE');
    }
  } finally {database.close();}
});
