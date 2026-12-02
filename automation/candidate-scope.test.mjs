import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyCandidateScope} from './candidate-scope.mjs';
import {mkdtemp,writeFile,mkdir,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const head='a'.repeat(40),base='b'.repeat(40),branch='automation/candidate/'+'c'.repeat(24),file='postgres/transport.mjs';
const git=(changes='M\0'+file+'\0',{parents=head+' '+base,mode='100644',size='10'}={})=>async args=>args[0]==='rev-list'?parents:args[0]==='diff'?changes:args[0]==='ls-tree'?mode+' blob '+'d'.repeat(40)+'\t'+args.at(-1):size;
test('candidate scope admits exactly one parent, a generated branch, regular modified allowlisted files and bounded sizes',async()=>{
 const r=await verifyCandidateScope({revision:head,branch,git:git()});assert.deepEqual(r.files,[file]);assert.equal(r.base_sha,base);
 for(const changes of ['M\0.github/workflows/pwn.yml\0','M\0package.json\0','M\0../auth.mjs\0','A\0'+file+'\0','D\0'+file+'\0','R100\0x\0'+file+'\0','M\0'+file+'\0M\0'+file+'\0',''])await assert.rejects(verifyCandidateScope({revision:head,branch,git:git(changes)}));
 for(const opts of [{mode:'120000'},{size:'100001'},{parents:head+' '+base+' '+'d'.repeat(40)}])await assert.rejects(verifyCandidateScope({revision:head,branch,git:git(undefined,opts)}));
 for(const bad of ['main','automation/candidate/../main','automation/candidate/'+ 'x'.repeat(24)])await assert.rejects(verifyCandidateScope({revision:head,branch:bad,git:git()}));
});
test('scope gate checks actual Git objects and refuses added files and symbolic links',async t=>{
 const cwd=await mkdtemp(join(tmpdir(),'wa-candidate-scope-'));t.after(()=>rm(cwd,{recursive:true,force:true}));const exec=promisify(execFile);
 const git=async(...args)=>(await exec('git',args,{cwd,env:{PATH:process.env.PATH,HOME:cwd,GIT_CONFIG_NOSYSTEM:'1'}})).stdout.trim();
 await git('init','-q');await git('config','user.email','synthetic@example.invalid');await git('config','user.name','Synthetic test');
 await mkdir(join(cwd,'postgres'));await writeFile(join(cwd,file),'base');await git('add','.');await git('commit','-qm','base');
 await writeFile(join(cwd,file),'candidate');await git('commit','-qam','candidate');const revision=await git('rev-parse','HEAD');
 assert.deepEqual((await verifyCandidateScope({cwd,revision,branch})).files,[file]);
 await git('reset','--hard','HEAD~1');await writeFile(join(cwd,'package.json'),'{}');await git('add','.');await git('commit','-qm','outside scope');
 await assert.rejects(verifyCandidateScope({cwd,revision:await git('rev-parse','HEAD'),branch}));
 await git('reset','--hard','HEAD~1');await rm(join(cwd,file));await symlink('../package.json',join(cwd,file));await git('add','.');await git('commit','-qm','symbolic link');
 await assert.rejects(verifyCandidateScope({cwd,revision:await git('rev-parse','HEAD'),branch}));
});
