import {cp,mkdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
const [action,target]=process.argv.slice(2);if(!['backup','restore'].includes(action)||!target)throw Error('Usage: node backup.mjs backup|restore DIRECTORY (stop server first)');
const data=new URL('./data/',import.meta.url);const dest=resolve(target);const {fileURLToPath}=await import('node:url');const local=resolve(fileURLToPath(data));if(dest===local||dest.startsWith(local+'/')||local.startsWith(dest+'/'))throw Error('Choose a separate directory');
const source=action==='backup'?local:dest, output=action==='backup'?dest:local;
if(!(await stat(source)).isDirectory())throw Error('Source must be a directory');await mkdir(output,{recursive:false,mode:0o700});await cp(source,output,{recursive:true,errorOnExist:true,force:false});console.log('Copied server data to '+output);
