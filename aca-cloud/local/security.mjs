import { timingSafeEqual, createHash } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
const hash=s=>createHash('sha256').update(s).digest();
export function authorized(header,password){if(!password||typeof header!=='string'||!header.startsWith('Basic '))return false;return timingSafeEqual(hash(Buffer.from(header.slice(6),'base64').toString()),hash('lecturer:'+password));}
export function limiter(max=60,windowMs=60000){let start=0,count=0;return (now=Date.now())=>{if(now-start>=windowMs){start=now;count=0}return ++count<=max}}
export async function audit(method,path,status,dir=new URL('./data/',import.meta.url)){await mkdir(dir,{recursive:true,mode:0o700});await appendFile(new URL('audit.jsonl',dir),JSON.stringify({time:new Date().toISOString(),method,path:path.split('?')[0].slice(0,120),status})+'\n',{mode:0o600});}
