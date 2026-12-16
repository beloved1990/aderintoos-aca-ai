import assert from 'node:assert/strict';
import {authorized,limiter,audit} from './security.mjs';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const p='long-test-password';assert(authorized('Basic '+Buffer.from('lecturer:'+p).toString('base64'),p));assert(!authorized('Basic '+Buffer.from('lecturer:wrong').toString('base64'),p));assert(!authorized(undefined,p));const limit=limiter(2,100);assert(limit(100));assert(limit(101));assert(!limit(102));assert(limit(200));const d=await mkdtemp(tmpdir()+'/aca-');try{await audit('GET','/api/status?secret=hidden',200,pathToFileURL(d+'/'));const row=JSON.parse(await readFile(d+'/audit.jsonl','utf8'));assert.equal(row.path,'/api/status');assert.equal(row.status,200)}finally{await rm(d,{recursive:true,force:true})}console.log('Security tests passed');
