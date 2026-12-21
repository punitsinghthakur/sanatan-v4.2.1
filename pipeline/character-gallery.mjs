import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import {mkdirSync,statSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {scanAssets} from './assets.mjs';
const {catalog,manifest}=scanAssets();
const count=Object.keys(catalog.characters).length-1+catalog.deviPresets.length+Object.keys(manifest.characters).length;
const pages=Math.ceil(count/30);
mkdirSync('out/gallery',{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const composition=await selectComposition({serveUrl,id:'CharacterGallery'});
for(let page=0;page<pages;page++){
 const output='out/gallery/characters-'+String(page+1).padStart(2,'0')+'.png';
 await renderStill({composition,serveUrl,inputProps:{page},output,frame:20,imageFormat:'png'});
 if(statSync(output).size<12000)throw Error('Empty gallery: '+output);
 console.log(output);
}
const names=Object.entries(manifest.characters).map(([id,c])=>[id,(c.def??c).name,(c.def??c).category].join('\t'));
writeFileSync('out/gallery/characters.tsv',['id\tname\tcategory',...Object.entries(catalog.characters).filter(([id])=>id!=='devi').map(([id,c])=>id+'\t'+c.desc+'\tमूल'),...catalog.deviPresets.map(p=>'devi:'+p+'\t'+p+'\tदेवी'),...names].join('\n'));
console.log('Gallery complete', count, pages);
