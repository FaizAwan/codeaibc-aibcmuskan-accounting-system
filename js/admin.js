/* Super-admin panel: platform modules (tenants, plans, subscriptions,
   subscription payments) plus platform KPIs. Demo only. */
(function(){
'use strict';
const user=DB.currentUser();
const view=document.getElementById('view');
if(!user||user.role!=='Super admin'){
  view.innerHTML='<div class="empty"><p><strong>Super admin only.</strong></p>'+
    '<p>This panel is for the platform team. <a href="login.html">Sign in</a> and choose the '+
    'Super admin role (demo — no real password is needed).</p></div>';
  return;
}
document.getElementById('chipName').textContent=user.name;
document.getElementById('chipRole').textContent=user.role;
function logout(){
  DB.logLogout();
  try{localStorage.removeItem('ledgerline_session')}catch(e){}
  location.href='login.html';
}
document.getElementById('logoutBtn').addEventListener('click',logout);
const menuBtn=document.getElementById('menuBtn');
menuBtn.addEventListener('click',function(){document.body.classList.toggle('sidebar-open')});
document.getElementById('backdrop').addEventListener('click',function(){document.body.classList.remove('sidebar-open')});

function kpi(label,value,note){
  return '<div class="kpi"><div class="kpi-label">'+esc(label)+'</div>'+
    '<div class="kpi-value">'+esc(value)+'</div>'+
    (note?'<div class="kpi-note">'+esc(note)+'</div>':'')+'</div>';
}
function renderOverview(){
  const tenants=DB.all('tenants');
  const subs=DB.all('subscriptions').filter(s=>s.status==='Active');
  const mrr=subs.reduce(function(s,sub){
    const p=DB.get('plans',sub.plan);return s+(p?Number(p.price||0):0);},0);
  const received=DB.all('subscription_payments').filter(p=>p.status==='Received')
    .reduce(function(s,p){return s+Number(p.amount||0)},0);
  view.innerHTML=
    '<div class="page-head"><div><h1 class="page-title">Platform overview</h1>'+
    '<p class="page-sub">Sample platform data, clearly labelled as demo.</p></div></div>'+
    '<div class="kpi-grid">'+
      kpi('Tenants',String(tenants.length),'Companies on the platform')+
      kpi('Active subscriptions',String(subs.length),'Across all plans')+
      kpi('Monthly recurring revenue',fmtMoney(mrr),'From active subscriptions')+
      kpi('Subscription payments',fmtMoney(received),'Received, not reversed')+
    '</div>'+
    '<div class="panel"><h3>Pick a module</h3><p class="page-sub">'+
      'Use the sidebar: Tenants, Plans, Subscriptions and Subscription payments. '+
      'Subscription payments are protected records — they can be reversed with a reason, never erased.</p></div>';
}
function route(){
  const h=location.hash||'#/overview';
  document.querySelectorAll('.side-link').forEach(function(a){
    a.classList.toggle('active',a.getAttribute('href')===h);
  });
  document.body.classList.remove('sidebar-open');
  if(h.indexOf('#/m/')===0){CRUD.render(h.slice(4),view);return;}
  renderOverview();
}
window.addEventListener('hashchange',route);
route();
})();