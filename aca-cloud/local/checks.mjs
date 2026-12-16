import {validateAssessment} from './teaching.mjs';
import {validatePublication} from './publication.mjs';
const text=x=>typeof x==='string'&&!!x.trim();
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export async function checkDraft(kind,b,options={}){
 if(kind==='teaching')return {...validateAssessment(b),requiresHumanReview:true};
 if(kind==='publication')return validatePublication(b,options);
 const errors=[],warnings=[],checks=[];
 const result=()=>({ok:!errors.length,errors,warnings,checks,requiresHumanReview:true});
 if(!b||typeof b!=='object'||Array.isArray(b)){errors.push('Object required');return result()}
 if(kind==='career'){
 if(!text(b.policySource))errors.push('Institutional policy source required');
 if(!Array.isArray(b.criteria)||!b.criteria.length||b.criteria.length>100)errors.push('Supply 1-100 criteria');
 else for(const c of b.criteria){if(!c||!text(c.name)||!Number.isFinite(c.minimum)||c.minimum<0){errors.push('Invalid numeric criterion');continue}const known=Number.isFinite(c.actual)&&c.actual>=0&&text(c.evidence);checks.push({criterion:c.name,status:!known?'unknown':c.actual>=c.minimum?'met':'not_met'});if(!known)warnings.push('Missing evidence: '+c.name)}
 }else if(kind==='funding'){
 if(!text(b.callSource))errors.push('Call source required');if(!date(b.deadline)||!date(b.asOf))errors.push('Valid deadline and assessment date required');else if(b.deadline<b.asOf)errors.push('Deadline passed');
 if(!['eligible','ineligible','unknown'].includes(b.eligibility))errors.push('Eligibility status required');else if(b.eligibility!=='eligible'||!text(b.eligibilityEvidence))warnings.push('Eligibility not established');
 if(!Array.isArray(b.costs)||!b.costs.length||b.costs.length>100||!b.costs.every(c=>c&&text(c.name)&&Number.isSafeInteger(c.amountMinor)&&c.amountMinor>=0)||!Number.isSafeInteger(b.limitMinor)||b.limitMinor<0||!text(b.currency))errors.push('Invalid budget');else {const total=b.costs.reduce((n,c)=>n+BigInt(c.amountMinor),0n);checks.push({totalMinor:String(total)});if(total>BigInt(b.limitMinor))errors.push('Budget exceeds limit')}
 }else if(kind==='supervision'||kind==='administration'){
 if(kind==='supervision'&&b.anonymised!==true)errors.push('Confirm anonymisation before review');
 if(!Array.isArray(b.tasks)||!b.tasks.length||b.tasks.length>100)errors.push('Supply 1-100 tasks');else {const ids=new Set();for(const t of b.tasks){if(!t||!text(t.id)||!text(t.title)||!text(t.owner)||!date(t.due)){errors.push('Task requires ID, title, owner and valid due date');continue}if(ids.has(t.id))errors.push('Duplicate task ID');ids.add(t.id);if(t.status==='completed'&&!text(t.evidence))errors.push('Completion lacks evidence: '+t.id)}}
 }else if(kind==='quality'){
 if(!Array.isArray(b.findings)||!b.findings.length||b.findings.length>100)errors.push('Review findings required');else for(const f of b.findings){if(!f||!text(f.description)||!['critical','major','minor'].includes(f.severity)||!['open','resolved'].includes(f.status)){errors.push('Invalid finding');continue}if(f.status==='resolved'&&!text(f.evidence))errors.push('Resolution lacks evidence');if(f.status==='open'&&f.severity!=='minor')errors.push('Unresolved '+f.severity+' finding');}
 }else errors.push('Unknown validation type');
 return result();
}
