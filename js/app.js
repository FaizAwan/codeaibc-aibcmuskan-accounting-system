/* App shell for the signed-in company: sidebar, hash router, dashboard
   (KPIs calculated from the data) and the backup / data-tools view. */
(function(){
'use strict';
const user=DB.currentUser();
if(!user){location.replace('login.html');return;}

const GROUPS=['Accounting','Sales','Purchases','Administration'];
const view=document.getElementById('view');

/* sidebar */
(function buildSidebar(){
  const nav=document.getElementById('sideNav');
  let html='<a class="side-link" href="#/dashboard">Dashboard</a>'+
    '<a class="side-link" href="#/reports">Reports</a>';
  GROUPS.forEach(function(g){
    html+='<div class="side-group"><h4>'+esc(g)+'</h4>';
    Object.keys(MODS).forEach(function(k){
      if(MODS[k].group===g)html+='<a class="side-link" href="#/m/'+k+'">'+esc(MODS[k].title)+'</a>';
    });
    html+='</div>';
  });
  html+='<a class="side-link" href="#/data">Backup &amp; data</a>';
  nav.innerHTML=html;
})();

/* user chip + logout */
document.getElementById('chipName').textContent=user.name;
document.getElementById('chipRole').textContent=user.role;
document.getElementById('sideUser').textContent=user.name+' · '+user.role;
function logout(){
  DB.logLogout();
  try{localStorage.removeItem('ledgerline_session')}catch(e){}
  location.href='login.html';
}
document.getElementById('logoutBtn').addEventListener('click',logout);
document.getElementById('sideLogout').addEventListener('click',function(e){e.preventDefault();logout();});

/* mobile drawer */
const menuBtn=document.getElementById('menuBtn');
menuBtn.addEventListener('click',function(){document.body.classList.toggle('sidebar-open')});
document.getElementById('backdrop').addEventListener('click',function(){document.body.classList.remove('sidebar-open')});
function closeDrawer(){document.body.classList.remove('sidebar-open')}

/* dashboard helpers */
function invTotal(i){return MODS.invoices.compute(i).total}
function paidOn(inv){
  return DB.all('receipts').filter(function(r){
    return r.invoice_no===inv.number&&r.status==='Cleared';
  }).reduce(function(s,r){return s+Number(r.amount||0)},0);
}
function chartSVG(){
  const m={};
  DB.all('invoices').forEach(function(i){
    if(i.status==='Cancelled')return;
    const k=(i.date||'').slice(0,7);if(!k)return;
    m[k]=m[k]||{inv:0,rec:0};m[k].inv+=invTotal(i);
  });
  DB.all('receipts').forEach(function(r){
    if(r.status!=='Cleared')return;
    const k=(r.date||'').slice(0,7);if(!k)return;
    m[k]=m[k]||{inv:0,rec:0};m[k].rec+=Number(r.amount||0);
  });
  const keys=Object.keys(m).sort().slice(-6);
  if(!keys.length)return '<p class="page-sub">No dated records yet.</p>';
  const max=Math.max.apply(null,keys.map(function(k){return Math.max(m[k].inv,m[k].rec)}).concat([1]));
  const W=560,H=200,pad=30,gap=16,group=(W-pad-8)/keys.length,bw=(group-8)/2;
  let s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Invoiced versus received by month">';
  keys.forEach(function(k,i){
    const x=pad+i*group;
    const hi=Math.round((H-34)*m[k].inv/max),hr=Math.round((H-34)*m[k].rec/max);
    s+='<rect class="bar-inv" x="'+x+'" y="'+(H-24-hi)+'" width="'+bw+'" height="'+hi+'" rx="3"><title>Invoiced '+k+': '+fmtMoney(m[k].inv)+'</title></rect>';
    s+='<rect class="bar-rec" x="'+(x+bw+4)+'" y="'+(H-24-hr)+'" width="'+bw+'" height="'+hr+'" rx="3"><title>Received '+k+': '+fmtMoney(m[k].rec)+'</title></rect>';
    s+='<text x="'+(x+group/2-4)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(k.slice(5))+'</text>';
  });
  s+='<line x1="'+pad+'" y1="'+(H-24)+'" x2="'+(W-6)+'" y2="'+(H-24)+'" stroke="var(--border-strong)"></line></svg>';
  return s;
}
function kpi(label,value,note){
  return '<div class="kpi"><div class="kpi-label">'+esc(label)+'</div>'+
    '<div class="kpi-value">'+esc(value)+'</div>'+
    (note?'<div class="kpi-note">'+esc(note)+'</div>':'')+'</div>';
}
function renderDashboard(){
  const inv=DB.all('invoices').filter(i=>i.status!=='Cancelled');
  const invoiced=inv.reduce((s,i)=>s+invTotal(i),0);
  const outstanding=inv.filter(i=>i.status==='Sent'||i.status==='Partially Paid')
    .reduce((s,i)=>s+Math.max(0,invTotal(i)-paidOn(i)),0);
  const received=DB.all('receipts').filter(r=>r.status==='Cleared')
    .reduce((s,r)=>s+Number(r.amount||0),0);
  const unpaid=DB.all('bills').filter(b=>b.status==='Unpaid'||b.status==='Partially Paid')
    .reduce((s,b)=>s+Number(b.amount||0),0);
  const expenses=DB.all('expenses').filter(e=>e.status==='Recorded')
    .reduce((s,e)=>s+Number(e.amount||0),0);
  const unread=DB.all('notifications').filter(n=>n.status==='Unread').length;

  view.innerHTML=
    '<div class="dyn-banner"><div><strong>Do you want to make this DYNAMIC?</strong>'+
    '<p>Right now every record lives only in this browser (localStorage). '+
    'The next step is Python and PostgreSQL with real logins, many users and a live server.</p></div>'+
    '<a class="btn btn-primary" href="upgrade.html">See the upgrade path</a></div>'+
    '<div class="kpi-grid">'+
      kpi('Invoiced (all time)',fmtMoney(invoiced),inv.length+' invoices, demo data')+
      kpi('Outstanding',fmtMoney(outstanding),'Sent and partially paid invoices')+
      kpi('Received',fmtMoney(received),'Cleared receipts from customers')+
      kpi('Unpaid bills',fmtMoney(unpaid),'Owed to suppliers')+
      kpi('Expenses',fmtMoney(expenses),'Recorded running costs')+
      kpi('Notifications',String(unread),unread?'Needs attention':'All caught up')+
    '</div>'+
    '<div class="dash-grid">'+
      '<div class="panel"><h3>Invoiced vs received by month</h3>'+chartSVG()+
        '<div class="chart-legend"><span class="key"><i style="background:var(--primary)"></i>Invoiced</span>'+
        '<span class="key"><i style="background:var(--accent)"></i>Received</span></div></div>'+
      '<div class="panel"><h3>Recent activity</h3><div id="activity"></div></div>'+
    '</div>';
  const act=DB.all('audit_log').slice(0,6);
  const box=document.getElementById('activity');
  if(!act.length)box.innerHTML='<p class="page-sub">Nothing recorded yet.</p>';
  else{
    const ul=document.createElement('ul');ul.style.cssText='margin:0;padding-left:18px;font-size:.9rem;color:var(--ink-soft)';
    act.forEach(function(a){
      const li=document.createElement('li');
      li.textContent=a.date+' — '+a.action+' in '+a.module+': '+a.record;
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }
}
function renderData(){
  view.innerHTML=
    '<div class="page-head"><div><h1 class="page-title">Backup &amp; data</h1>'+
    '<p class="page-sub">All data lives only in this browser. Export a JSON backup regularly.</p></div></div>'+
    '<div class="panel"><h3>Export</h3><p class="page-sub">Downloads every module as one JSON file.</p>'+
    '<button type="button" class="btn btn-primary" id="exportBtn">Download JSON backup</button></div>'+
    '<div class="panel"><h3>Import</h3><p class="page-sub">Replaces the current browser data with a LedgerLine backup file.</p>'+
    '<input class="input" type="file" id="importFile" accept="application/json" aria-label="Backup file"></div>'+
    '<div class="panel"><h3>Reset demo data</h3><p class="page-sub">Puts the sample Chenab Textiles data back and removes your changes.</p>'+
    '<button type="button" class="btn btn-danger" id="resetBtn">Reset to sample data</button></div>';
  document.getElementById('exportBtn').addEventListener('click',function(){
    const blob=new Blob([DB.exportJSON()],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='ledgerline-backup.json';
    document.body.appendChild(a);a.click();a.remove();
    toast('Backup downloaded.');
  });
  document.getElementById('importFile').addEventListener('change',function(e){
    const f=e.target.files[0];if(!f)return;
    const reader=new FileReader();
    reader.onload=function(){
      try{DB.importJSON(reader.result);toast('Data imported.');route();}
      catch(err){toast(err.message,true);}
    };
    reader.readAsText(f);
  });
  document.getElementById('resetBtn').addEventListener('click',function(){
    if(!window.confirm('Reset all data in this browser back to the sample data?'))return;
    DB.reset();toast('Demo data restored.');route();
  });
}
function route(){
  const h=location.hash||'#/dashboard';
  document.querySelectorAll('.side-link').forEach(function(a){
    a.classList.toggle('active',a.getAttribute('href')===h);
  });
  closeDrawer();
  if(h.indexOf('#/m/')===0){CRUD.render(h.slice(4),view);return;}
  if(h==='#/reports'){Reports.render(view);return;}
  if(h==='#/data'){renderData();return;}
  renderDashboard();
}
window.addEventListener('hashchange',route);
route();
})();