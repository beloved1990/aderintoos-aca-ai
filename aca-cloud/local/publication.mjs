import {normalizeDOI,verifyCitation} from './citation.mjs';
const nonempty=x=>typeof x==='string'&&!!x.trim();
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export async function validatePublication(draft,{verify=verifyCitation}={}){
 const errors=[],warnings=[],checks=[];
 if(!draft||!Array.isArray(draft.references)||!Array.isArray(draft.claims)||draft.references.length>50||draft.claims.length>200)return {ok:false,errors:['Invalid or oversized manuscript manifest'],warnings,checks,requiresHumanReview:true};
 const ids=new Set(),dois=new Set(),used=new Set();
 for(const r of draft.references){
  if(!r||!nonempty(r.id)||!nonempty(r.title)||!Number.isInteger(r.year)){errors.push('Invalid reference metadata');continue;}
  if(ids.has(r.id))errors.push('Duplicate reference ID: '+r.id);ids.add(r.id);
  if(!r.doi){warnings.push('No DOI supplied: '+r.id);continue;}
  let doi;try{doi=normalizeDOI(r.doi);}catch{errors.push('Invalid DOI: '+r.id);continue;}
  if(dois.has(doi))errors.push('Duplicate DOI: '+r.id);dois.add(doi);
  try{const m=await verify(doi);if(m.status==='not_found'){errors.push('DOI not found: '+r.id);continue;}
   if(m.status!=='metadata_found'||normalizeDOI(m.doi)!==doi||!nonempty(m.title))throw Error('Unexpected metadata');
   const matches=norm(m.title)===norm(r.title)&&m.year===r.year;
   checks.push({id:r.id,status:matches?'metadata_match':'metadata_mismatch'});
   if(!matches)errors.push('Title or year mismatch: '+r.id);
  }catch{warnings.push('Verification unavailable: '+r.id);}
 }
 for(const c of draft.claims){if(!c||!nonempty(c.text)||!['literature','original_result','proposal'].includes(c.kind)||!Array.isArray(c.references)){errors.push('Invalid claim manifest');continue;}
  for(const id of c.references){if(!ids.has(id))errors.push('Unknown citation: '+String(id));else used.add(id);}
  if(c.kind==='literature'&&!c.references.length)errors.push('Literature claim lacks citation');
  if(c.kind==='original_result'&&!nonempty(c.evidence))errors.push('Original result lacks evidence locator');
 }
 for(const id of ids)if(!used.has(id))warnings.push('Unused reference: '+id);
 return {ok:errors.length===0,errors,warnings,checks,requiresHumanReview:true};
}
