import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from './cloud.mjs';
import configHandler from './api/config.js';

const ID = '123e4567-e89b-42d3-a456-426614174000';
let calls = [], rows = [], dbStatus = null, deleted = 1;

// Mimics Supabase: PostgREST returns 201 with an EMPTY body for Prefer: return=minimal.
async function fetcher(url, opts){
 calls.push({url, opts});
 if(url.includes('/auth/')){
  if(opts.headers.Authorization === 'Bearer expired') return new Response('{}', {status: 401});
  return Response.json({id: 'user-a', email: opts.headers.Authorization === 'Bearer other' ? 'other@example.com' : 'Pilot@Example.com', email_confirmed_at: 'today'});
 }
 if(dbStatus) return new Response('{}', {status: dbStatus});
 if(opts.method === 'POST') return new Response(null, {status: 201});
 if(opts.method === 'DELETE') return Response.json(deleted ? [{id: ID}] : []);
 return Response.json(rows);
}
let aiImpl = async () => 'Test draft';
const handler = createHandler({url: 'https://example.supabase.co/', key: 'anon', allowedEmail: 'pilot@example.com', fetcher, ai: p => aiImpl(p)});

async function call(body, token = 'Bearer pilot', method = 'POST', h = handler){
 let result;
 const res = {setHeader(){}, status(s){return {json(b){result = {s, b}}}}};
 await h({method, headers: {authorization: token}, body}, res);
 return result;
}
test.beforeEach(() => {calls = []; rows = []; dbStatus = null; deleted = 1; aiImpl = async () => 'Test draft'});

test('unconfigured pilot', async () => assert.equal((await call({action: 'list'}, 'Bearer pilot', 'POST', createHandler({fetcher}))).s, 503));
test('reject missing token', async () => assert.equal((await call({}, '')).s, 401));
test('reject expired token', async () => assert.equal((await call({action: 'list'}, 'Bearer expired')).s, 401));
test('reject other account', async () => assert.equal((await call({action: 'list'}, 'Bearer other')).s, 403));
test('reject GET', async () => assert.equal((await call({}, 'Bearer pilot', 'GET')).s, 405));
test('reject invalid JSON string body', async () => assert.equal((await call('{bad')).s, 400));
test('reject array body', async () => assert.equal((await call([])).s, 400));
test('list forwards user token and strips trailing slash', async () => {
 assert.equal((await call({action: 'list'})).s, 200);
 assert.equal(calls.at(-1).opts.headers.Authorization, 'Bearer pilot');
 assert.ok(calls.at(-1).url.startsWith('https://example.supabase.co/rest/v1/'));
});
test('insert succeeds with empty 201 response and ignores supplied owner', async () => {
 const r = await call({action: 'add', kind: 'memory', title: 'Test', text: 'Evidence', owner: 'other'});
 assert.equal(r.s, 201);
 assert.equal(r.b.title, 'Test');
 assert.equal(JSON.parse(calls.at(-1).opts.body).owner, 'user-a');
});
test('invalid record reports reason', async () => {
 const r = await call({action: 'add', kind: 'bad'});
 assert.equal(r.s, 400);
 assert.equal(r.b.error, 'Invalid record');
});
test('database failure is 502, not a user error', async () => {dbStatus = 500; assert.equal((await call({action: 'list'})).s, 502)});
test('remove valid id', async () => {
 assert.equal((await call({action: 'remove', id: ID})).s, 200);
 assert.match(calls.at(-1).url, /id=eq\./);
});
test('remove missing record is 404', async () => {deleted = 0; assert.equal((await call({action: 'remove', id: ID})).s, 404)});
test('remove rejects injection', async () => assert.equal((await call({action: 'remove', id: ID.slice(0, 35) + '&'})).s, 400));
test('search requires query and ranks matches', async () => {
 assert.equal((await call({action: 'search'})).s, 400);
 rows = [{id: '1', kind: 'memory', title: 'HTML lecture', text: 'semantic markup', created: ''}, {id: '2', kind: 'memory', title: 'Budget', text: 'grant', created: ''}];
 const r = await call({action: 'search', query: 'semantic HTML'});
 assert.deepEqual(r.b.map(x => x.id), ['1']);
});
test('graph', async () => {
 rows = [{id: '1', kind: 'memory', title: 'Thesis plan', text: 'x', created: ''}, {id: '2', kind: 'memory', title: 'Notes', text: 'see thesis plan', created: ''}];
 assert.equal((await call({action: 'graph'})).b.edges.length, 1);
});
test('agent saves draft with memory evidence', async () => {
 rows = [{id: '1', kind: 'memory', title: 'Course', text: 'Year one', created: ''}];
 let prompt;
 aiImpl = async p => {prompt = p; return 'Test draft'};
 const r = await call({action: 'agent', mode: 'lecture', topic: ' HTML ', context: ''});
 assert.equal(r.s, 201);
 assert.equal(r.b.title, 'Draft: HTML');
 assert.match(prompt, /Year one/);
 const body = JSON.parse(calls.at(-1).opts.body);
 assert.equal(body.text, 'Test draft');
 assert.equal(body.kind, 'document');
});
test('agent input errors are reported', async () => {
 const r = await call({action: 'agent', mode: 'lecture', topic: '', context: ''});
 assert.equal(r.s, 400);
 assert.match(r.b.error, /Topic required/);
 assert.equal((await call({action: 'agent', mode: 'nope', topic: 'x', context: ''})).s, 400);
});
test('agent provider failure is 502 and nothing saved', async () => {
 aiImpl = async () => {throw Error('boom')};
 assert.equal((await call({action: 'agent', mode: 'lecture', topic: 'HTML', context: ''})).s, 502);
 assert.ok(!calls.some(c => c.opts.method === 'POST' && c.url.includes('/rest/')));
});
test('agent not configured is 503', async () => {
 aiImpl = async () => {throw Error('AI not configured')};
 assert.equal((await call({action: 'agent', mode: 'lecture', topic: 'HTML', context: ''})).s, 503);
});
test('validation', async () => assert.equal((await call({action: 'validate', kind: 'career', draft: {}})).b.ok, false));
test('unknown action', async () => assert.equal((await call({action: 'nope'})).s, 400));

test('config endpoint', async () => {
 const saved = {...process.env};
 try{
  let result;
  const res = {setHeader(){}, status(s){return {json(b){result = {s, b}}}}};
  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_ANON_KEY;
  configHandler({method: 'GET'}, res); assert.equal(result.s, 503);
  process.env.SUPABASE_URL = 'https://x.supabase.co/'; process.env.SUPABASE_ANON_KEY = 'anon';
  configHandler({method: 'GET'}, res); assert.deepEqual(result, {s: 200, b: {url: 'https://x.supabase.co', key: 'anon'}});
 }finally{process.env = saved}
});
