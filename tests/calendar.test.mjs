import {test} from 'node:test'; import assert from 'node:assert/strict'; import {build} from 'esbuild';
const result=await build({entryPoints:['src/calendar.ts'],bundle:true,format:'esm',platform:'node',write:false}); const mod=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const c={months:[{name:'A',days:30},{name:'B',days:20}],weekdays:['1','2','3','4','5','6','7']};const d=(year,month,day,hour,minute)=>({year,month,day,hour,minute});
test('полночь и перенос минут',()=>{assert.deepEqual(mod.advance(c,d(1,0,1,20,0),0,8,0),d(1,0,2,4,0));assert.deepEqual(mod.advance(c,d(1,0,1,23,45),0,0,30),d(1,0,2,0,15));assert.deepEqual(mod.advance(c,d(1,0,1,20,0),0,6,0),d(1,0,2,2,0));});
test('конец месяца и года',()=>{assert.deepEqual(mod.advance(c,d(1,0,30,23,0),0,1,0),d(1,1,1,0,0));assert.deepEqual(mod.advance(c,d(1,1,20,23,59),0,0,1),d(2,0,1,0,0));});
test('крупные промежутки и день недели',()=>{assert.deepEqual(mod.advance(c,d(1,0,1,12,0),0,48,0),d(1,0,3,12,0));assert.equal(mod.weekday(c,d(1,0,8,0,0)),0);assert.deepEqual(mod.advance(c,d(1,0,1,0,0),100,0,0),d(3,0,1,0,0));});
test('недопустимые значения',()=>{assert.throws(()=>mod.advance(c,d(1,0,1,0,0),-1,0,0));assert.throws(()=>mod.advance(c,d(1000000,1,20,23,59),0,0,1));assert.equal(mod.validDate(c,d(1,1,21,0,0)),false);assert.ok(mod.validateCalendar({months:[],weekdays:['x']}));});

test('пять межсезонных праздников входят в год, но не в декады',()=>{
 const f={months:[{name:'Хаммер',days:30},{name:'Середина зимы',days:1,holiday:true},{name:'Альтуриак',days:30},{name:'Чес',days:30},{name:'Тарсак',days:30},{name:'Зеленотравье',days:1,holiday:true},{name:'Миртул',days:30},{name:'Киторн',days:30},{name:'Флеймрул',days:30},{name:'Середина лета',days:1,holiday:true},{name:'Элейсиас',days:30},{name:'Элейнт',days:30},{name:'Высокая жатва',days:1,holiday:true},{name:'Марпенот',days:30},{name:'Уктар',days:30},{name:'Праздник луны',days:1,holiday:true},{name:'Найталь',days:30}],weekdays:Array.from({length:10},(_,i)=>String(i+1))};
 for(const i of [0,4,8,11,14]){ const last=d(3,i,30,23,30); const holiday=d(3,i+1,1,0,30);const next=d(3,i+2,1,0,30);assert.deepEqual(mod.advance(f,last,0,1,0),holiday);assert.deepEqual(mod.advance(f,holiday,1,0,0),next);assert.equal(mod.weekday(f,last),9);assert.equal(mod.weekday(f,next),0); }
 assert.deepEqual(mod.advance(f,d(1,16,30,23,59),0,0,1),d(2,0,1,0,0));assert.deepEqual(mod.advance(f,d(1,0,1,0,0),365,0,0),d(2,0,1,0,0));
});
