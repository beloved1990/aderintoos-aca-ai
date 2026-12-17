const $ = id => document.getElementById(id);
let token = '', epoch = 0, config = null;

const MODES = 'grant funding conference collaboration proposalreview thesisreview supervisionplan meeting promotion cv careerplan annual development lecture curriculum lesson exam manuscript journal references reviewer'.split(' ');
const EXAMPLES = {
 teaching: {targetMarks: 10, outcomes: ['LO1'], questions: [{id: 'Q1', text: 'Explain the purpose of semantic HTML.', marks: 10, outcomes: ['LO1'], bloom: 'understand', answer: 'Semantic elements describe meaning and improve accessibility.', rubric: [{criterion: 'Definition', marks: 4}, {criterion: 'Accessibility example', marks: 6}]}]},
 publication: {references: [{id: 'R1', title: 'Synthetic study title', year: 2024}], claims: [{text: 'Synthetic literature claim', kind: 'literature', references: ['R1']}]},
 career: {policySource: 'Synthetic policy', criteria: [{name: 'Papers', minimum: 5, actual: 4, evidence: 'Synthetic CV'}]},
 funding: {callSource: 'Synthetic call', deadline: '2027-01-01', asOf: new Date().toISOString().slice(0, 10), eligibility: 'eligible', eligibilityEvidence: 'Synthetic call', currency: 'NGN', limitMinor: 1000, costs: [{name: 'Materials', amountMinor: 900}]},
 supervision: {anonymised: true, tasks: [{id: '1', title: 'Review chapter draft', owner: 'Lecturer', due: '2027-01-01'}]},
 administration: {tasks: [{id: '1', title: 'Submit course report', owner: 'Lecturer', due: '2027-01-01'}]},
 quality: {findings: [{description: 'Missing evidence', severity: 'critical', status: 'open'}]}
};

for(const m of MODES) $('mode').add(new Option(m, m));
for(const k of Object.keys(EXAMPLES)) $('kind').add(new Option(k, k));

function status(text, error = false){$('status').textContent = text; $('status').classList.toggle('error', error)}

class SessionExpired extends Error {}

async function api(body){
 const r = await fetch('/api/academic', {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + token}, body: JSON.stringify(body)});
 const data = await r.json().catch(() => ({}));
 if(r.status === 401) throw new SessionExpired('Session expired. Please sign in again.');
 if(!r.ok) throw Error(data.error || 'Request failed (HTTP ' + r.status + ')');
 return data;
}

function showLogin(){
 token = ''; epoch++;
 $('workspace').hidden = true; $('login').hidden = false;
 for(const id of ['records', 'draft', 'checkOutput', 'identity', 'recordsInfo']) $(id).textContent = '';
 for(const id of ['draft', 'checkOutput']) $(id).hidden = true;
 for(const id of ['topic', 'context', 'title', 'memory', 'manifest', 'query', 'password']) $(id).value = '';
}

function bind(id, fn, event = 'click'){
 const el = $(id), button = el.tagName === 'FORM' ? el.querySelector('button[type=submit]') : el;
 el.addEventListener(event, async ev => {
  ev.preventDefault();
  const e = epoch; button.disabled = true; status('Working…');
  try{const msg = await fn(); if(e === epoch) status(msg || 'Done')}
  catch(err){
   if(err instanceof SessionExpired){showLogin(); status(err.message, true)}
   else if(e === epoch) status(err.message, true);
  }
  finally{button.disabled = false}
 });
}

function renderRecords(rows, info){
 $('records').replaceChildren();
 $('recordsInfo').textContent = info;
 for(const r of rows){
  const d = document.createElement('details'), s = document.createElement('summary'), small = document.createElement('small'), p = document.createElement('pre'), del = document.createElement('button');
  s.textContent = r.title;
  small.textContent = r.kind + (r.created ? ' · ' + new Date(r.created).toLocaleString() : '');
  s.append(small);
  p.textContent = r.text;
  del.type = 'button'; del.className = 'danger'; del.textContent = 'Delete';
  del.onclick = async () => {
   if(!confirm('Delete "' + r.title + '"? This cannot be undone.')) return;
   const e = epoch; del.disabled = true;
   try{await api({action: 'remove', id: r.id}); if(e === epoch){d.remove(); status('Record deleted')}}
   catch(err){if(err instanceof SessionExpired){showLogin(); status(err.message, true)} else if(e === epoch){del.disabled = false; status(err.message, true)}}
  };
  d.append(s, p, del);
  $('records').append(d);
 }
}

async function refresh(){
 const e = epoch;
 const rows = await api({action: 'list'});
 if(e === epoch) renderRecords(rows, rows.length ? 'Latest ' + rows.length + ' record(s), newest first (maximum 200).' : 'No records yet.');
}

bind('login', async () => {
 if(!config) throw Error('Pilot configuration unavailable. Reload the page.');
 const r = await fetch(config.url + '/auth/v1/token?grant_type=password', {method: 'POST', headers: {apikey: config.key, 'Content-Type': 'application/json'}, body: JSON.stringify({email: $('email').value.trim(), password: $('password').value})});
 $('password').value = '';
 if(!r.ok) throw Error('Sign in failed. Check your email and password.');
 const session = await r.json();
 token = session.access_token;
 try{await refresh()}catch(e){token = ''; throw e}
 $('identity').textContent = session.user?.email || '';
 $('login').hidden = true; $('workspace').hidden = false;
 return 'Signed in';
}, 'submit');

$('logout').addEventListener('click', () => {
 const old = token;
 showLogin();
 status('Signed out');
 fetch(config.url + '/auth/v1/logout', {method: 'POST', headers: {apikey: config.key, Authorization: 'Bearer ' + old}}).catch(() => {});
});

bind('refresh', async () => {$('query').value = ''; await refresh(); return 'Records refreshed'});

bind('search', async () => {
 const q = $('query').value.trim();
 if(!q){await refresh(); return 'Records refreshed'}
 const e = epoch;
 const rows = await api({action: 'search', query: q});
 if(e === epoch) renderRecords(rows, rows.length ? 'Top ' + rows.length + ' keyword match(es) among the latest 200 records.' : 'No matching records.');
 return 'Search complete';
});

bind('save', async () => {
 await api({action: 'add', kind: 'memory', title: $('title').value, text: $('memory').value});
 $('title').value = ''; $('memory').value = '';
 await refresh();
 return 'Memory saved';
});

bind('generate', async () => {
 const e = epoch;
 const r = await api({action: 'agent', mode: $('mode').value, topic: $('topic').value, context: $('context').value});
 if(e !== epoch) return;
 $('draft').textContent = r.text; $('draft').hidden = false;
 await refresh();
 return 'Draft generated and saved as "' + r.title + '". Review it before use.';
});

bind('example', async () => {$('manifest').value = JSON.stringify(EXAMPLES[$('kind').value], null, 2); return 'Example inserted (synthetic data)'});

bind('validate', async () => {
 let draft;
 try{draft = JSON.parse($('manifest').value)}catch{throw Error('Manifest is not valid JSON')}
 const e = epoch;
 const r = await api({action: 'validate', kind: $('kind').value, draft});
 if(e !== epoch) return;
 $('checkOutput').textContent = JSON.stringify(r, null, 2); $('checkOutput').hidden = false;
 return r.ok ? 'Structural checks passed; human review still required.' : 'Checks found ' + r.errors.length + ' error(s).';
});

try{
 const r = await fetch('/api/config');
 const c = await r.json().catch(() => ({}));
 if(!r.ok || !c.url || !c.key) throw Error(c.error || 'Pilot not configured');
 config = c;
 $('login').hidden = false;
}catch(e){
 status('Cannot load pilot configuration: ' + e.message + '. Check the Vercel environment variables.', true);
}
