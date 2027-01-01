import {number} from './model.mjs';

export const featured = '2026-01-30 10:25:37';
export const shutters = [2000, 1000, 500, 250, 125, 60, 30];
// Pick the same camera setting every time someone follows a puzzle link.
export function opening(shot) {
  const minute = Number(shot.date.slice(14,16));
  return shot.date === featured ? 60 : shutters[minute % shutters.length];
}

// Require all three entry components. A saved scalar, where supplied, is a
// cross-check only. The archive includes the original fields for every row.
export function speed(row) {
  const xyz = [row.vx, row.vy, row.vz].map(number);
  if (xyz.includes(null)) return null;
  const tenth = Math.round(Math.hypot(...xyz) * 10) / 10;
  if (!Number.isFinite(tenth) || tenth <= 0) return null;
  if (row.vel != null && row.vel !== '' && number(row.vel) !== tenth) return null;
  return tenth;
}

export function shots(records) {
  const times = new Map();
  for (const {date} of records) times.set(date, (times.get(date) || 0) + 1);
  const deck = [];
  for (const row of records) {
    const kmps = speed(row);
    if (!kmps || times.get(row.date) !== 1) continue;
    deck.push({date:row.date, kmps});
  }
  return deck.sort((a,b) => b.kmps - a.kmps || b.date.localeCompare(a.date));
}

export function metres(kmps, denominator) {
  // Work in integer tenths of a km/s for consistent half-metre rounding.
  return Math.round(kmps * 10) * 100 / denominator;
}

export function choices(shot) {
  const travelled = metres(shot.kmps, opening(shot));
  const correct = Math.round(travelled);
  if (shot.date === featured && correct >= 100)
    return [Math.round(travelled / 100), Math.round(travelled / 10), correct];
  // Vary both button position and the size of the correct choice.
  const second = Number(shot.date.slice(-2));
  const factors = [[.5, .75], [.5, 1.5], [1.25, 1.5]][Math.floor(second / 3) % 3];
  const options = factors.map(factor => Math.round(travelled * factor));
  options.splice(second % 3, 0, correct);
  return new Set(options).size === 3 && !options.includes(0) ? options : [correct + 2, correct, correct + 1];
}

function key(date) {
  return date === featured ? date.slice(0,10) : date.replace(' ','T');
}
export function link(shot, answered, denominator) {
  const extra = answered && denominator !== opening(shot) ? '&speed=' + denominator : '';
  return '#shutter=' + key(shot.date) + '&view=' + (answered ? 'answer' : 'play') + extra;
}
export function fromLink(deck, hash) {
  const query = new URLSearchParams(hash.slice(1));
  const selected = deck.find(row => key(row.date) === query.get('shutter'));
  const shot = selected || deck.find(row => row.date === featured) || deck[0];
  const answered = !!selected && query.get('view') === 'answer';
  const n = Number(query.get('speed'));
  return {shot, answered, denominator:answered && shutters.includes(n) ? n : shot && opening(shot)};
}

// An illustrative luminous interval lasting one exposure, starting three
// quarters of the way through A. A long pause can hide all the rest.
export function splitExposure(kmps, denominator, gapMs) {
  const distance = metres(kmps, denominator);
  const missed = Math.min(.75, gapMs * denominator / 1000);
  return {first:distance / 4, gap:distance * missed, second:distance * (.75 - missed), missed};
}
