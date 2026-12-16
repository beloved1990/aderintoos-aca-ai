import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
const dir=new URL('./data/',import.meta.url), file=new URL('knowledge.json',dir);
export async function load(){try{return JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return [];throw e}}
let queue=Promise.resolve();
export function mutate(fn){const job=queue.then(async()=>{const docs=await load();const result=fn(docs);await mkdir(dir,{recursive:true,mode:0o700});const tmp=new URL('knowledge.tmp',dir);await writeFile(tmp,JSON.stringify(docs),{mode:0o600});await rename(tmp,file);return result});queue=job.catch(()=>{});return job}
export function add(title,text){if(typeof title!=='string'||!title.trim()||title.length>200||typeof text!=='string'||!text.trim()||text.length>200000)throw Error('Invalid document: title and up to 200000 text characters required');return mutate(d=>{if(d.length>=100)throw Error('Document limit reached');const item={id:randomUUID(),title,text,created:new Date().toISOString()};d.push(item);return {id:item.id,title}})}
export function remove(id){return mutate(d=>{const i=d.findIndex(x=>x.id===id);if(i<0)return false;d.splice(i,1);return true})}
const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[];
export async function search(query){const terms=new Set(words(query));const results=[];for(const d of await load()){for(let i=0;i<d.text.length;i+=1000){const text=d.text.slice(i,i+1200),tokens=new Set(words(d.title+' '+text));const score=[...terms].filter(t=>tokens.has(t)).length;if(score)results.push({document_id:d.id,title:d.title,offset:i,text,score})}}return results.sort((a,b)=>b.score-a.score).slice(0,5)}
