import {readFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import {FIXED_IMAGE as f,fixedPredicate,packageMetadata} from './verify-homolog-image.mjs';import {IMAGE_POLICY as p,bootstrapPredicate} from './homolog-image-policy.mjs';
const clock=1796323000000,make=()=>bootstrapPredicate({imageDigest:f.digest,workflowSha:f.builderSha,buildRun:f.builderRun,buildAttempt:1,now:()=>clock});
test('independent reader reconstructs fixed builder, digest and source instead of trusting downloaded predicate claims',()=>{const v=make();assert.equal(fixedPredicate(v,{now:()=>clock}).production_eligible,false);for(const patch of [{production_eligible:true},{scope:'production'},{builder_revision:'a'.repeat(40)},{artifact_digest:'sha256:'+'b'.repeat(64)},{image_source_sha:'c'.repeat(40)},{source_ci_run_id:1},{extra:true}])assert.throws(()=>fixedPredicate({...v,...patch},{now:()=>clock}),{code:'IMAGE_FIXED_PREDICATE_CHANGED'});});
test('old or future predicates are rejected and metadata diagnostics never include credentials',()=>{assert.throws(()=>fixedPredicate(make(),{now:()=>clock+3600001}),{code:'IMAGE_PREDICATE_EXPIRED'});assert.throws(()=>fixedPredicate(make(),{now:()=>clock-30001}),{code:'IMAGE_PREDICATE_EXPIRED'});assert.deepEqual(packageMetadata({name:'safe',package_type:'container',visibility:'private',token:'secret'}),{name:'safe',type:'container',visibility:'private',owner:null,repository:null});});

test('read-only verifier workflow pins the exact independent subject, builder, source ref and artifact run',()=>{
 const w=readFileSync(new URL('../.github/workflows/verify-homolog-image.yml',import.meta.url),'utf8');
 const expected=[`oci://${p.image}@${f.digest}`,`run-id: ${f.builderRun}`,`@${f.digest}`,`--signer-digest ${f.builderSha}`,`--source-digest ${f.builderSha}`,'--source-ref refs/heads/infra/imagem-homolog','--deny-self-hosted-runners'];
 for(const value of expected)assert.ok(w.includes(value),value);
 assert.ok(!/packages: write|attestations: write|id-token: write|PRIVATE_GHCR_PUBLISH_TOKEN|docker push/.test(w));
});
