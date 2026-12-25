import {coordinates,number} from './model.mjs';
export const featured=['20260911011211','20091121205329'];
export const eventKey=r=>r.date.replace(/[^0-9]/g,'');
export const measures={'impact-e':'kt',energy:'× 10¹⁰ J'};

export function heightGroups(records){
  const times=new Set(),duplicate=new Set(),groups=new Map();
  for(const row of records){
    if(times.has(row.date)) duplicate.add(row.date);
    times.add(row.date);
  }
  for(const row of records){
    const altitude=number(row.alt);
    if(duplicate.has(row.date)||!coordinates(row)||!(altitude>0)||!(number(row.energy)>0)||!(number(row['impact-e'])>0))continue;
    if(!groups.has(altitude))groups.set(altitude,[]);
    groups.get(altitude).push(row);
  }
  return new Map([...groups].filter(([,rows])=>rows.length>1)
    .sort(([a],[b])=>a-b).map(([height,rows])=>[height,rows.sort((a,b)=>a.date.localeCompare(b.date))]));
}
export function pickPair(groups,a,b) {
  for(const pair of [[a,b],featured]){
    for(const [height,rows] of groups){
      const first=rows.find(r=>eventKey(r)===pair[0]),other=rows.find(r=>eventKey(r)===pair[1]);
      if(first&&other&&first!==other)return {height,first,other};
    }
  }
  if(!groups.size)return null;
  const [height,[first,other]]=groups.entries().next().value;
  return {height,first,other};
}
export function compare(first,other,key){
  if(!Object.hasOwn(measures,key)||first.date===other.date||!(number(first.alt)>0)||number(first.alt)!==number(other.alt))throw Error('Choose two events with the same reported height.');
  const a=number(first[key]),b=number(other[key]);
  if(!(a>0)||!(b>0))throw Error('Choose events with positive energy values.');
  return {ratio:Math.max(a,b)/Math.min(a,b),larger:a>b?0:b>a?1:null,widths:[a,b].map(v=>100*v/Math.max(a,b))};
}
