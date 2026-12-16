import {createEngine} from './orchestration.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const path=await mkdtemp(tmpdir()+'/aca-');const dir=pathToFileURL(path+'/');let count=0;const agent=async p=>{count++;if(count===2)throw Error('mock failure');return {answer:p,trace:[]}};try{let e=createEngine(agent,dir);let j=await e.act({action:'create',plan:'research',goal:'Test'});assert.equal(count,0);j=await e.act({action:'run',id:j.id});assert.equal(j.status,'failed');assert.equal(j.results.length,1);e=createEngine(agent,dir);j=await e.act({action:'run',id:j.id});assert.equal(j.results.length,3);assert.equal(j.status,'awaiting review');assert.match(j.results[1].answer,/Prior agent drafts/);j=await e.act({action:'accept',id:j.id});assert.equal(j.status,'accepted');await e.act({action:'delete',id:j.id});assert.equal((await e.list()).length,0);console.log('Workflow approval, failure, persistence, resume, review and deletion passed')}finally{await rm(path,{recursive:true,force:true})}
