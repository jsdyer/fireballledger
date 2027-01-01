import {shots, shutters, opening, choices, metres, splitExposure, fromLink, link} from './exposure.mjs';

const el = id => document.getElementById('shutter-' + id);
const fmt = n => n.toLocaleString('en-CA', {maximumFractionDigits:1});
const time = n => '1/' + n + ' s';

export function mountShutter(onInspect) {
  // The build includes just times and speeds. Visitors can play while the
  // original reports and the map load, even on a slow connection.
  const initial = JSON.parse(el('data').textContent);
  let deck = initial.rows.map(([date,kmps]) => ({date,kmps}));
  let capture, shot, answered, denominator;
  const panel = document.getElementById('shutter');
  const dial = el('dial');
  dial.max = shutters.length - 1;
  const title = el('title');
  const picks = el('picks');
  const selector = el('select');
  const currentHash = () => link(shot, answered, denominator);
  function save() {
    history.replaceState(history.state, '', currentHash());
    el('message').textContent = '';
    el('copy').textContent = 'Copy link';
  }

  function compareFrames() {
    const ms = el('gap').valueAsNumber;
    const {first, gap, second, missed} = splitExposure(shot.kmps, denominator, ms);
    el('delay').textContent = fmt(ms) + ' ms';
    el('gap').setAttribute('aria-valuetext', fmt(ms) + ' milliseconds');
    el('strip').style.gridTemplateColumns = '25% ' + (missed * 100) + '% 1fr';
    el('first').textContent = fmt(first) + ' m';
    el('missed').textContent = fmt(gap) + ' m';
    el('second').textContent = fmt(second) + ' m';
    const timing = 'At ' + time(denominator) + ', ';
    el('interpret').textContent = timing + (second === 0
      ? 'the glow ends before frame B can record it. Shorten the delay to recover the second segment.'
      : gap === 0 ? 'the shutter opens again immediately. Both frames catch part of one streak.'
      : 'both frames catch part of the streak. The striped gap is the part neither photo records.');
  }
  el('gap').oninput = compareFrames;

  function expose(guess) {
    if (answered) compareFrames();
    const distance = Math.round(metres(shot.kmps, denominator));
    const at = fmt(shot.kmps) + ' km/s';
    const verdict = guess == null ? '' : guess === distance ? 'Correct! ' : 'You picked ' + fmt(guess) + ' m. ';
    const settings = time(denominator);
    el('result').textContent = answered ? fmt(distance) + ' m in ' + settings : 'How far in 1/' + denominator + ' of a second?';
    el('caption').textContent = answered
      ? verdict + 'Entry speed ' + at + '.'
      : 'This fireball entered at ' + at + '. Pick the closest distance.';
    el('time').textContent = el('setting').textContent = settings;
    dial.value = shutters.indexOf(denominator);
    dial.setAttribute('aria-valuetext',settings);
    // The sight is an illustration. Within an event the visible travel
    // scales linearly with the duration, with a full frame at 1/30 s.
    const scale = answered ? shutters.at(-1) / denominator : 1;
    el('tail').setAttribute('transform','scale(' + scale + ' ' + Math.sqrt(scale) + ')');
    el('head').setAttribute('transform','translate(' + 496 * scale + ' 0)');
    el('math').textContent = answered
      ? fmt(Math.round(shot.kmps * 1000)) + ' m/s ÷ ' + denominator + ' ≈ ' + fmt(distance) + ' metres, rounded to the nearest metre.'
      : 'Multiply entry speed in metres per second by the exposure in seconds. Pick the closest distance.';
  }

  function draw(guess) {
    el('date').textContent = new Date(shot.date.slice(0,10) + 'T00:00:00Z').toLocaleDateString(
      'en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
    el('date').dateTime = shot.date.replace(' ','T') + 'Z';
    selector.value = shot.date;
    picks.hidden = !shot || answered;
    el('control').hidden = el('note').hidden = el('again').hidden = !answered;
    el('pair').hidden = !answered;
    if (!answered) {
      el('pair').open = false;
      el('gap').value = 0;
    }
    el('next').hidden = deck.length < 2;
    el('next').parentElement.hidden = false;
    if (!answered) {
      picks.replaceChildren(...choices(shot).map(m => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = fmt(m) + ' m';
        button.onclick = () => {
          answered = true;
          draw(m);
          save();
          title.focus({preventScroll:true});
        };
        return button;
      }));
    }
    expose(guess);
  }

  function readHash() {
    if (!deck.length) return;
    ({shot, answered, denominator} = fromLink(deck, location.hash));
    draw();
  }
  function prepare(date) {
    panel.hidden = !deck.length;
    document.getElementById('ledger-title').hidden = !!deck.length;
    if (!deck.length) return;
    el('label').textContent = 'Choose from ' + fmt(deck.length) + ' fireballs · UTC';
    el('source').textContent = 'NASA/JPL CNEOS catalogue saved ' + date.slice(0,10) + ' UTC.';
    selector.replaceChildren(...deck.map(r => new Option(r.date + ' · ' + fmt(r.kmps) + ' km/s',r.date)));
    readHash();
  }
  function pick(next) {
    shot = next;
    answered = false;
    denominator = opening(shot);
    draw();
    save();
    title.focus({preventScroll:true});
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({behavior:'instant'});
  }

  dial.oninput = () => {
    denominator = shutters[dial.valueAsNumber];
    expose();
    save();
  };
  el('again').onclick = () => pick(shot);
  el('next').onclick = () => pick(deck[(deck.indexOf(shot) + 1) % deck.length]);
  selector.onchange = () => pick(deck[selector.selectedIndex]);
  el('inspect').onclick = () => onInspect(capture.records.find(r => r.date === shot.date));
  el('copy').onclick = async () => {
    const url = new URL(currentHash(),location.origin + location.pathname).href;
    try {
      await navigator.clipboard.writeText(url);
      el('copy').textContent = 'Copied!';
    } catch {
      el('message').textContent = url;
    }
  };
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#shutter=') && deck.length) {
      readHash();
      window.scrollTo({top:0,behavior:'instant'});
    }
  });

  prepare(initial.capturedAt);
  return data => {
    const previous = capture?.capturedAt ?? initial.capturedAt;
    capture = data;
    if (previous !== data.capturedAt) {
      deck = shots(data.records);
      prepare(data.capturedAt);
    }
    el('inspect').disabled = false;
  };
}
