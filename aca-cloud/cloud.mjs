import {validateRecord, retrieve, graph} from './platform.mjs';
import {buildPrompt} from './academic.mjs';
import {runAcademic, generate} from './tenant-ai.mjs';
import {checkDraft} from './checks.mjs';

const MAX_BODY = 100000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// An error whose message is safe to show to the signed-in pilot user.
class ApiError extends Error {
 constructor(status, message){super(message);this.status = status}
}
const badInput = fn => {try{return fn()}catch(e){throw new ApiError(400, e.message)}};

async function readJson(r){
 // PostgREST answers 201 with an empty body for Prefer: return=minimal, so never assume JSON.
 const text = await r.text();
 if(!text) return null;
 try{return JSON.parse(text)}catch{throw new ApiError(502, 'Unexpected database response')}
}

export function createHandler({url, key, allowedEmail, fetcher = fetch, ai = generate} = {}){
 url = String(url || '').replace(/\/+$/, '');
 return async function(req, res){
  res.setHeader('Cache-Control', 'no-store');
  const send = (s, b) => res.status(s).json(b);
  if(!url || !key || !allowedEmail) return send(503, {error: 'Pilot not configured'});
  if(req.method !== 'POST') {res.setHeader('Allow', 'POST'); return send(405, {error: 'POST required'})}
  const token = req.headers.authorization;
  if(!/^Bearer [^\s]+$/.test(token || '')) return send(401, {error: 'Authentication required'});
  const headers = {apikey: key, Authorization: token, 'Content-Type': 'application/json'};
  try{
   let auth;
   try{auth = await fetcher(url + '/auth/v1/user', {headers, signal: AbortSignal.timeout(10000)})}
   catch{throw new ApiError(502, 'Authentication service unavailable')}
   if(!auth.ok) return send(401, {error: 'Invalid or expired session'});
   const user = await auth.json();
   if(!user?.id || typeof user.email !== 'string' || user.email.toLowerCase() !== allowedEmail.toLowerCase() || !user.email_confirmed_at)
    return send(403, {error: 'Private pilot'});

   let b = req.body;
   if(typeof b === 'string') b = badInput(() => JSON.parse(b));
   if(!b || typeof b !== 'object' || Array.isArray(b) || JSON.stringify(b).length > MAX_BODY)
    return send(400, {error: 'Invalid input'});

   const db = async (path, opts = {}) => {
    let r;
    try{r = await fetcher(url + '/rest/v1/academic_records' + path, {...opts, headers: {...headers, ...opts.headers}, signal: AbortSignal.timeout(15000)})}
    catch{throw new ApiError(502, 'Database unavailable')}
    if(r.status === 401) throw new ApiError(401, 'Invalid or expired session');
    if(!r.ok) throw new ApiError(502, 'Database request failed');
    return readJson(r);
   };
   const store = {
    list: async () => (await db('?select=id,kind,title,text,created&order=created.desc&limit=200')) || [],
    add: async (_owner, input) => {
     const record = badInput(() => validateRecord(input));
     await db('', {method: 'POST', headers: {Prefer: 'return=minimal'}, body: JSON.stringify({...record, owner: user.id})});
     return record;
    },
    remove: async (_owner, id) => {
     if(typeof id !== 'string' || !UUID.test(id)) throw new ApiError(400, 'Invalid ID');
     const rows = await db('?id=eq.' + id + '&select=id', {method: 'DELETE', headers: {Prefer: 'return=representation'}});
     if(!Array.isArray(rows) || !rows.length) throw new ApiError(404, 'Record not found');
    }
   };

   switch(b.action){
    case 'list': return send(200, await store.list());
    case 'add': return send(201, await store.add(user.id, b));
    case 'remove': await store.remove(user.id, b.id); return send(200, {ok: true});
    case 'search':
     if(typeof b.query !== 'string' || !b.query.trim() || b.query.length > 2000) return send(400, {error: 'Enter a search query of 1-2000 characters'});
     return send(200, retrieve(await store.list(), b.query));
    case 'graph': return send(200, graph(await store.list()));
    case 'agent': {
     badInput(() => buildPrompt(b));
     const wrappedAi = async prompt => {
      let text;
      try{text = await ai(prompt)}
      catch(e){
       if(e?.message === 'AI not configured') throw new ApiError(503, 'AI not configured');
       throw new ApiError(502, 'AI request failed');
      }
      if(typeof text !== 'string' || !text.trim() || text.length > 50000) throw new ApiError(502, 'AI returned no usable draft');
      return text;
     };
     return send(201, await runAcademic(store, user, b, wrappedAi));
    }
    case 'validate': return send(200, await checkDraft(b.kind, b.draft));
    default: return send(400, {error: 'Unknown action'});
   }
  }catch(e){
   if(e instanceof ApiError) return send(e.status, {error: e.message});
   console.error('ACA request failed:', e?.message);
   return send(500, {error: 'Request failed'});
  }
 };
}
