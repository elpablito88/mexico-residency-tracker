(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Tracker=api;})(globalThis,function(){
'use strict';
const DAY=86400000;
const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const t=Date.parse(s+'T00:00:00Z')/DAY;if(!Number.isFinite(t)||iso(t)!==s)throw Error('Invalid date');return t;}
function todayMX(now=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return p.find(x=>x.type==='year').value+'-'+p.find(x=>x.type==='month').value+'-'+p.find(x=>x.type==='day').value;}
function years(s,offset){day(s);let [y,m,d]=s.split('-').map(Number);y+=offset;const last=new Date(Date.UTC(y,m,0)).getUTCDate();return iso(Date.UTC(y,m-1,Math.min(d,last))/DAY);}
function validate(input,today=todayMX()){
 if(!input||input.version!==1)throw Error('Unsupported backup format.');
 const start=input.start;day(start);if(start>today)throw Error('Residency start cannot be in the future.');
 const limit=Number(input.limit);if(!Number.isInteger(limit)||limit<1||limit>730)throw Error('Allowance must be 1–730 days.');
 if(!Array.isArray(input.trips)||input.trips.length>5000)throw Error('Invalid trip list.');
 const ids=new Set();const trips=input.trips.map(t=>{if(!t||typeof t.id!=='string'||!t.id||ids.has(t.id))throw Error('Duplicate or missing trip ID.');ids.add(t.id);day(t.out);if(t.out<start)throw Error('Trip starts before residency.');
 const back=t.back===null?null:t.back; if(back!==null){day(back);if(back<=t.out)throw Error('Return must be after departure.');}else if(t.out>today)throw Error('An ongoing trip cannot start in the future.');
 return {id:t.id,out:t.out,back};}).sort((a,b)=>a.out.localeCompare(b.out));
 for(let i=1;i<trips.length;i++)if(trips[i-1].back===null||trips[i].out<trips[i-1].back)throw Error('Trips overlap. Close or edit the existing trip first.');
 return {version:1,start,limit,trips};
}
function count(t,from,to){const a=Math.max(day(t.out),from),b=Math.min(t.back===null?to:day(t.back),to);return Math.max(0,b-a);}
function calculate(state,today=todayMX()){
 const now=day(today),start=day(state.start),target=day(years(state.start,2)),window=Math.max(start,day(years(today,-2)));
 const elapsed=Math.max(0,now-start),total=target-start;
 const used=state.trips.reduce((s,t)=>s+count(t,window,now),0);
 const abroad=state.trips.reduce((s,t)=>s+count(t,start,now),0);
 const projectedAt=Math.max(target,now),projStart=Math.max(start,day(years(iso(projectedAt),-2)));
 const projected=state.trips.reduce((s,t)=>s+count(t,projStart,projectedAt),0);
 return {today,elapsed,total,target:iso(target),remaining:Math.max(0,target-now),progress:Math.min(100,elapsed/total*100),window:iso(window),used,available:state.limit-used,abroad,inside:elapsed-abroad,projected,projectedAt:iso(projectedAt)};
}
return {day,iso,todayMX,years,validate,count,calculate};
});
