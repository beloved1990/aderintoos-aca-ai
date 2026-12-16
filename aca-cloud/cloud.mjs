import {validateRecord, retrieve, graph} from './platform.mjs';
import {runAcademic,generate} from './tenant-ai.mjs';
import {checkDraft} from './checks.mjs';
export function createHandler({url,key,allowedEmail,fetcher=fetch,ai=generate}={}){
 return async function(req,res){
 res.setHeader('Cache-Control','no-store'); const send=(s,b)=>res.status(s).json(b);
 if(!url||!key||!allowedEmail)return send(503,{error:'Pilot not configured'});
 if(req.method!=='POST')return send(405,{error:'POST required'});
 const token=req.headers.authorization;if(!/^Bearer [^\s]+$/.test(token||''))return send(401,{error:'Authentication required'});
 const headers={apikey:key,Authorization:token,'Content-Type':'application/json'};
 try{
 const auth=await fetcher(url+'/auth/v1/user',{headers});if(!auth.ok)return send(401,{error:'Invalid session'});const user=await auth.json();if(!user.id||user.email?.toLowerCase()!==allowedEmail.toLowerCase()||!user.email_confirmed_at)return send(403,{error:'Private pilot'});
 const b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!b||JSON.stringify(b).length>100000)return send(400,{error:'Invalid input'});
 const db=async(path,opts={})=>{const r=await fetcher(url+'/rest/v1/academic_records'+path,{...opts,headers:{...headers,...opts.headers}});if(!r.ok)throw Error('Database request failed');return r.status===204?null:r.json()};
 const store={list:()=>db('?select=id,kind,title,text,created&order=created.desc&limit=200'),add:async(w,input)=>{const record=validateRecord(input);await db('',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({...record,owner:user.id})});return record},remove:async(w,id)=>{if(!/^[0-9a-f-]{36}$/i.test(id))throw Error('Invalid ID');await db('?id=eq.'+id,{method:'DELETE',headers:{Prefer:'return=minimal'}})}};
 switch(b.action){case 'list':return send(200,await store.list());case 'add':return send(201,await store.add(user.id,b));case 'remove':await store.remove(user.id,b.id);return send(200,{ok:true});case 'search':return send(200,retrieve(await store.list(),b.query));case 'graph':return send(200,graph(await store.list()));case 'agent':return send(201,await runAcademic(store,user,b,ai));case 'validate':return send(200,await checkDraft(b.kind,b.draft));default:return send(400,{error:'Unknown action'})}
 }catch{return send(400,{error:'Request failed'})}
 };
}
