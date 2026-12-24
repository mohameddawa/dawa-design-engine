import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
export const assets=['index.html','playground/app.js','playground/model.js','playground/layout.js','playground/styles.css','src/index.js','LICENSE'];
export async function buildPlayground(output=resolve(root,'dist')){
  await mkdir(output,{recursive:true});
  for(const name of assets){
    const dest=join(output,name);
    await mkdir(dirname(dest),{recursive:true});
    await copyFile(join(root,name),dest);
  }
  await writeFile(join(output,'.nojekyll'),'');
  return output;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log('Built static playground:',await buildPlayground());
}
