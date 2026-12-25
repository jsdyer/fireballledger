import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightGroups,pickPair,compare,eventKey,featured} from '../web/heights.mjs';
const json=path=>JSON.parse(readFileSync(new URL('../web/data/'+path,import.meta.url)));
const records=json(json('index.json').captures[0].file).records;
const example={alt:'28',energy:'4','impact-e':'0.25',lat:'0','lat-dir':'S',lon:'20','lon-dir':'W'};

test('same numeric height without rounding or guessing missing positions',()=>{
 const sample=[{}, {alt:'28.0'}, {alt:'28.01'}, {alt:null}, {lat:null},{energy:'0'}, {'impact-e':null}].map((fields,i)=>({...example,...fields,date:'2010-01-01 00:00:0'+i}));
 const groups=heightGroups(sample);
 assert.equal(groups.size,1);
 assert.deepEqual(groups.get(28),sample.slice(0,2));
 assert.equal(pickPair(heightGroups([...sample,sample[1]])),null);
 assert.equal(compare(sample[0],sample[1],'energy').larger,null);
 assert.throws(()=>compare(sample[0],sample[2],'impact-e'));
 assert.throws(()=>compare(sample[0],sample[0],'energy'));
 assert.throws(()=>compare(sample[0],sample[1],'bad'));
});
test('different units give different ratios using the source fields',()=>{
 const groups=heightGroups(records);
 const {first,other,height}=pickPair(groups);
 assert.deepEqual([eventKey(first),eventKey(other)],featured);
 assert.equal(height,38);
 const impact=compare(first,other,'impact-e'),light=compare(first,other,'energy');
 assert.equal(impact.ratio,20/0.67);
 assert.equal(light.ratio,1120/24.6);
 assert.equal(impact.widths[1],100);
 assert.equal(impact.larger,1);
 assert.equal(compare(other,first,'energy').larger,0);
});
test('every selectable pair is reproducible, duplicate or malformed choices fall back',()=>{
 const groups=heightGroups(records);
 for(const [height,rows] of groups){
   const first=rows[0],other=rows.at(-1);
   const pick=pickPair(groups,eventKey(first),eventKey(other));
   assert.deepEqual(pick,{height,first,other});
   assert.ok(compare(first,other,'energy').ratio>=1);
 }
 assert.deepEqual(pickPair(groups,'bad',featured[0]),pickPair(groups));
 assert.deepEqual(pickPair(groups,featured[1],featured[1]),pickPair(groups));
});
