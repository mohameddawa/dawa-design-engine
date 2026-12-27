import { normalise } from './model.js';
import { normaliseBrief } from './brand.js';

export const PROJECTS_KEY='dawa-projects-v1';
export const MAX_PROJECTS=20;
export const MAX_BACKUP_BYTES=16384;
const MAX_COLLECTION_BYTES=MAX_PROJECTS*MAX_BACKUP_BYTES;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const same=(a,b)=>{
  if(!record(a)||!record(b))return a===b;
  const keys=Object.keys(b);
  return Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k)&&same(a[k],b[k]));
};
export function createProject(name,state,brief){
  if(typeof name!=='string'||!name.trim()||name.trim().length>80)throw new Error('name');
  return {name:name.trim(),state:normalise(state),brief:normaliseBrief(brief)};
}
function validateProject(value){
  if(!record(value))throw new Error('format');
  const clean=createProject(value.name,value.state,value.brief);
  if(!same(value,clean))throw new Error('format');
  return clean;
}
export function encodeProject(project){
  return JSON.stringify({format:'dawa-project',version:1,project:validateProject(project)},null,2);
}
export function decodeProject(raw){
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)throw new Error('format');
  const value=JSON.parse(raw);
  if(!record(value)||value.format!=='dawa-project'||value.version!==1||Object.keys(value).length!==3)throw new Error('format');
  return validateProject(value.project);
}
export function readProjects(storage){
  const raw=storage.getItem(PROJECTS_KEY);
  if(raw===null)return [];
  if(raw.length>MAX_COLLECTION_BYTES)throw new Error('format');
  const parsed=JSON.parse(raw);
  if(!Array.isArray(parsed)||parsed.length>MAX_PROJECTS)throw new Error('format');
  const projects=parsed.map(validateProject);
  if(new Set(projects.map(p=>p.name)).size!==projects.length)throw new Error('format');
  return projects;
}
export function addProject(storage,project){
  const item=validateProject(project),projects=readProjects(storage);
  if(projects.some(p=>p.name===item.name))throw new Error('duplicate');
  if(projects.length>=MAX_PROJECTS)throw new Error('limit');
  const next=[...projects,item];
  storage.setItem(PROJECTS_KEY,JSON.stringify(next));
  return next;
}
export function removeProject(storage,name){
  const projects=readProjects(storage);
  const next=projects.filter(p=>p.name!==name);
  if(next.length===projects.length)throw new Error('missing');
  storage.setItem(PROJECTS_KEY,JSON.stringify(next));
  return next;
}
