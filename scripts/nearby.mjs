/** Build a crawlable reference from the same capture, centres and distance function as the explorer. */
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {shots} from '../web/exposure.mjs';
import {centres} from '../web/centres.mjs';
import {distances, coordinates, validateCapture} from '../web/model.mjs';

const folder = process.argv[2];
const read = file => JSON.parse(readFileSync(join(folder, file), 'utf8'));
const entry = read('data/index.json').captures[0];
if (!/^captures\/\d{8}T\d{6}Z\.json$/.test(entry.file)) throw new Error('Invalid capture path');
const capture = validateCapture(read('data/' + entry.file));
// Keep the opening interactive independent of loading the full catalogue.
const index = join(folder, 'index.html');
const stub = '{"capturedAt":"","rows":[]}';
const page = readFileSync(index,'utf8');
if (!page.includes(stub)) throw new Error('Missing shutter data slot');
const compact = {capturedAt:capture.capturedAt, rows:shots(capture.records).map(({date,kmps}) => [date,kmps])};
writeFileSync(index,page.replace(stub, () => JSON.stringify(compact).replaceAll('<','\\u003c')));

const route = 'canadian-fireball-distances/';
const base = 'https://coolcode.ca/fireballledger/';
const located = capture.records.filter(r => coordinates(r));
const rows = centres.filter(c => c.region).map(c => {
  const km = distances(located, c);
  const circle = [...km].sort((a,b) => a[1]-b[1] || b[0].localeCompare(a[0]));
  const count = circle.filter(([,distance]) => distance <= 500).length;
  const rowStart = '<tr><th scope="row">' + c.name + '</th>';
  const countLink = '<td><a href="../?near=' + c.id + '&amp;km=500#nearby">' + count + '</a></td>';
  if (!circle.length) return rowStart + '<td colspan="3">No located reports in this capture</td>' + countLink + '</tr>';
  const [date,distance] = circle[0];
  const r = located.find(row => row.date === date);
  const position = r.lat + '° ' + r['lat-dir'] + ', ' + r.lon + '° ' + r['lon-dir'];
  const radius = Math.max(500, Math.ceil(distance / 100) * 100);
  const link = '../?near=' + c.id + '&amp;km=' + radius + '#nearby';
  return rowStart + '<td><a href="' + link + '">' + Math.round(distance) + ' km</a></td><td>' + date +
    '</td><td>' + position + '</td>' + countLink + '</tr>';
});
const sourceDate = capture.capturedAt.slice(0,10);
const html = `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nearest reported fireballs to Canadian provincial and territorial capitals · CoolCode</title>
<meta name="description" content="Compare the nearest located NASA/JPL CNEOS fireball report to each Canadian capital, see counts within 500 km, and inspect the records behind the distances.">
<link rel="canonical" href="${base}${route}"><link rel="stylesheet" href="../style.css"><script defer src="/assets/tool-metrics.js" referrerpolicy="no-referrer"></script></head>
<body data-tool-id="fireballledger"><header class="top"><a href="https://coolcode.ca/">CoolCode.ca</a><a href="../">Fireball Ledger</a></header>
<main class="city-study"><h1>Fireballs near Canada’s provincial and territorial capitals</h1>
<p>Which location in the CNEOS catalogue is closest to each city centre? The ${sourceDate} capture contains ${capture.records.length.toLocaleString('en-CA')} reports;
${located.length.toLocaleString('en-CA')} have coordinates and ${capture.records.length - located.length} are missing coordinates. The table uses only the located reports.</p>
<div class="table-scroll" role="region" aria-label="Nearest fireball reports by city" tabindex="0"><table><thead><tr><th scope="col">City centre</th><th scope="col">Nearest report</th><th scope="col">Peak brightness (UTC)</th><th scope="col">Reported location</th><th scope="col">Reports within 500 km</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<h2>Read the distance</h2><p>Select a distance to open the records near that city, closest first. Select a count to search exactly 500 km. Distances are measured over Earth’s surface to the coordinates reported at peak brightness. They ignore altitude and are rounded to the nearest kilometre. The same event may be the nearest one to more than one city. The search includes positions across borders and over water.</p>
<p>The catalogue contains a selection of bright events reported by U.S. Government sensors. A gap in these records cannot establish whether anyone in a region saw a meteor or recovered a meteorite. <a href="/field-notes/charlottetown-meteorite-fireball-record/">Read how the Charlottetown meteorite compares with the fireball catalogue</a>.</p>
<p><a href="../data/${entry.file}">Download the dated source capture</a> · <a href="https://cneos.jpl.nasa.gov/fireballs/">NASA/JPL CNEOS catalogue</a> · <a href="https://ssd-api.jpl.nasa.gov/doc/fireball.html">JPL field definitions</a></p>
<p>Community centres are taken from the CoolCode Nightfinder gazetteer, including its local presets and <a href="https://www.geonames.org/">GeoNames</a> coordinates under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></main></body></html>`;
mkdirSync(join(folder,route),{recursive:true});
writeFileSync(join(folder,route,'index.html'),html);
writeFileSync(join(folder,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url><url><loc>${base}${route}</loc></url></urlset>\n`);
