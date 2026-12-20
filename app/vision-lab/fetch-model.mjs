// Explicit developer-only network action; not run by the app, tests or CI.
import {mkdir,readFile,rename,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {MODEL,verifyWeights} from './pin.mjs';
const folder=fileURLToPath(new URL('./models/',import.meta.url)),path=folder+'u2netp.onnx',temp=path+'.tmp';
await mkdir(folder,{recursive:true});
try{await verifyWeights(await readFile(path));console.log('Pinned weights verified');process.exit(0);}catch(e){if(e.code!=='ENOENT')throw e;}
try{execFileSync('curl',['--fail','--location','--connect-timeout','20','--max-time','180','--output',temp,MODEL.url],{stdio:'inherit'});await verifyWeights(await readFile(temp));await rename(temp,path);console.log('Pinned model downloaded and verified');}finally{await rm(temp,{force:true});}
