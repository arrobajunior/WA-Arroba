import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {EDITABLE,jobId,sha,error} from './policy.mjs';
const run=promisify(execFile);
export async function verifyCandidateScope({revision,branch,cwd,git=async args=>(await run('git',args,{cwd,maxBuffer:1048576,encoding:'utf8',timeout:10000})).stdout}={}){
 if(!sha(revision)||!/^automation\/candidate\/[a-f0-9]{24}$/.test(branch||'')||!jobId(branch.split('/').at(-1)))throw error('CANDIDATE_SCOPE_INVALID');
 const parents=(await git(['rev-list','--parents','-n','1',revision])).trim().split(/\s+/);if(parents.length!==2||parents[0]!==revision||!sha(parents[1]))throw error('CANDIDATE_PARENT_INVALID');
 const raw=await git(['diff','--name-status','-z',parents[1],revision]);const parts=raw.split('\0');if(parts.pop()!==''||parts.length<2||parts.length>EDITABLE.length*2||parts.length%2)throw error('CANDIDATE_SCOPE_INVALID');
 const files=[];let bytes=0;for(let i=0;i<parts.length;i+=2){const [status,path]=parts.slice(i,i+2);if(status!=='M'||!EDITABLE.includes(path)||files.includes(path))throw error('CANDIDATE_SCOPE_INVALID');
  const entry=(await git(['ls-tree',revision,'--',path])).trim();if(!entry.startsWith('100644 blob ')||!entry.endsWith('\t'+path))throw error('CANDIDATE_FILE_INVALID');
  const size=Number((await git(['cat-file','-s',revision+':'+path])).trim());if(!Number.isSafeInteger(size)||size<1||size>100000||(bytes+=size)>180000)throw error('CANDIDATE_FILE_INVALID');files.push(path);
 }
 return {mode:'candidate_scope',revision,base_sha:parents[1],branch,files};
}
