import assert from 'node:assert/strict';
import {validatePublication} from './publication.mjs';
import {buildPrompt} from './academic.mjs';
const base={references:[{id:'R1',title:'Example study',year:2024,doi:'10.1234/example'}],claims:[{text:'Example claim',kind:'literature',references:['R1']}]};
const verify=async doi=>({status:'metadata_found',doi,title:'Example study',year:2024});
const cases=[['valid manifest',()=>{},true],['wrong title',d=>d.references[0].title='Other',false],['wrong year',d=>d.references[0].year=2020,false],['unknown citation',d=>d.claims[0].references=['R2'],false],['uncited literature claim',d=>d.claims[0].references=[],false],['duplicate reference',d=>d.references.push({...d.references[0]}),false],['duplicate DOI',d=>d.references.push({...d.references[0],id:'R2'}),false],['invalid DOI',d=>d.references[0].doi='bad',false],['unsupported result',d=>d.claims[0].kind='original_result',false],['result with evidence locator',d=>{d.claims[0].kind='original_result';d.claims[0].evidence='Table 1'},true],['null reference',d=>d.references[0]=null,false],['null claim',d=>d.claims[0]=null,false]];
for(const [name,change,ok] of cases){const d=structuredClone(base);change(d);assert.equal((await validatePublication(d,{verify})).ok,ok,name);console.log('PASS',name)}
assert.equal((await validatePublication(base,{verify:async()=>({status:'not_found'})})).ok,false);console.log('PASS missing DOI');
const unavailable=await validatePublication(base,{verify:async()=>{throw Error('offline')}});assert.equal(unavailable.checks.length,0);assert.equal(unavailable.warnings.length,1);console.log('PASS unavailable verification warning');
for(const mode of ['manuscript','journal','references','reviewer']){assert.match(buildPrompt({mode,topic:'Example',context:''}),/human review/);console.log('PASS publication prompt',mode)}
