import {test} from 'node:test';import assert from 'node:assert/strict';import {build} from 'esbuild';
const result=await build({entryPoints:['src/recurrence.ts'],bundle:true,format:'esm',platform:'node',write:false});const {occursOn}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const d=(year,month=1,day=1)=>({year,month,day,hour:12,minute:0});
test('ежегодное событие начинается в указанном году',()=>{const event={date:d(10),annual:true};assert.equal(occursOn(event,d(9)),false);assert.equal(occursOn(event,d(10)),true);assert.equal(occursOn(event,d(11)),true);assert.equal(occursOn(event,d(11,2)),false);assert.equal(occursOn(event,d(11,1,2)),false);});
test('разовые и старые события не повторяются',()=>{assert.equal(occursOn({date:d(10)},d(10)),true);assert.equal(occursOn({date:d(10)},d(11)),false);assert.equal(occursOn({date:d(10),annual:false},d(11)),false)});
