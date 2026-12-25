import {heightGroups,featured,pickPair,compare,measures,eventKey} from './heights.mjs';
import {coordinates} from './model.mjs';
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString('en-CA',{maximumSignificantDigits:6});
const heightText=n=>Number(n).toLocaleString('en-CA',{minimumFractionDigits:1,maximumFractionDigits:4})+' km';
const locationNames=[
  [featured[0],54.4,-100.1,'Manitoba'],
  [featured[1],-22,29.2,'Southern Africa'],
  ['20081121002644',53.1,-109.9,'Saskatchewan'],
  ['20121009005455',51.2,-84.6,'Ontario']
];
function name(r){
  const {lat,lon}=coordinates(r);
  return locationNames.find(([key,y,x])=>eventKey(r)===key&&lat===y&&lon===x)?.[3];
}
const place=r=>r.lat+'° '+r['lat-dir']+', '+r.lon+'° '+r['lon-dir'];
function el(tag,text){
  const e=document.createElement(tag);
  if(text!==undefined)e.textContent=text;
  return e;
}
export function mountMatch(capture,inspect){
  const groups=heightGroups(capture.records),params=new URLSearchParams(location.search);
  const initial=pickPair(groups,params.get('flash'),params.get('match'));
  if(!initial){$('height').hidden=true;return;}
  let {height,first,other}=initial;
  let field=params.get('measure')==='light'?'energy':'impact-e';
  const selector=$('sky-height');
  selector.replaceChildren(...[...groups].map(([h,rows])=>new Option(heightText(h)+' · '+rows.length+' events',h)));
  const count=[...groups.values()].reduce((sum,g)=>sum+g.length,0);
  $('sky-edition').textContent='CNEOS · '+capture.capturedAt.slice(0,10)+' UTC';
  $('sky-count').textContent='Of '+fmt(capture.records.length)+' reports in this capture, '+fmt(count)+' can be paired at '+fmt(groups.size)+' reported heights.';
  function panel(i){
    const article=el('div'),label=el('label',i?'Second flash · UTC':'First flash · UTC'),pick=el('select');
    pick.id=i?'sky-b':'sky-a';
    label.htmlFor=pick.id;
    const area=el('h3'),point=el('p'),bar=el('div'),fill=el('span'),value=el('strong'),button=el('button');
    bar.className='energy-bar';
    bar.append(fill);
    button.type='button';
    button.textContent='Find in the ledger ↓';
    article.append(label,pick,area,point,value,bar,button);
    $('sky-pair').append(article);
    pick.onchange=()=>{
      const next=groups.get(height).find(r=>eventKey(r)===pick.value);
      if(next===first||next===other)[first,other]=[other,first];
      else if(i)other=next;else first=next;
      draw();
    };
    return (row,width)=>{
      const region=name(row);
      pick.replaceChildren(...groups.get(height).map(r=>new Option(r.date,eventKey(r))));
      pick.value=eventKey(row);
      area.textContent=region||place(row);
      point.textContent=region?place(row):'Reported position';
      value.textContent=fmt(row[field])+' '+measures[field];
      fill.style.width=width+'%';
      button.setAttribute('aria-label','Find '+row.date+' UTC in the ledger');
      button.onclick=()=>inspect(row);
    };
  }
  $('sky-pair').replaceChildren();
  const left=panel(0),right=panel(1);
  function draw(){
    const sameStart=eventKey(first)===featured[0]&&eventKey(other)===featured[1]&&name(first)&&name(other);
    $('sky-question').textContent=sameStart?'One flashed over Manitoba in 2026. The other lit up the sky over southern Africa in 2009. Both peaked at '+heightText(height)+'.':'Both fireballs reached peak brightness at '+heightText(height)+'. Try another time or compare the energy they gave off as light.';
    selector.value=height;
    const light=field==='energy';
    $('impact-mode').setAttribute('aria-pressed',!light);
    $('light-mode').setAttribute('aria-pressed',light);
    $('sky-tick').textContent=heightText(height);
    $('height').style.setProperty('--level',(100*height/Math.max(100,Math.ceil(height/100)*100))+'%');
    const {ratio,larger,widths}=compare(first,other,field);
    left(first,widths[0]);right(other,widths[1]);
    const quantity=light?'energy in light':'estimated impact energy';
    const label=i=>name([first,other][i])?'The flash over '+name([first,other][i]):(i?'The second flash':'The first flash');
    const times=ratio<1.05&&ratio!==1?fmt(ratio):ratio.toLocaleString('en-CA',{maximumFractionDigits:1});
    $('sky-answer').textContent=larger===null?'Both reports give the same '+quantity+'.':
      label(larger)+' had about '+times+' times the '+quantity+' of the other.';
    $('sky-explain').textContent=light?'The sensors report the total energy radiated as light during the event. A unit here is ten billion joules. This is different from how bright the flash looked from the ground.':'NASA estimates impact energy from the light given off. A kiloton (kt) is the energy equivalent of 1,000 tonnes of TNT. This estimate tells us neither where fragments landed nor how much damage they caused.';
    $('sky-math').textContent='Each bar starts at zero. The longer one sets the scale. Divide '+fmt(Math.max(+first[field],+other[field]))+' by '+fmt(Math.min(+first[field],+other[field]))+' for the ratio. Switching measures changes the ratio because the conversion from light to impact energy is nonlinear.';
    $('sky-link').href='?'+new URLSearchParams({flash:eventKey(first),match:eventKey(other),measure:light?'light':'impact'})+'#height';
    $('sky-reset').hidden=!pickPairIsPresent||Boolean(sameStart&&!light);
  }
  const home=pickPair(groups,...featured);
  const pickPairIsPresent=eventKey(home.first)===featured[0]&&eventKey(home.other)===featured[1]&&name(home.first);
  $('sky-reset').onclick=()=>{({height,first,other}=home);field='impact-e';draw();};
  selector.onchange=()=>{
    height=Number(selector.value);
    const sorted=[...groups.get(height)].sort((a,b)=>Number(a[field])-Number(b[field]));
    first=sorted[0];other=sorted.at(-1);
    draw();
  };
  $('impact-mode').onclick=()=>{field='impact-e';draw();};
  $('light-mode').onclick=()=>{field='energy';draw();};
  draw();
  $('height').hidden=false;
}
