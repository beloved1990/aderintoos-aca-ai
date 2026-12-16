import assert from 'node:assert/strict';
import {modes,buildPrompt} from './academic.mjs';
import {runAcademic} from './tenant-ai.mjs';
import {discover} from './research.mjs';
import {createStore} from './platform.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const path=await mkdtemp(join(tmpdir(),'aca-validation-'));const dir=pathToFileURL(path+'/');
try{
 const store=await createStore(dir,''); const user={id:'lecturerA'};
 await store.add(user.id,{kind:'memory',title:'Academic evidence',text:'Synthetic evidence A'});
 await store.add('lecturerB',{kind:'memory',title:'Other account',text:'Synthetic evidence B'});
 for(const mode of Object.keys(modes)){
 const body={mode,topic:'Synthetic academic topic',context:'Synthetic context'};
 const draft=await runAcademic(store,user,body,async p=>{assert.ok(p.includes(modes[mode]));assert.ok(p.includes('Synthetic evidence A'));assert.ok(!p.includes('Synthetic evidence B'));return 'Simulated draft '+mode});assert.equal(draft.text,'Simulated draft '+mode);console.log('PASS workflow '+mode);
 }
 for(const body of [{mode:'invalid',topic:'x',context:''},{mode:'lecture',topic:'',context:''},{mode:'lecture',topic:'x',context:'x'.repeat(12001)}])assert.throws(()=>buildPrompt(body));
 const before=(await store.list(user.id)).length;
 for(const ai of [async()=>{throw Error('Provider unavailable')},async()=>'',async()=>null])await assert.rejects(runAcademic(store,user,{mode:'lecture',topic:'x',context:''},ai));
 assert.equal((await store.list(user.id)).length,before);console.log('PASS invalid inputs and provider failures do not save drafts');
 const reopened=await createStore(dir,'');assert.equal((await reopened.list(user.id)).length,22);assert.equal((await reopened.list('lecturerB')).length,1);console.log('PASS persisted records after reopening');
 const papers=await discover('education',async()=>({ok:true,json:async()=>({results:[{display_name:'Synthetic paper',abstract_inverted_index:{world:[1],Hello:[0]}}]})}));assert.equal(papers[0].abstract,'Hello world');await assert.rejects(discover('education',async()=>({ok:false,status:503})));console.log('PASS mocked scholarly discovery and provider error');
}finally{await rm(path,{recursive:true,force:true})}
