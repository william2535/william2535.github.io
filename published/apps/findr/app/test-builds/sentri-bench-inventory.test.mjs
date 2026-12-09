import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/gent-sentri-one-standalone.mjs';
test('the 127-point bench includes all six fixtures and optional weekly call point',()=>{
 let s=trainer.initialState();
 for(let i=0;i<127;i++)s=trainer.press(s,'demo-fit-optical');
 assert.equal(trainer.benchRoster(s).length,120);
 assert.equal(trainer.controlAvailable(s,'demo-fit-optical'),false);
 assert.equal(trainer.benchRoster(s).filter(r=>r.status.includes('Unknown')).length,120);
 s=trainer.press(s,'demo-add-spare');
 s=trainer.press(s,'demo-apply-staged');
 assert.equal(trainer.benchRoster(s).filter(r=>r.status.includes('In Loop Map')).length,121);
 assert.ok(trainer.benchRoster(s).some(r=>r.address==='L1A127'));
});
test('staged points, allocated points and weekly call point save without family collisions',()=>{
 let s=trainer.initialState();
 s=trainer.press(s,'demo-fit-heat');
 s=trainer.press(s,'demo-apply-staged');
 s=trainer.press(s,'demo-fit-optical');
 s=trainer.press(s,'demo-add-spare');
 const restored=trainer.savedPractice.restore(trainer.savedPractice.snapshot(s));
 assert.deepEqual(trainer.benchRoster(restored),trainer.benchRoster(s));
 s=trainer.press(restored,'demo-unfit-2');
 assert.equal(trainer.benchRoster(s).find(r=>r.id==='2'),undefined);
 s=trainer.press(s,'demo-unfit-24');
 assert.equal(s.demoSpare,false);
 assert.equal(trainer.benchRoster(s)[0].id,'3');
});
test('Youth Centre and scenario resets do not erase bench inventory',()=>{
 let s=trainer.press(trainer.initialState(),'demo-fit-heat');
 s=trainer.press(s,'demo-apply-staged');
 const old=trainer.benchRoster(s);
 const site=trainer.practiceSite.open(s,trainer.practiceSite.snapshot());
 assert.equal(trainer.benchRoster(site),null);
 assert.deepEqual(trainer.savedPractice.snapshot(site),trainer.savedPractice.snapshot(s));
 assert.deepEqual(trainer.benchRoster(trainer.press(s,'demo-fault')),old);
 assert.deepEqual(trainer.benchRoster(trainer.reset(s)),old);
});
