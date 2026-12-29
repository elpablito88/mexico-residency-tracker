'use strict';
const $=id=>document.getElementById(id),T=Tracker,KEY='mx-residency-tracker-v1';
let state=null,editing=null,storageOK=true;
const fmt=s=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(T.day(s)*86400000));
const txt=(id,v)=>{$(id).textContent=v;};
function notify(msg){txt('notice',msg);$('notice').hidden=false;}
function save(next){try{localStorage.setItem(KEY,JSON.stringify(next));}catch(e){storageOK=false;notify('Browser storage is unavailable. Export your data before closing this page.');}state=next;render();}
try{const saved=localStorage.getItem(KEY);if(saved)state=T.validate(JSON.parse(saved));}catch(e){notify('Saved data could not be loaded. Import a backup or set up again.');}
function meter(id,fill,percent){const p=Math.max(0,Math.min(100,percent));$(fill).style.width=p+'%';$(id).setAttribute('aria-valuenow',Math.round(p));}
function button(label,title,cb){const b=document.createElement('button');b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title);b.addEventListener('click',cb);return b;}
function render(){
 const today=T.todayMX();txt('today',fmt(today));$('setup').hidden=!!state;$('dashboard').hidden=!state;$('exportBtn').disabled=!state;if(!state)return;
 const c=T.calculate(state,today);txt('progress',c.progress.toFixed(1));txt('status',c.remaining?'In progress':'2 years elapsed');txt('startDate',fmt(state.start));txt('targetDate',fmt(c.target));txt('elapsed',c.elapsed);txt('remaining',c.remaining);meter('progressMeter','progressFill',c.progress);
 txt('limitLabel',state.limit+'-day limit');txt('used',c.used);txt('available',Math.max(0,c.available));$('available').className=c.available<=15?'danger-text':'green-text';txt('usage',(c.used/state.limit*100).toFixed(1)+'% used');txt('window',fmt(c.window)+' – '+fmt(today));meter('travelMeter','travelFill',c.used/state.limit*100);
 $('travelFill').style.background=c.available<0?'var(--red)':'var(--amber)';txt('inside',c.inside+' days');txt('abroad',c.abroad+' days');txt('projectedDate',fmt(c.projectedAt));txt('projected',c.projected+' / '+state.limit+' days');$('projectionRow').hidden=c.projectedAt===today;
 const alerts=[];if(c.available<0)alerts.push('Travel allowance exceeded by '+(-c.available)+' days.');else if(c.available===0)alerts.push('No travel allowance remaining.');else if(c.available<=15)alerts.push('Only '+c.available+' days left. Keep a safety buffer.');else if(c.used/state.limit>=.75)alerts.push('More than 75% of your allowance has been used.');
 if(c.projectedAt!==today&&c.projected>=state.limit)alerts.push('Projected travel reaches or exceeds your limit, assuming an open trip continues until the target date.');
 $('warning').hidden=!alerts.length;txt('warning',alerts.join(' '));txt('tripCount',state.trips.length?'· '+state.trips.length:'');$('trips').replaceChildren();
 if(!state.trips.length){const p=document.createElement('p');p.className='empty';p.textContent='No travel recorded. Add your first trip.';$('trips').append(p);}
 for(const t of [...state.trips].reverse()){
 const row=document.createElement('article');row.className='trip';const info=document.createElement('div');const date=document.createElement('div');date.className='trip-date';date.textContent=fmt(t.out)+' – '+(t.back?fmt(t.back):'Present');const note=document.createElement('div');note.className='trip-note';const current=t.out<=today&&(!t.back||t.back>today);const n=T.count(t,T.day(c.window),T.day(today));note.textContent=(t.out>today?'Planned':current?'Currently abroad':'Completed')+' · '+n+'d in current window';info.append(date,note);
 const days=document.createElement('div');days.className='trip-days';days.textContent=T.count(t,T.day(state.start),T.day(today));const suffix=document.createElement('small');suffix.textContent='d';days.append(suffix);
 const actions=document.createElement('div');actions.className='trip-actions';actions.append(button('✎','Edit trip',()=>openTrip(t)),button('×','Delete trip',()=>confirmAction('Delete trip?','This trip will be removed from your history.','Delete',()=>save(T.validate({...state,trips:state.trips.filter(x=>x.id!==t.id)})))));row.append(info,days,actions);$('trips').append(row);
 }
}
function confirmAction(title,message,label,cb){txt('confirmTitle',title);txt('confirmText',message);txt('confirmAction',label);const d=$('confirmDialog');d.returnValue='cancel';d.addEventListener('close',()=>{if(d.returnValue==='confirm')cb();},{once:true});d.showModal();}
function openSettings(){txt('settingsError','');$('residencyInput').value=state?.start||'';$('residencyInput').max=T.todayMX();$('limitInput').value=state?.limit??180;$('settings').showModal();}
$('settingsBtn').onclick=$('setupBtn').onclick=openSettings;
$('settingsForm').onsubmit=e=>{e.preventDefault();try{const next=T.validate({version:1,start:$('residencyInput').value,limit:Number($('limitInput').value),trips:state?.trips||[]});save(next);$('settings').close();}catch(err){txt('settingsError',err.message);}};
function updateOngoing(){const open=$('ongoing').checked;$('returnLabel').hidden=open;$('back').disabled=open;$('back').required=!open;}
function openTrip(t){editing=t?.id||null;txt('tripTitle',t?'Edit trip':'Add trip');txt('tripError','');$('out').min=state.start;$('back').min=state.start;$('out').value=t?.out||T.todayMX();$('back').value=t?.back||'';$('ongoing').checked=!!t&&t.back===null;updateOngoing();$('tripDialog').showModal();}
$('ongoing').onchange=updateOngoing;$('addBtn').onclick=()=>openTrip(null);
$('tripForm').onsubmit=e=>{e.preventDefault();try{const id=editing||(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random());const trip={id,out:$('out').value,back:$('ongoing').checked?null:$('back').value};const next=T.validate({...state,trips:[...state.trips.filter(t=>t.id!==id),trip]});save(next);$('tripDialog').close();}catch(err){txt('tripError',err.message);}};
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('exportBtn').onclick=()=>{if(!state)return;const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='residency-backup-'+T.todayMX()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('importBtn').onclick=$('setupImport').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>2e6)throw Error('Backup too large.');const next=T.validate(JSON.parse(await f.text()));const apply=()=>{save(next);if(storageOK)notify('Backup imported.');};if(state)confirmAction('Replace current data?','Import replaces settings and all existing trips. Export first if you want to keep them.','Import',apply);else apply();}catch(err){notify('Import failed: '+err.message);}};
window.addEventListener('storage',e=>{if(e.key===KEY){try{state=e.newValue?T.validate(JSON.parse(e.newValue)):null;render();}catch(err){notify('Could not read updated data.');}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});window.addEventListener('pageshow',render);setInterval(render,60000);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{notify('Offline setup is unavailable in this browser.');});
render();
