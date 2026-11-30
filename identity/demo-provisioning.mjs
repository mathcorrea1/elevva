// Trusted operator only; never expose this function through the HTTP server.
import {randomBytes} from 'node:crypto';
export const demoPeople = {A:['Ana','guardian'],B:['Bruno','guardian'],P:['Marina','teacher'],Q:['Paula','teacher'],G:['Gustavo','teacher'],H:['Helena','teacher']};
export async function provisionDemo(auth, state, persist) {
  const context=await auth.$context;
  for (const [label,[name]] of Object.entries(demoPeople)) {
    const email=name.toLowerCase()+'.demo@eleva.example.invalid';
    const entry=state[label] ||= {email,password:randomBytes(24).toString('base64url')};
    if(entry.email!==email || typeof entry.password!=='string' || entry.password.length<20) throw new Error('Invalid private demo credential state');
    await persist(state); // Crash recovery never loses a generated password.
    let found=await context.internalAdapter.findUserByEmail(email,{includeAccounts:true});
    if(found && (!entry.id || entry.id!==found.user.id)) throw new Error('Existing identity is not owned by this provisioning receipt');
    if(!found) {
      const user=await context.internalAdapter.createUser({name:name+' · demonstração',email,emailVerified:true},{method:'email-password'});
      entry.id=user.id;
      await persist(state);
      found={user,accounts:[]};
    }
    if(!found.accounts.some(a=>a.providerId==='credential')) await context.internalAdapter.linkAccount({userId:entry.id,providerId:'credential',accountId:entry.id,password:await context.password.hash(entry.password)});
  }
  return state;
}
