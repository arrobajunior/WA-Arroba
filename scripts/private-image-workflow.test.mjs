import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const workflow=()=>readFileSync(new URL('../.github/workflows/homolog-image.yml',import.meta.url),'utf8');
function steps(text){return text.split(/\n      - /).slice(1);}
test('registry publication never uses the auto-linking GitHub credential and validates the package-only token first',()=>{
 const w=workflow(),list=steps(w),login=list.find(s=>s.includes('uses: docker/login-action@'));
 assert.ok(login.includes('password: ${{ secrets.PRIVATE_GHCR_PUBLISH_TOKEN }}'));
 assert.ok(login.includes('username: arrobajunior'));
 assert.ok(!login.includes('${{ github.token }}'));
 assert.ok(!w.includes('packages: write'));assert.ok(w.includes('packages: read'));assert.ok(w.includes('id-token: write'));
 const validation=list.findIndex(s=>s.includes('mjs publish-token')),loginIndex=list.indexOf(login),buildIndex=list.findIndex(s=>s.includes('uses: docker/build-push-action@'));
 assert.ok(validation>=0&&validation<loginIndex&&loginIndex<buildIndex);
 const exposed=list.filter(s=>s.includes('secrets.PRIVATE_GHCR_PUBLISH_TOKEN'));
 assert.equal(exposed.length,2);assert.ok(exposed.every(s=>s.includes('mjs publish-token')||s===login));
});
test('image and signature have separate metadata gates with no source label or application credential inputs',()=>{
 const w=workflow(),list=steps(w),build=list.findIndex(s=>s.includes('uses: docker/build-push-action@')),gate=list.findIndex(s=>s.includes('mjs package-state')),sign=list.findIndex(s=>s.includes('uses: actions/attest@')),verify=list.findIndex(s=>s.includes('mjs verify-result'));
 assert.ok(build>=0&&build<gate&&gate<sign&&sign<verify);
 assert.ok(!w.includes('org.opencontainers.image.source'));assert.ok(!/RAILWAY_|OPEN_AI_KEY|build-args:|secret-envs:/.test(w));
 assert.ok(w.includes('subject-name: ghcr.io/arrobajunior/wa-arroba-homolog-private'));
 assert.ok(w.includes('--source-ref refs/heads/infra/imagem-homolog'));
 assert.ok(w.includes('scripts/provision-private-package.mjs'));
 assert.ok(w.includes('.github/workflows/homolog-image.yml'));
});
