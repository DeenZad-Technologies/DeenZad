const $ = (id) => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
$('todayLabel').textContent = new Date().toLocaleDateString('en-NG',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
$('inspectionDate').value = today;

let inspections = [
 {product:'Maize',batch:'MZ-2026-014',date:'2026-11-26',inspector:'A. Ibrahim',location:'Warehouse A',result:'PASS'},
 {product:'Rice',batch:'RC-2026-008',date:'2026-11-25',inspector:'S. Musa',location:'Warehouse B',result:'CAUTION'},
 {product:'Soybean',batch:'SB-2026-021',date:'2026-11-24',inspector:'A. Ibrahim',location:'Warehouse A',result:'PASS'},
 {product:'Groundnut',batch:'GN-2026-005',date:'2026-11-23',inspector:'M. Yusuf',location:'Warehouse C',result:'QUARANTINE'}
];
let products = [
 {name:'Maize',batch:'MZ-2026-014',qty:'2,400 kg',area:'Warehouse A',status:'Stored'},
 {name:'Rice',batch:'RC-2026-008',qty:'1,800 kg',area:'Warehouse B',status:'Under review'},
 {name:'Soybean',batch:'SB-2026-021',qty:'950 kg',area:'Warehouse A',status:'Stored'},
 {name:'Groundnut',batch:'GN-2026-005',qty:'600 kg',area:'Warehouse C',status:'Quarantined'},
 {name:'Millet',batch:'ML-2026-011',qty:'1,200 kg',area:'Warehouse B',status:'Stored'}
];
let warnings = [
 {title:'High moisture level detected',desc:'Rice batch RC-2026-008 requires drying and a follow-up moisture test.',meta:'Rice · RC-2026-008 · 25 Nov 2026',critical:false},
 {title:'Possible pest activity',desc:'Groundnut batch GN-2026-005 has signs of pest activity. Keep isolated pending review.',meta:'Groundnut · GN-2026-005 · 23 Nov 2026',critical:true},
 {title:'Ventilation inspection due',desc:'Warehouse B ventilation system is due for a routine check.',meta:'Equipment · Warehouse B',critical:false}
];
let tasks = [
 {name:'Inspect warehouse ventilation',area:'Warehouse B · Preventive maintenance',due:'2026-11-27',done:false},
 {name:'Calibrate moisture meter',area:'Quality control equipment',due:'2026-11-28',done:false},
 {name:'Service weighing scale',area:'Warehouse A · Equipment',due:'2026-11-20',done:true},
 {name:'Clean storage fans',area:'Warehouse C · Equipment',due:'2026-11-18',done:true},
 {name:'Check temperature sensors',area:'All storage areas',due:'2026-11-22',done:true}
];
const checklistItems = [
 ['moisture','Moisture level','Is the moisture level within the acceptable range?'],
 ['pests','Pest activity','Are there signs of insects, rodents or infestation?'],
 ['mould','Mould / contamination','Is the product free from mould and contamination?'],
 ['packaging','Packaging condition','Are bags, containers and seals intact?'],
 ['temperature','Storage temperature','Is the storage temperature appropriate?'],
 ['odour','Odour / appearance','Is the normal odour, colour and appearance maintained?']
];
const options = [['good','Acceptable'],['warning','Needs attention'],['critical','Critical issue']];
function statusClass(result){return result==='PASS'?'pass':result==='CAUTION'?'caution':'fail'}
function badge(result){return `<span class="status ${statusClass(result)}">${result}</span>`}
function renderRecent(){ $('recentInspections').innerHTML=inspections.slice(0,4).map(x=>`<tr><td><div class="cell-main">${x.product}</div><div class="cell-sub">${x.batch}</div></td><td>${x.date}</td><td>${x.inspector}</td><td>${badge(x.result)}</td></tr>`).join('')||'<tr><td colspan="4" class="empty-state">No inspections recorded.</td></tr>'; }
function renderProducts(){
 const q=($('productSearch')?.value||'').toLowerCase(), f=$('productFilter')?.value||'all';
 const rows=products.filter(p=>(p.name+' '+p.batch).toLowerCase().includes(q)&&(f==='all'||p.status===f));
 $('productsTable').innerHTML=rows.map(p=>`<tr><td class="cell-main">${p.name}</td><td>${p.batch}</td><td>${p.qty}</td><td>${p.area}</td><td><span class="status ${p.status==='Quarantined'?'fail':p.status==='Under review'?'caution':'stored'}">${p.status}</span></td></tr>`).join('')||'<tr><td colspan="5" class="empty-state">No matching products.</td></tr>';
}
function renderWarnings(){
 $('warningNavCount').textContent=warnings.length;$('activeWarnings').textContent=warnings.length;$('warningCountLabel').textContent=`${warnings.length} active alerts`;
 $('warningsList').innerHTML=warnings.map((w,i)=>`<article class="warning-card ${w.critical?'critical':''}"><h3>${w.critical?'🔴':'🟠'} ${w.title}</h3><p>${w.desc}</p><div class="warning-meta">${w.meta}</div><button onclick="resolveWarning(${i})">Mark as resolved</button></article>`).join('')||'<div class="panel empty-state">No active warnings. Your warehouse is clear.</div>';
 $('dashboardWarnings').innerHTML=warnings.slice(0,3).map(w=>`<div class="alert-item"><div class="alert-icon">⚠</div><div><strong>${w.title}</strong><small>${w.meta}</small></div></div>`).join('')||'<div class="empty-state">No active warnings.</div>';
}
function renderTasks(){
 const due=tasks.filter(t=>!t.done).length, completed=tasks.filter(t=>t.done).length;
 $('taskTotal').textContent=tasks.length;$('taskDue').textContent=due;$('taskCompleted').textContent=completed;$('maintenanceDue').textContent=due;
 $('maintenanceTasks').innerHTML=tasks.map((t,i)=>`<div class="task-row ${t.done?'done':''}"><div><strong>${t.name}</strong><small>${t.area} · Due ${t.due}</small></div><div class="task-actions">${t.done?'<span class="status pass">Completed</span>':`<span class="status ${t.due<today?'fail':'caution'}">${t.due<today?'Overdue':'Pending'}</span><button class="complete-btn" onclick="completeTask(${i})">Complete</button>`}</div></div>`).join('');
 $('dashboardMaintenance').innerHTML=tasks.filter(t=>!t.done).slice(0,3).map(t=>`<div class="maintenance-row"><div><strong>${t.name}</strong><small>${t.area}</small></div><span class="status ${t.due<today?'fail':'caution'}">${t.due<today?'Overdue':'Due '+t.due}</span></div>`).join('')||'<div class="empty-state">All maintenance tasks completed.</div>';
}
function renderHistory(){
 const q=($('historySearch')?.value||'').toLowerCase();
 const rows=inspections.filter(x=>(x.product+' '+x.batch+' '+x.inspector).toLowerCase().includes(q));
 $('historyTable').innerHTML=rows.map(x=>`<tr><td><div class="cell-main">${x.product}</div><div class="cell-sub">${x.batch}</div></td><td>${x.date}</td><td>${x.inspector}</td><td>${x.location||'—'}</td><td>${badge(x.result)}</td></tr>`).join('')||'<tr><td colspan="5" class="empty-state">No matching inspection records.</td></tr>';
}
function updateDashboard(){ $('totalBatches').textContent=products.length+123; $('passedCount').textContent=94+inspections.filter(x=>x.result==='PASS').length-2; renderRecent();renderWarnings();renderTasks();renderProducts();renderHistory(); }
function navigate(page){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${page}`));
 document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 const names={dashboard:'Dashboard',products:'Product register',inspection:'Quality inspection',warnings:'Warning centre',maintenance:'Maintenance',history:'Inspection history'};
 $('pageTitle').textContent=names[page]||'Dashboard';$('sidebar').classList.remove('open');window.scrollTo(0,0);
}
document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
$('menuBtn').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('productSearch').addEventListener('input',renderProducts);$('productFilter').addEventListener('change',renderProducts);$('historySearch').addEventListener('input',renderHistory);
function showToast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function resolveWarning(i){warnings.splice(i,1);renderWarnings();showToast('Warning marked as resolved.')}
function completeTask(i){tasks[i].done=true;renderTasks();showToast('Maintenance task marked completed.')}
function buildChecklist(){
 $('checklist').innerHTML=checklistItems.map(([id,title,desc])=>`<div class="check-row"><div><strong>${title}</strong><small>${desc}</small></div><select name="${id}" class="condition-select"><option value="good">Acceptable</option><option value="warning">Needs attention</option><option value="critical">Critical issue</option></select></div>`).join('');
 $('checklist').querySelectorAll('select').forEach(s=>s.addEventListener('change',evaluateLive));
}
function evaluate(){
 const values=[...document.querySelectorAll('.condition-select')].map(s=>s.value);
 const critical=values.filter(v=>v==='critical').length, warningsN=values.filter(v=>v==='warning').length;
 return critical>0?'QUARANTINE':warningsN>1?'CAUTION':warningsN===1?'CAUTION':'PASS';
}
function evaluateLive(){
 const result=evaluate(), box=$('liveResult'), cls=statusClass(result);
 box.className=`result-box ${cls}`;
 const messages={PASS:'All selected checks are acceptable.',CAUTION:'Corrective action is recommended before normal storage or dispatch.',QUARANTINE:'Critical issue detected. Isolate this batch and investigate immediately.'};
 box.innerHTML=`<strong>${result}</strong>${messages[result]}`;
}
$('inspectionForm').addEventListener('submit',e=>{
 e.preventDefault();const form=new FormData(e.target), result=evaluate();
 const item={product:form.get('product'),batch:form.get('batch'),date:form.get('date'),inspector:form.get('inspector'),location:form.get('location'),result};
 inspections.unshift(item);
 const existing=products.find(p=>p.batch.toLowerCase()===item.batch.toLowerCase());
 if(result==='QUARANTINE'){
   if(existing)existing.status='Quarantined';
   warnings.unshift({title:'Batch placed under quarantine',desc:`${item.product} batch ${item.batch} has a critical inspection failure. Keep it isolated pending investigation.`,meta:`${item.product} · ${item.batch} · ${item.date}`,critical:true});
 } else if(result==='CAUTION'){
   if(existing)existing.status='Under review';
   warnings.unshift({title:'Corrective action required',desc:`${item.product} batch ${item.batch} needs follow-up after inspection.`,meta:`${item.product} · ${item.batch} · ${item.date}`,critical:false});
 }
 updateDashboard();showToast(`Inspection saved: ${result}`);e.target.reset();$('inspectionDate').value=today;document.querySelectorAll('.condition-select').forEach(s=>s.value='good');$('liveResult').className='result-placeholder';$('liveResult').textContent='Your inspection result will appear here.';navigate('history');
});
function exportHistory(){
 const header=['Product','Batch ID','Date','Inspector','Location','Result'];
 const rows=inspections.map(x=>[x.product,x.batch,x.date,x.inspector,x.location||'',x.result]);
 const csv=[header,...rows].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');
 const blob=new Blob([csv],{type:'text/csv'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='inspection-history.csv';a.click();URL.revokeObjectURL(url);
}
buildChecklist();updateDashboard();
