import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
export const assets=['index.html','playground/app.js','playground/model.js','playground/layout.js','playground/brand.js','playground/projects.js','playground/artboard.js','playground/styles.css','src/index.js','LICENSE','BRAND_ASSETS.md','playground/assets/dawa-studio-mark.webp','playground/assets/dawa-studio-lockup.webp'];
export const versionedAssets=assets.filter(name=>/\.(js|css)$/.test(name));
export async function playgroundRevision(){
  const digest=createHash('sha256');
  for(const name of versionedAssets)digest.update(name+'\0').update(await readFile(join(root,name))).update('\0');
  return 'revision-'+digest.digest('hex').slice(0,16);
}
export async function buildPlayground(output=resolve(root,'dist')){
  await mkdir(output,{recursive:true});
  for(const name of assets){
    const dest=join(output,name);
    await mkdir(dirname(dest),{recursive:true});
    await copyFile(join(root,name),dest);
  }
  // Keep relative module imports intact while preventing old CDN-cached modules
  // from being mixed with a different revision of the HTML.
  const revision=await playgroundRevision();
  for(const name of versionedAssets){
    const dest=join(output,revision,name);
    await mkdir(dirname(dest),{recursive:true});
    await copyFile(join(root,name),dest);
  }
  const html=await readFile(join(root,'index.html'),'utf8');
  await writeFile(join(output,'index.html'),html
    .replace('./playground/app.js','./'+revision+'/playground/app.js')
    .replace('./playground/styles.css','./'+revision+'/playground/styles.css'));
  await writeFile(join(output,'.nojekyll'),'');
  return output;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log('Built static playground:',await buildPlayground());
}
