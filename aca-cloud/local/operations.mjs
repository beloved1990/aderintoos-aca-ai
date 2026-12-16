import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
export function scheduler(engine,{dir=new URL('./data/',import.meta.url),clock=()=>Date.now()}={}){
 const file=new URL('schedule.json',dir); let busy=false;
 async function read(){try{return JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return {cadence:'off',next:0,goal:''};throw e}}
 async function save(s){await mkdir(dir,{recursive:true,mode:0o700});const tmp=new URL('schedule.tmp',dir);await writeFile(tmp,JSON.stringify(s),{mode:0o600});await rename(tmp,file);return s}
 async function locked(fn){if(busy)throw Error('Schedule operation active');busy=true;try{return await fn()}finally{busy=false}}
 const period=c=>c==='daily'?86400000:604800000;
 return {read,configure:b=>locked(async()=>{if(!['off','daily','weekly'].includes(b.cadence)||typeof b.goal!=='string'||b.goal.length>8000||(b.cadence!=='off'&&!b.goal.trim()))throw Error('Invalid schedule');return save({cadence:b.cadence,goal:b.goal,next:b.cadence==='off'?0:clock()+period(b.cadence)})}),tick:()=>locked(async()=>{const s=await read();if(s.cadence==='off'||s.next>clock())return null;const j=await engine.act({action:'create',plan:'briefing',goal:s.goal,useKnowledge:false});await save({...s,next:clock()+period(s.cadence)});return j})};
}
