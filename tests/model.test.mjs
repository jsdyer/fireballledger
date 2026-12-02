import test from 'node:test';
import assert from 'node:assert/strict';
import {coordinates,filterRecords,sortRecords,yearCounts,csv,validateCapture,project} from '../web/model.mjs';
import {readFileSync} from 'node:fs';
const a={date:'2020-01-01 00:00:00',lat:'0','lat-dir':'N',lon:'0','lon-dir':'E',energy:'2','impact-e':'.4',alt:null};
const b={...a,date:'2021-05-01 12:00:00',lat:null,lon:null,'lat-dir':null,'lon-dir':null,'impact-e':'2'};
const c={...a,date:'2020-10-03 12:00:00',lat:'49','lat-dir':'N',lon:'123','lon-dir':'W','impact-e':'1'};
test('missing coordinates remain missing; zero coordinates are valid',()=>{assert.equal(coordinates(b),null);assert.deepEqual(coordinates(a),{lat:0,lon:0});assert.deepEqual(project(coordinates(a)),{x:500,y:255});});
test('hemisphere and regional filters do not classify missing coordinates',()=>{assert.deepEqual(filterRecords([a,b,c],{region:'north-america'}),[c]);assert.deepEqual(filterRecords([a,b,c],{location:'missing'}),[b]);assert.equal(filterRecords([a,b,c],{region:'north'}).length,2);});
test('dates and energy combine and user thresholds are unrestricted',()=>{assert.deepEqual(filterRecords([a,b,c],{from:'2020-01-01',to:'2020-12-31',minEnergy:.5}),[c]);});
test('sort and yearly aggregate do not mutate captured records',()=>{const data=[a,b,c];assert.equal(sortRecords(data,'energy')[0],b);assert.equal(data[0],a);assert.deepEqual(yearCounts(data),[['2020',2],['2021',1]]);});
test('CSV retains absent fields and source energy units',()=>{const output=csv([b]);assert.match(output,/impact-e/);assert.match(output,/"2021-05-01 12:00:00","","","","","","2","2"/);});
test('config can grow beyond starter presets without model changes',()=>{const cfg=JSON.parse(readFileSync(new URL('../web/config.json',import.meta.url)));cfg.presets.push({label:'Southern sky 0.5 kt+',minEnergy:.5,region:'south'});assert.equal(cfg.presets.length,5);assert.equal(filterRecords([{...c,'lat-dir':'S'}],cfg.presets.at(-1)).length,1);});
test('a malformed capture cannot replace the current viewer state',()=>{assert.throws(()=>validateCapture({schema:'coolcode.fireball.capture.v1',capturedAt:'now',records:[a]}));});

test('surface distances cross the date line and ignore rows without coordinates', async () => {
  const {surfaceKm, distances} = await import('../web/model.mjs');
  const centre = {lat:0,lon:179};
  assert.ok(Math.abs(surfaceKm(centre,{lat:0,lon:-179}) - 222.39) < 0.01);
  assert.equal(surfaceKm(centre,centre),0);
  assert.ok(Number.isFinite(surfaceKm(centre,{lat:0,lon:-1})));
  const located = distances([a,b],centre);
  assert.equal(located.size,1);
  assert.equal(located.has(b.date),false);
  const exported = csv([a],{...centre,radius:20040},located);
  assert.match(exported,/centre_lat_deg,centre_lon_deg,radius_km,surface_distance_km/);
  assert.ok(exported.endsWith(',"0","179","20040","'+Math.round(located.get(a.date))+'"'));
});
