// Explicit remote operator provisioning of six synthetic credentials, no email or public signup.
import {parseArgs} from 'node:util';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {provisionDemo} from './demo-provisioning.mjs';
const {values}=parseArgs({options:{'expected-host':{type:'string'},'expected-database':{type:'string'},'apply':{type:'boolean',default:false}}});
const url=new URL(process.env.DATABASE_URL||'invalid:');
if(!values.apply || url.hostname!==values['expected-host'] || url.pathname.slice(1)!==values['expected-database'] || process.env.DATABASE_SCHEMA!=='eleva_identity' || process.env.NODE_ENV!=='production') throw new Error('Explicit target and apply are required for the dedicated Eleva identity schema');
const output=resolve('../.eleva-local/railway/demo-accounts.local.json');
await mkdir(resolve('../.eleva-local/railway'),{recursive:true});
let state={};try{state=JSON.parse(await readFile(output,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const {auth,identityPool}=await import('./auth.mjs');
try{
  await provisionDemo(auth,state,s=>writeFile(output,JSON.stringify(s,null,2),{mode:0o600}));
  console.log('Six synthetic operator-provisioned Better Auth accounts ready; credentials saved privately. No email sent.');
}finally{await identityPool.end();}
