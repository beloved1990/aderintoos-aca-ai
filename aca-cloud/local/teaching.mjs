// Deterministic checks for structured assessment drafts; not a subject-matter grader.
export function validateAssessment(draft){
 const errors=[]; const warnings=[];
 if(!draft || typeof draft!=='object') return {ok:false,errors:['Assessment object required'],warnings,total:0};
 const {targetMarks, outcomes, questions}=draft;
 if(!Number.isSafeInteger(targetMarks)||targetMarks<=0) errors.push('Invalid target marks');
 const ids=new Set();
 if(!Array.isArray(outcomes)||!outcomes.length) errors.push('Learning outcomes required');
 else for(const o of outcomes){if(typeof o!=='string'||!o.trim()||ids.has(o)) errors.push('Invalid or duplicate outcome ID');else ids.add(o);}
 let total=0; const seen=new Set(), covered=new Set();
 if(!Array.isArray(questions)||!questions.length) errors.push('Questions required');
 else for(const [i,q] of questions.entries()){
 const p=`Question ${i+1}`;
 if(!q||typeof q!=='object'){errors.push(`${p}: invalid question`);continue;}
 if(typeof q.id!=='string'||!q.id.trim()||seen.has(q.id)) errors.push(`${p}: invalid or duplicate ID`);else seen.add(q.id);
 if(typeof q.text!=='string'||!q.text.trim()) errors.push(`${p}: missing question text`);
 if(!Number.isSafeInteger(q.marks)||q.marks<=0) errors.push(`${p}: invalid marks`);else total+=q.marks;
 if(!Array.isArray(q.outcomes)||!q.outcomes.length||q.outcomes.some(x=>!ids.has(x))) errors.push(`${p}: invalid outcome mapping`);else q.outcomes.forEach(x=>covered.add(x));
 if(!['remember','understand','apply','analyze','evaluate','create'].includes(q.bloom)) errors.push(`${p}: invalid Bloom label`);
 if(typeof q.answer!=='string'||!q.answer.trim()) errors.push(`${p}: missing answer key`);
 if(!Array.isArray(q.rubric)||!q.rubric.length||q.rubric.some(r=>!r||typeof r.criterion!=='string'||!r.criterion.trim()||!Number.isSafeInteger(r.marks)||r.marks<=0)) errors.push(`${p}: invalid rubric`);
 else if(q.rubric.reduce((s,r)=>s+r.marks,0)!==q.marks) errors.push(`${p}: rubric marks mismatch`);
 }
 if(total!==targetMarks) errors.push('Total marks mismatch');
 for(const id of ids) if(!covered.has(id)) warnings.push(`Unassessed outcome: ${id}`);
 return {ok:errors.length===0,errors,warnings,total};
}
