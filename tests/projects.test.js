import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT } from '../playground/model.js';
import { PROJECTS_KEY,MAX_PROJECTS,createProject,encodeProject,decodeProject,readProjects,addProject,removeProject } from '../playground/projects.js';

const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('project snapshot round-trip including brand brief, RTL and layout',()=>{
 const p=createProject('  Cairo concept  ',{...DEFAULT,lang:'ar',direction:'rtl',layout:{...DEFAULT.layout,columns:8}},{name:'هوية',description:'<script>sample</script>'});
 assert.equal(p.name,'Cairo concept');assert.deepEqual(decodeProject(encodeProject(p)),p);
 assert.equal(p.state.layout.columns,8);assert.equal(p.brief.description,'<script>sample</script>');
});
test('rejects malformed, oversized, non-canonical and unknown-version imports',()=>{
 const p=createProject('Sample',DEFAULT,{});
 const valid=JSON.parse(encodeProject(p));
 for(const raw of ['null','{','x'.repeat(17000),JSON.stringify({...valid,version:2}),JSON.stringify({...valid,project:{...p,state:{...p.state,base:999}}}),JSON.stringify({...valid,project:{...p,brief:{...p.brief,name:123}}}),JSON.stringify({...valid,project:{...p,extra:'x'}}),JSON.stringify({...valid,project:{...p,name:' '}})]){
   assert.throws(()=>decodeProject(raw));
 }
});
test('library adds without overwriting, rejects capacity and preserves corrupt data',()=>{
 const s=storage(),p=createProject('First',DEFAULT,{name:'Brief'});assert.deepEqual(readProjects(s),[]);
 addProject(s,p);assert.deepEqual(readProjects(s),[p]);
 assert.throws(()=>addProject(s,p),/duplicate/);
 for(let i=1;i<MAX_PROJECTS;i++)addProject(s,createProject('Project '+i,DEFAULT,{}));
 const before=s.getItem(PROJECTS_KEY);
 assert.throws(()=>addProject(s,createProject('Overflow',DEFAULT,{})),/limit/);
 assert.equal(s.getItem(PROJECTS_KEY),before);
 removeProject(s,'First');assert.equal(readProjects(s).length,MAX_PROJECTS-1);
 s.setItem(PROJECTS_KEY,'broken');assert.throws(()=>addProject(s,p));assert.equal(s.getItem(PROJECTS_KEY),'broken');
});
