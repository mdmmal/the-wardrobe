/* Strict parser for the deliberately small valid YAML subset in status.yml.
 * JSON-quoted scalar values avoid colon/comment ambiguity. No dependencies. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'status.yml'), out = join(root, 'STATUS.md');
const states = ['done','src','part','open','ext'];
const fields = ['id','gate','status','evidence','title','note','at','prio'];
const gates = 'ABCDEFGH';
function parse(text) {
  const items = []; let row;
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim() || raw.trimStart().startsWith('#')) continue;
    const m = raw.match(/^(- |  )([a-z]+): (.+)$/);
    const fail = msg => { throw Error('status.yml line '+(index+1)+': '+msg); };
    if (!m || !fields.includes(m[2])) fail('unknown field or format');
    if (m[1] === '- ') {
      if (m[2] !== 'id') fail('item must start with id');
      row = {}; items.push(row);
    }
    if (!row || Object.hasOwn(row,m[2])) fail('duplicate field or missing item');
    let value; try { value = JSON.parse(m[3]); } catch { fail('use a JSON-quoted string'); }
    if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) fail('nonempty single-line string required');
    row[m[2]] = value;
  }
  return items;
}
function validate(items) {
  const seen = new Set(), expected = [7,11,7,10,8,13,5,12];
  for (const i of items) {
    if (!['id','gate','status','evidence','title'].every(k=>i[k])) throw Error('missing required field: '+i.id);
    if (!/^(?:[1-8]|x)\.[1-9]\d*$/.test(i.id) || seen.has(i.id)) throw Error('duplicate/invalid id: '+i.id);
    seen.add(i.id);
    if (!states.includes(i.status) || !/^[VRON](?:\+[VRON])*$/.test(i.evidence)) throw Error('bad status/evidence: '+i.id);
    if (i.status === 'done' && i.evidence === 'N') throw Error('done requires evidence: '+i.id);
    if (i.at && !/^[a-f0-9]{7,40}$/.test(i.at)) throw Error('invalid commit: '+i.id);
    if (i.prio && !/^[1-9]\d*$/.test(i.prio)) throw Error('invalid priority: '+i.id);
    if (i.id.startsWith('x.')) { if (!['P',...gates].includes(i.gate)) throw Error('bad gate: '+i.id); }
    else if (i.gate !== gates[Number(i.id.split('.')[0])-1]) throw Error('id/gate mismatch: '+i.id);
  }
  for (let g=1;g<=8;g++) for(let n=1;n<=expected[g-1];n++)
    if (!seen.has(g+'.'+n)) throw Error('missing original requirement '+g+'.'+n);
  if (items.filter(i=>!i.id.startsWith('x.')).length!==73) throw Error('Expected exactly 73 original work items');
}
const count = list => states.map(s=>list.filter(i=>i.status===s).length);
const row = list => '| '+[...count(list),list.length].join(' | ')+' |';
const label = i => i.status.toUpperCase();
const byId = (a,b) => a.id.localeCompare(b.id,'en',{numeric:true});
function render(items) {
  const work=items.filter(i=>!i.id.startsWith('x.')), process=items.filter(i=>i.id.startsWith('x.'));
  const L=['# Status','',
    '> Generated from `status.yml` by `tools/status.mjs`. Do not edit by hand. Scope and acceptance: [master checklist](docs/34-master-production-checklist.md).',
    '', 'DONE = verified item acceptance; SRC = source-complete, acceptance pending; PART = partial; OPEN = not started; EXT = art branch. V = verified code/test; R = repo-reported; O = owner-run; N = not run.',
    '', 'Counts are **unweighted work items, not product completion**. Baseline audit: b2ffd09; art: b9971ea. No gate is passed by counting checkboxes.',
    '', '## Totals (work items only)', '', '| DONE | SRC | PART | OPEN | EXT | Total |',
    '|---:|---:|---:|---:|---:|---:|',row(work),'','## By gate','','| Gate | DONE | SRC | PART | OPEN | EXT | Total |','|---|---:|---:|---:|---:|---:|---:|'];
  for (const g of gates) L.push('| '+g+' '+row(work.filter(i=>i.gate===g)));
  L.push('','## Next up (by priority)','');
  for (const i of items.filter(i=>i.prio&&i.status!=='done').sort((a,b)=>Number(a.prio)-Number(b.prio)))
    L.push(i.prio+'. **'+i.id+'** ['+label(i)+'] '+i.title+(i.note?' — '+i.note:''));
  L.push('');
  const line=i=>'- '+(i.status==='done'?'[x]':'[ ] **'+label(i)+'**')+' '+i.id+' '+i.title+' `'+i.evidence+'`'+(i.at?' @'+i.at:'')+(i.note?' — '+i.note:'');
  for (const g of gates) L.push('## Gate '+g,'',...work.filter(i=>i.gate===g).sort(byId).map(line),'');
  if(process.length)L.push('## Process and audit additions (x.*)','',...process.sort(byId).map(line),'');
  return L.join('\n');
}
try {
  const items=parse(readFileSync(src,'utf8')); validate(items); const md=render(items);
  if(process.argv.includes('--check')){
    if(!existsSync(out)||readFileSync(out,'utf8')!==md)throw Error('STATUS.md is stale. Run npm run status');
    console.log('Status OK ('+items.length+' items)');
  }else{writeFileSync(out,md);console.log('Generated STATUS.md ('+items.length+' items)');}
}catch(e){console.error(e.message);process.exitCode=1;}
