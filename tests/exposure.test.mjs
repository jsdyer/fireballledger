import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {featured, shutters, opening, speed, shots, metres, splitExposure, choices, link, fromLink} from '../web/exposure.mjs';

const row = {date:featured, vel:'71.1', vx:'-2.1', vy:'68.8', vz:'17.7'};
const second = {date:'2026-01-30 13:41:13', vx:'3',vy:'4',vz:'0'};
const [start,other] = shots([second,row]);

test('component speed rounded once, then travel rounded to a metre', () => {
  assert.equal(speed(row),71.1);
  assert.equal(speed(second),5);
  assert.equal(metres(start.kmps,60),1185);
  assert.equal(metres(start.kmps,2000),35.55);
  assert.equal(metres(start.kmps,30),2370);
  assert.deepEqual(choices(start),[12,119,1185]);
});
test('missing components, disagreement and ambiguous events stay out of play', () => {
  for (const change of [{vel:'10.0'}, {vx:null}, {vx:''}, {vy:'NaN'}, {vz:'Infinity'}, {vx:0,vy:0,vz:0,vel:null}]) {
    assert.equal(speed({...row,...change}),null);
  }
  assert.deepEqual(shots([row,row,second]),[other]);
  assert.equal(shots([row,{...row,vz:null}]).length,0);
  assert.deepEqual(shots([]),[]);
});
test('share the exact event and shutter setting, including second events on that day', () => {
  const deck = [start,other];
  assert.equal(link(start,false,60),'#shutter=2026-01-30&view=play');
  assert.equal(link(start,true,60),'#shutter=2026-01-30&view=answer');
  for (const shot of deck) {
    for (const denominator of shutters) {
      assert.deepEqual(fromLink(deck,link(shot,true,denominator)),{shot,answered:true,denominator});
      assert.deepEqual(fromLink(deck,link(shot,false,denominator)),{shot,answered:false,denominator:opening(shot)});
    }
  }
  assert.equal(fromLink(deck,'#shutter=2026-01-30&view=answer&speed=0').denominator,60);
  assert.equal(fromLink([other],link(start,true,60)).answered,false);
  assert.equal(fromLink([],link(start,true,60)).shot,undefined);
});
test('each retained playable event gets three choices, one correct result and a stable URL', () => {
  const read = file => JSON.parse(readFileSync(new URL('../web/data/'+file,import.meta.url)));
  for (const entry of read('index.json').captures) {
    const rows = read(entry.file).records;
    const deck = shots(rows);
    for (const shot of deck) {
      const options = choices(shot);
      assert.equal(new Set(options).size,3);
      assert.ok(options.every(v=>Number.isSafeInteger(v)&&v>0));
      assert.ok(options.includes(Math.round(metres(shot.kmps,opening(shot)))));
      assert.equal(fromLink(deck,link(shot,false)).shot,shot);
    }
  }
});

test('a single glow can cross both exposures or end while the shutter is closed', () => {
  assert.deepEqual(splitExposure(71.1, 60, 0), {first:296.25, gap:0, second:888.75, missed:0});
  assert.deepEqual(splitExposure(71.1, 60, 12.5), {first:296.25, gap:888.75, second:0, missed:.75});
  for (const n of shutters) for (const ms of [0,.1,1,5,12.5,25]) {
    const {first, gap, second} = splitExposure(71.1,n,ms);
    assert.ok(Math.abs(first + gap + second - metres(71.1,n)) < 1e-9);
    assert.ok(first > 0 && gap >= 0 && second >= 0);
  }
});
