import {randomBytes,scrypt,timingSafeEqual,createHash,randomUUID} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
const derive=promisify(scrypt), digest=t=>createHash('sha256').update(t).digest('hex');
export async function accounts(dir=new URL('./data/',import.meta.url)){
 await mkdir(dir,{recursive:true,mode:0o700}); const file=new URL('accounts.json',dir); let users=[];try{users=JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e} const sessions=new Map();let queue=Promise.resolve();
 function create(email,password){const task=queue.then(async()=>{email=String(email).trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof password!=='string'||password.length<16||password.length>128)throw Error('Invalid email or password');if(users.some(u=>u.email===email))throw Error('Account already exists');const salt=randomBytes(16).toString('hex');const u={id:randomUUID(),email,salt,hash:(await derive(password,salt,64)).toString('hex')};const next=[...users,u];const tmp=new URL('accounts.tmp',dir);await writeFile(tmp,JSON.stringify(next),{mode:0o600});await rename(tmp,file);users=next;return {id:u.id,email:u.email}});queue=task.catch(()=>{});return task}
 async function login(email,password){if(typeof password!=='string'||password.length>128)return null;const u=users.find(x=>x.email===String(email).trim().toLowerCase());const hash=await derive(password,u?.salt||'invalid-account-salt',64);if(!u||!timingSafeEqual(hash,Buffer.from(u.hash,'hex')))return null;for(const [k,v] of sessions)if(v.expires<=Date.now())sessions.delete(k);if(sessions.size>=1000)throw Error('Session capacity reached');const token=randomBytes(32).toString('hex');sessions.set(digest(token),{id:u.id,email:u.email,expires:Date.now()+3600000});return token}
 function session(token){if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;const k=digest(token),s=sessions.get(k);if(!s||s.expires<=Date.now()){sessions.delete(k);return null}return {id:s.id,email:s.email}}
 return {create,login,session,logout:token=>sessions.delete(digest(String(token)))};
}
