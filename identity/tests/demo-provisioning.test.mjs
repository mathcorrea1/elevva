import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {betterAuth} from 'better-auth';
import {getMigrations} from 'better-auth/db/migration';
import {provisionDemo} from '../demo-provisioning.mjs';
test('operator-provisioned synthetic credentials use real Better Auth and preserve changed passwords on rerun',async()=>{
  const database=new DatabaseSync(':memory:');
  const auth=betterAuth({baseURL:'https://identity.example.test',database,secret:randomBytes(48).toString('hex'),emailAndPassword:{enabled:true,requireEmailVerification:true},logger:{disabled:true}});
  try{
    await(await getMigrations(auth.options)).runMigrations();
    const state={};await provisionDemo(auth,state,async()=>{});
    assert.equal(Object.keys(state).length,6);
    for(const a of Object.values(state)) {
      const response=await auth.handler(new Request('https://identity.example.test/api/auth/sign-in/email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:a.email,password:a.password})}));
      assert.equal(response.status,200);
    }
    const ctx=await auth.$context;
    const changed=randomBytes(24).toString('hex');
    await ctx.internalAdapter.updatePassword(state.P.id,await ctx.password.hash(changed));
    await provisionDemo(auth,state,async()=>{});
    assert.equal(database.prepare('SELECT count(*) AS n FROM user').get().n,6);
    const credential=await ctx.internalAdapter.findCredentialAccount(state.P.id);
    assert.equal(await ctx.password.verify({hash:credential.password,password:changed}),true);
    await assert.rejects(provisionDemo(auth,{},async()=>{}),/not owned/);
  }finally{database.close();}
});
