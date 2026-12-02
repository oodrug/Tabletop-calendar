import {test} from 'node:test';import assert from 'node:assert/strict';import {build} from 'esbuild';
const result=await build({entryPoints:['src/updates.ts'],bundle:true,format:'esm',platform:'node',write:false});const {compareVersions,parseVersion}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
test('сравнение стабильных версий',()=>{assert.equal(compareVersions('v0.1.2','0.1.1'),1);assert.equal(compareVersions('0.10.0','0.2.0'),1);assert.equal(compareVersions('v0.1.1','0.1.1'),0);assert.equal(compareVersions('0.1.0','0.1.1'),-1);});
test('недопустимые версии',()=>{for(const v of ['v1.2','1.2.3-beta','1.02.3','foo'])assert.equal(parseVersion(v),null);assert.throws(()=>compareVersions('v1.0.0-beta','0.1.1'));});
